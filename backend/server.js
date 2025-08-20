const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const port = 3001;
const JWT_SECRET = 'lohas-learning-companion-secret';
// 超級管理員電話號碼（擁有新增管理員的專屬權限）
const SUPER_ADMIN_PHONE = '0902030602';

// 中間件
app.use(cors());
app.use(express.json());

// 全局請求日誌
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log('Headers:', req.headers);
  console.log('Body:', req.body);
  next();
});

// 測試路由
app.get('/', (req, res) => {
  res.json({ message: '樂活學伴 API 服務器運行正常', status: 'ok' });
});

// 健康檢查路由
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// 記憶體資料庫
const database = {
  users: new Map(),
  events: new Map(),
  categories: new Map(),
  tags: new Map(),
  registrations: new Map(),
  registrationByComposite: new Map(),
  groups: new Map(),
  groupMemberships: new Map(),
  groupPosts: new Map(),
  emergencyContacts: new Map(),
  notifications: new Map(),
  favorites: new Map(),
  follows: new Map(),
  reviews: new Map(),
  kycRequests: new Map(),
  payments: new Map(),
  
  // 索引
  usersByPhone: new Map(),
  eventsByCategory: new Map(),
  registrationsByUser: new Map(),
  emergencyContactsByUser: new Map()
};

// 初始化資料
function initializeData() {
  // 創建分類
  const categories = [
    { name: '數位生活', icon: '📱', description: '學習使用手機、電腦和各種 App' },
    { name: '健康樂活', icon: '🏃', description: '保健養生、運動健身、心理健康' },
    { name: '興趣探索', icon: '🎨', description: '攝影、烹飪、手工藝、音樂等興趣' },
    { name: '心靈成長', icon: '🧘', description: '冥想、讀書會、人生智慧分享' }
  ];
  
  categories.forEach(cat => {
    const id = uuidv4();
    database.categories.set(id, { id, ...cat });
  });

  // 創建標籤（簡單靜態）
  const tags = [
    '初學者友善', '小班制', '戶外活動', '室內課程', '免費',
    '手機教學', '健康養生', '社交聚會', '藝術創作', '運動健身'
  ];
  tags.forEach(name => {
    const id = uuidv4();
    database.tags.set(id, { id, name });
  });
  
  // 創建超級管理員
  const superAdminId = uuidv4();
  const superAdmin = {
    id: superAdminId,
    phone_number: SUPER_ADMIN_PHONE,
    nickname: '超級管理員',
    interests: [],
    role: 'super_admin',
    status: 'active',
    reputation_score: 100,
    created_at: new Date()
  };
  database.users.set(superAdminId, superAdmin);
  database.usersByPhone.set(SUPER_ADMIN_PHONE, superAdminId);

  // 另建一個一般管理員作示例
  const adminId = uuidv4();
  const admin = {
    id: adminId,
    phone_number: '0900000000',
    nickname: '系統管理員',
    interests: [],
    role: 'admin',
    status: 'active',
    reputation_score: 100,
    created_at: new Date()
  };
  database.users.set(adminId, admin);
  database.usersByPhone.set('0900000000', adminId);
  
  // 創建範例活動
  const categoryIds = Array.from(database.categories.keys());
  const sampleEvents = [
    {
      title: '手機攝影入門班',
      description: '用手機拍出專業級照片，從構圖到後製一次學會',
      category_id: categoryIds[0],
      price: 800,
      max_participants: 15
    },
    {
      title: '樂齡瑜珈體驗課',
      description: '專為熟齡族群設計的溫和瑜珈，改善身體柔軟度',
      category_id: categoryIds[1],
      price: 0,
      max_participants: 12
    },
    {
      title: '社區健行趣',
      description: '一起走訪台北市區步道，享受大自然與好友相伴',
      category_id: categoryIds[1],
      price: 0,
      max_participants: 20
    }
  ];
  
  sampleEvents.forEach((sample, index) => {
    const eventId = uuidv4();
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 7 + index * 2);
    const endTime = new Date(startTime);
    endTime.setHours(startTime.getHours() + 2);
    
    const event = {
      id: eventId,
      title: sample.title,
      description: sample.description,
      type: 'offline_activity',
      category_id: sample.category_id,
      organizer_id: adminId,
      start_time: startTime,
      end_time: endTime,
      location_address: '台北市信義區信義路五段7號',
      price: sample.price,
      max_participants: sample.max_participants,
      status: 'approved',
      created_at: new Date()
    };
    
    database.events.set(eventId, event);
    
    // 更新索引
    if (!database.eventsByCategory.has(sample.category_id)) {
      database.eventsByCategory.set(sample.category_id, new Set());
    }
    database.eventsByCategory.get(sample.category_id).add(eventId);
  });
}

// 初始化資料
initializeData();

// 認證中間件
const authenticateToken = (req, res, next) => {
  console.log('認證中間件被調用:', req.method, req.path);
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  console.log('Auth Header:', authHeader);
  console.log('Extracted Token:', token);

  if (!token) {
    console.log('缺少 token');
    return res.status(401).json({ error: '需要認證 Token' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      console.log('JWT 驗證失敗:', err.message);
      return res.status(403).json({ error: '無效的 Token' });
    }
    console.log('JWT 驗證成功，用戶:', user);
    req.user = user;
    next();
  });
};

// ==================== 認證路由 ====================

app.post('/auth/request-otp', async (req, res) => {
  try {
    const { phone, phone_number } = req.body;
    const phoneNum = phone || phone_number;
    console.log('收到 OTP 請求:', { phone, phone_number, phoneNum });
    
    if (!phoneNum) {
      return res.status(400).json({ error: '請提供手機號碼' });
    }

    const phoneRegex = /^09\d{8}$/;
    if (!phoneRegex.test(phoneNum)) {
      return res.status(400).json({ error: '無效的手機號碼格式' });
    }

    const otpCode = '1234';
    console.log(`[模擬簡訊] 發送至 ${phoneNum}: 您的驗證碼是 ${otpCode}，5分鐘內有效。`);

    res.json({ 
      message: '驗證碼已發送',
      phone_number: phoneNum
    });
  } catch (error) {
    console.error('發送 OTP 錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    console.log('後端接收到登入請求:', req.body);
    const { phone, phone_number, otp_code } = req.body;
    const phoneNum = phone || phone_number;
    
    if (!phoneNum || !otp_code) {
      console.log('缺少參數:', { phone, phone_number, phoneNum, otp_code });
      return res.status(400).json({ error: '請提供手機號碼和驗證碼' });
    }

    if (otp_code !== '1234') {
      return res.status(401).json({ error: '驗證碼錯誤' });
    }

    let userId = database.usersByPhone.get(phoneNum);
    let user;
    let isNewUser = false;
    
  if (!userId) {
      // 創建新用戶
      isNewUser = true;
      userId = uuidv4();
      user = {
        id: userId,
        phone_number: phoneNum,
        real_name: '',
        display_name: `用戶${phoneNum.slice(-4)}`,
        birth_date: null,
        gender: '',
        interests: [],
    role: phoneNum === SUPER_ADMIN_PHONE ? 'super_admin' : 'member',
        status: 'active',
        reputation_score: 100,
        created_at: new Date()
      };
      
      database.users.set(userId, user);
      database.usersByPhone.set(phoneNum, userId);
      
      // 發送歡迎通知
      const notificationId = uuidv4();
      database.notifications.set(notificationId, {
        id: notificationId,
        user_id: userId,
        type: 'welcome',
        content: '歡迎加入樂活學伴！開始探索精彩的學習與社交之旅吧！',
        is_read: false,
        created_at: new Date()
      });
    } else {
      user = database.users.get(userId);
      // 若以超級管理員電話登入，確保角色為 super_admin
      if (phoneNum === SUPER_ADMIN_PHONE && user.role !== 'super_admin') {
        user.role = 'super_admin';
        database.users.set(userId, user);
      }
    }

    const token = jwt.sign(
      { 
        sub: user.id,
        phone: user.phone_number,
        role: user.role 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token: token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        display_name: user.display_name,
        real_name: user.real_name,
        role: user.role,
        status: user.status,
        interests: user.interests,
        reputation_score: user.reputation_score
      },
      isNewUser: isNewUser
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 用戶路由 ====================

app.get('/users/me', authenticateToken, (req, res) => {
  const me = database.users.get(req.user.sub);
  if (me && me.status && me.status !== 'active') {
    return res.status(403).json({ error: '帳戶已停權或未啟用' });
  }
  const user = database.users.get(req.user.sub);
  if (!user) {
    return res.status(404).json({ error: '用戶不存在' });
  }
  
  res.json(user);
});

app.put('/users/me', authenticateToken, (req, res) => {
  try {
    const me = database.users.get(req.user.sub);
    if (me && me.status && me.status !== 'active') {
      return res.status(403).json({ error: '帳戶已停權或未啟用' });
    }
    console.log('PUT /users/me 被調用，用戶:', req.user);
    console.log('請求內容:', req.body);
    
    const userId = req.user.sub;
    const updates = req.body;
    const user = database.users.get(userId);
    
    if (!user) {
      console.log('用戶不存在:', userId);
      return res.status(404).json({ error: '用戶不存在' });
    }
    
  const allowedFields = ['real_name', 'birth_date', 'gender', 'interests', 'profile_picture_url', 'nickname'];
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        user[field] = updates[field];
        
        // 更新顯示名稱
        if (field === 'real_name' && updates[field]) {
          const surname = updates[field].charAt(0);
          const gender = user.gender || updates.gender;
          const title = gender === 'female' ? '小姐' : '先生';
          user.display_name = `${surname}${title}`;
        }
      }
    });
    
    database.users.set(userId, user);
    console.log('用戶資料更新成功:', user);
    res.json(user);
  } catch (error) {
    console.error('更新用戶錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.get('/users/me/emergency-contacts', authenticateToken, (req, res) => {
  const userContacts = database.emergencyContactsByUser.get(req.user.sub) || new Set();
  const contacts = Array.from(userContacts).map(id => database.emergencyContacts.get(id));
  res.json(contacts.filter(c => c));
});

app.post('/users/me/emergency-contacts', authenticateToken, (req, res) => {
  try {
    const { contact_name, contact_phone, is_default } = req.body;
    
    if (!contact_name || !contact_phone) {
      return res.status(400).json({ error: '請提供聯絡人姓名和電話' });
    }
    
    const contactId = uuidv4();
    const contact = {
      id: contactId,
      user_id: req.user.sub,
      contact_name,
      contact_phone,
      is_default: is_default || false
    };
    
    database.emergencyContacts.set(contactId, contact);
    
    if (!database.emergencyContactsByUser.has(req.user.sub)) {
      database.emergencyContactsByUser.set(req.user.sub, new Set());
    }
    database.emergencyContactsByUser.get(req.user.sub).add(contactId);
    
    res.status(201).json(contact);
  } catch (error) {
    console.error('新增緊急聯絡人錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.post('/users/me/kyc', authenticateToken, (req, res) => {
  try {
    console.log('[模擬] KYC 文件上傳處理');
    const { document_front_url, document_back_url } = req.body;
    const userId = req.user.sub;
    database.kycRequests.set(userId, {
      user_id: userId,
      document_front_url,
      document_back_url,
      status: 'pending',
      submitted_at: new Date()
    });
    const user = database.users.get(userId);
    if (user) {
      user.status = 'pending_kyc';
      database.users.set(userId, user);
    }
    res.json({ 
      message: 'KYC 申請已提交，我們會在 3-5 個工作天內審核',
      status: 'pending'
    });
  } catch (error) {
    console.error('KYC 申請錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 取得指定用戶公開資訊
app.get('/users/:id', (req, res) => {
  const user = database.users.get(req.params.id);
  if (!user) return res.status(404).json({ error: '用戶不存在' });
  const { passwordHash, ...publicUser } = user;
  res.json(publicUser);
});

// 我的活動清單（報名）
app.get('/users/me/events', authenticateToken, (req, res) => {
  const userId = req.user.sub;
  const regIds = database.registrationsByUser.get(userId) || new Set();
  const list = Array.from(regIds).map(id => {
    const registration = database.registrations.get(id);
    const event = registration ? database.events.get(registration.event_id) : null;
    const organizer = event ? database.users.get(event.organizer_id) : null;
    return {
      registration,
      event: event && organizer ? {
        ...event,
        organizer: { id: organizer.id, nickname: organizer.nickname }
      } : event,
    };
  }).filter(item => item.registration && item.event);
  res.json(list);
});

// 我的社團清單
app.get('/users/me/groups', authenticateToken, (req, res) => {
  const userId = req.user.sub;
  const results = [];
  for (const [key, membership] of database.groupMemberships.entries()) {
    if (membership.user_id === userId) {
      const group = database.groups.get(membership.group_id);
      results.push({ membership, group });
    }
  }
  res.json(results);
});

// ==================== 活動路由 ====================
// 建立活動（團長或管理員）
app.post('/events', authenticateToken, (req, res) => {
  try {
    const user = database.users.get(req.user.sub);
    if (!user || !['group_leader', 'admin', 'super_admin'].includes(user.role)) {
      return res.status(403).json({ error: '需要團長或管理員身分' });
    }
    const { title, description, type = 'offline_activity', category_id, start_time, end_time, location_address, price = 0, max_participants = 0 } = req.body;
    if (!title || !start_time || !end_time) return res.status(400).json({ error: '缺少必要欄位' });
    const id = uuidv4();
    const event = { id, title, description: description || '', type, category_id, organizer_id: user.id, start_time: new Date(start_time), end_time: new Date(end_time), location_address: location_address || '', price: Number(price) || 0, max_participants: Number(max_participants) || 0, status: 'pending_approval', created_at: new Date() };
    database.events.set(id, event);
    res.status(201).json(event);
  } catch (error) {
    console.error('建立活動錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 更新活動（主辦者或管理員）
app.put('/events/:id', authenticateToken, (req, res) => {
  const user = database.users.get(req.user.sub);
  const event = database.events.get(req.params.id);
  if (!event) return res.status(404).json({ error: '活動不存在' });
  if (!(user && (user.id === event.organizer_id || ['admin', 'super_admin'].includes(user.role)))) {
    return res.status(403).json({ error: '沒有權限' });
  }
  const updatable = ['title','description','type','category_id','start_time','end_time','location_address','price','max_participants','status'];
  updatable.forEach(k => { if (req.body[k] !== undefined) { event[k] = ['start_time','end_time'].includes(k) ? new Date(req.body[k]) : req.body[k]; } });
  database.events.set(event.id, event);
  res.json(event);
});

app.get('/events', (req, res) => {
  try {
    const { category_id, category, type, status = 'approved', limit = 20, offset = 0, search } = req.query;
    
    let events = Array.from(database.events.values());
    
    if (category_id) {
      events = events.filter(e => e.category_id === category_id);
    }
    // 亦支援以分類名稱篩選
    if (category && !category_id) {
      const cat = Array.from(database.categories.values()).find(c => c.name === category);
      if (cat) {
        events = events.filter(e => e.category_id === cat.id);
      }
    }
    
    if (type) {
      events = events.filter(e => e.type === type);
    }
    
    if (status) {
      events = events.filter(e => e.status === status);
    }

    if (search) {
      const text = String(search).toLowerCase();
      events = events.filter(e =>
        (e.title || '').toLowerCase().includes(text) ||
        (e.description || '').toLowerCase().includes(text)
      );
    }
    
    events.sort((a, b) => new Date(a.start_time) - new Date(b.start_time));
    
    const startIndex = parseInt(offset);
    const endIndex = startIndex + parseInt(limit);
    const paginatedEvents = events.slice(startIndex, endIndex);
    
    const eventsWithOrganizer = paginatedEvents.map(event => {
      const organizer = database.users.get(event.organizer_id);
      const category = database.categories.get(event.category_id);
      const participants = Array.from(database.registrations.values()).filter(r => r.event_id === event.id).length;
      return {
        ...event,
        organizer: organizer ? {
          id: organizer.id,
          nickname: organizer.nickname,
          reputation_score: organizer.reputation_score
        } : null,
        category: category ? category.name : undefined,
        participants,
        rating: 4.8,
      };
    });
    
    res.json({
      events: eventsWithOrganizer,
      total: events.length
    });
  } catch (error) {
    console.error('獲取活動列表錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.get('/events/:id', (req, res) => {
  try {
    const event = database.events.get(req.params.id);
    if (!event) {
      return res.status(404).json({ error: '活動不存在' });
    }
    
    const organizer = database.users.get(event.organizer_id);
    const category = database.categories.get(event.category_id);
    const participants = Array.from(database.registrations.values()).filter(r => r.event_id === event.id).length;
    res.json({
      ...event,
      organizer: organizer ? {
        id: organizer.id,
        nickname: organizer.nickname,
        reputation_score: organizer.reputation_score
      } : null,
      category: category ? category.name : undefined,
      participants,
      rating: 4.8,
    });
  } catch (error) {
    console.error('獲取活動詳情錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.post('/events/:id/register', authenticateToken, (req, res) => {
  const me = database.users.get(req.user.sub);
  if (me && me.status && me.status !== 'active') {
    return res.status(403).json({ error: '帳戶已停權或未啟用' });
  }
  try {
    const eventId = req.params.id;
    const userId = req.user.sub;
    
    // 檢查是否已經報名
    const userRegistrations = database.registrationsByUser.get(userId) || new Set();
    const alreadyRegistered = Array.from(userRegistrations).some(regId => {
      const reg = database.registrations.get(regId);
      return reg && reg.event_id === eventId;
    });
    
    if (alreadyRegistered) {
      return res.status(400).json({ error: '已經報名過此活動' });
    }
    
    const event = database.events.get(eventId);
    if (!event) {
      return res.status(404).json({ error: '活動不存在' });
    }
    
    const compositeKey = `${userId}-${eventId}`;
    if (database.registrationByComposite.get(compositeKey)) {
      return res.status(400).json({ error: '已經報名過此活動' });
    }
    const registrationId = uuidv4();
    const registration = {
      id: registrationId,
      user_id: userId,
      event_id: eventId,
      payment_status: 'pending',
      attended_status: 'pending',
      registered_at: new Date()
    };
    
  database.registrations.set(registrationId, registration);
  database.registrationByComposite.set(compositeKey, registrationId);
    
    if (!database.registrationsByUser.has(userId)) {
      database.registrationsByUser.set(userId, new Set());
    }
    database.registrationsByUser.get(userId).add(registrationId);
    
    // 創建通知
    const notificationId = uuidv4();
    database.notifications.set(notificationId, {
      id: notificationId,
      user_id: userId,
      type: 'event_registered',
      content: `您已成功報名活動：${event.title}`,
      link_url: `/events/${eventId}`,
      is_read: false,
      created_at: new Date()
    });
    
    res.status(201).json(registration);
  } catch (error) {
    console.error('報名活動錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 分類路由 ====================

app.get('/categories', (req, res) => {
  const categories = Array.from(database.categories.values());
  res.json(categories);
});

// 標籤路由
app.get('/tags', (req, res) => {
  const tags = Array.from(database.tags.values());
  res.json(tags);
});

// ==================== 群組路由 ====================

app.get('/groups', (req, res) => {
  const groups = Array.from(database.groups.values());
  res.json(groups);
});

app.post('/groups', authenticateToken, (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: '請提供群組名稱' });
    }
    
    const groupId = uuidv4();
    const group = {
      id: groupId,
      name,
      description,
      creator_id: req.user.sub,
      status: 'public',
      created_at: new Date()
    };
    
    database.groups.set(groupId, group);
    
    // 自動加入創建者為管理員
    const membershipKey = `${req.user.sub}-${groupId}`;
    database.groupMemberships.set(membershipKey, {
      user_id: req.user.sub,
      group_id: groupId,
      role: 'admin',
      joined_at: new Date()
    });
    
    res.status(201).json(group);
  } catch (error) {
    console.error('創建群組錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 加入群組
app.post('/groups/:id/join', authenticateToken, (req, res) => {
  const groupId = req.params.id;
  const userId = req.user.sub;
  const membershipKey = `${userId}-${groupId}`;
  if (database.groupMemberships.has(membershipKey)) return res.status(400).json({ error: '已是群組成員' });
  if (!database.groups.get(groupId)) return res.status(404).json({ error: '群組不存在' });
  database.groupMemberships.set(membershipKey, { user_id: userId, group_id: groupId, role: 'member', joined_at: new Date() });
  res.status(201).json({ message: '加入成功' });
});

// 群組貼文
app.get('/groups/:id/posts', (req, res) => {
  const groupId = req.params.id;
  const posts = Array.from(database.groupPosts.values()).filter(p => p.group_id === groupId).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(posts);
});

app.post('/groups/:id/posts', authenticateToken, (req, res) => {
  const groupId = req.params.id;
  const group = database.groups.get(groupId);
  if (!group) return res.status(404).json({ error: '群組不存在' });
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: '內容不得為空' });
  const id = uuidv4();
  const post = { id, group_id: groupId, user_id: req.user.sub, content, created_at: new Date() };
  database.groupPosts.set(id, post);
  res.status(201).json(post);
});

// ==================== 通知路由 ====================

app.get('/notifications', authenticateToken, (req, res) => {
  const notifications = Array.from(database.notifications.values())
    .filter(n => n.user_id === req.user.sub)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 20);
  
  res.json(notifications);
});

app.post('/notifications/:id/read', authenticateToken, (req, res) => {
  const n = database.notifications.get(req.params.id);
  if (!n) return res.status(404).json({ error: '通知不存在' });
  if (n.user_id !== req.user.sub) return res.status(403).json({ error: '沒有權限' });
  n.is_read = true;
  database.notifications.set(n.id, n);
  res.json(n);
});

// ==================== 安全通報路由 ====================

app.post('/safety/report', authenticateToken, (req, res) => {
  try {
    const { type, event_id, message } = req.body;
    const userId = req.user.sub;
    
    if (!['arrived', 'departed', 'emergency'].includes(type)) {
      return res.status(400).json({ error: '無效的通報類型' });
    }
    
    const user = database.users.get(userId);
    if (!user) {
      return res.status(404).json({ error: '用戶不存在' });
    }
    
    let content = '';
    switch (type) {
      case 'arrived':
        content = `${user.nickname} 已安全抵達活動現場`;
        break;
      case 'departed':
        content = `${user.nickname} 已安全離開活動現場`;
        break;
      case 'emergency':
        content = `緊急通知：${user.nickname} 發送了求助訊號${message ? `，訊息：${message}` : ''}`;
        break;
    }
    
    // 模擬發送簡訊給緊急聯絡人
    const userContacts = database.emergencyContactsByUser.get(userId) || new Set();
    userContacts.forEach(contactId => {
      const contact = database.emergencyContacts.get(contactId);
      if (contact) {
        console.log(`[模擬簡訊] 發送至 ${contact.contact_phone}: ${content}`);
      }
    });
    
    const notificationId = uuidv4();
    const notification = {
      id: notificationId,
      user_id: userId,
      type: `safety_${type}`,
      content,
      is_read: false,
      created_at: new Date()
    };
    
    database.notifications.set(notificationId, notification);
    
    res.json({
      message: '安全通報已發送',
      notification
    });
  } catch (error) {
    console.error('安全通報錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 上傳路由（模擬） ====================

app.post('/upload', authenticateToken, (req, res) => {
  try {
    const { file_name, mime_type } = req.body || {};
    const url = `https://cdn.example.com/uploads/${uuidv4()}-${file_name || 'mock-file'}`;
    res.json({ url, file_name, mime_type, message: '檔案已上傳（模擬）' });
  } catch (error) {
    console.error('上傳錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 支付路由（模擬） ====================

app.post('/payments/create-order', authenticateToken, (req, res) => {
  try {
    const { event_id, amount } = req.body;
  const orderId = `order_${Date.now()}`;
  const compositeKey = `${req.user.sub}-${event_id}`;
  const registrationId = database.registrationByComposite.get(compositeKey);
  database.payments.set(orderId, { orderId, registrationId, amount, status: 'pending' });
    
    console.log(`[模擬支付] 創建訂單 ${orderId}，金額 ${amount} 元`);
    
    res.json({
      order_id: orderId,
      amount,
      payment_url: `https://payment-gateway.example.com/pay?order=${orderId}`,
      message: '支付訂單已創建（模擬）'
    });
  } catch (error) {
    console.error('創建支付訂單錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 支付回調（模擬）
app.post('/payments/webhook', (req, res) => {
  try {
    const { order_id, status = 'succeeded' } = req.body;
    const payment = database.payments.get(order_id);
    if (!payment) return res.status(404).json({ error: '訂單不存在' });
    payment.status = status;
    database.payments.set(order_id, payment);
    if (payment.registrationId) {
      const reg = database.registrations.get(payment.registrationId);
      if (reg) {
        reg.payment_status = status === 'succeeded' ? 'paid' : 'failed';
        database.registrations.set(reg.id, reg);
      }
    }
    res.json({ message: '已處理支付回調（模擬）' });
  } catch (error) {
    console.error('處理支付回調錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 直接標記已付款（模擬）
app.post('/payments/mock-pay', authenticateToken, (req, res) => {
  const { event_id } = req.body;
  const compositeKey = `${req.user.sub}-${event_id}`;
  const registrationId = database.registrationByComposite.get(compositeKey);
  if (!registrationId) return res.status(404).json({ error: '找不到報名紀錄' });
  const reg = database.registrations.get(registrationId);
  reg.payment_status = 'paid';
  database.registrations.set(reg.id, reg);
  res.json({ message: '已標記為已付款（模擬）', registration: reg });
});

// ==================== 管理後台路由 ====================

const requireAdmin = (req, res, next) => {
  const user = database.users.get(req.user.sub);
  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return res.status(403).json({ error: '需要管理員權限' });
  }
  if (user.status && user.status !== 'active') {
    return res.status(403).json({ error: '帳戶已停權或未啟用' });
  }
  next();
};

const requireSuperAdmin = (req, res, next) => {
  const user = database.users.get(req.user.sub);
  if (!user || user.role !== 'super_admin') {
    return res.status(403).json({ error: '需要超級管理員權限' });
  }
  next();
};

app.get('/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const users = Array.from(database.users.values());
  res.json(users);
});

// 活動審核列表
app.get('/admin/events/pending', authenticateToken, requireAdmin, (req, res) => {
  const list = Array.from(database.events.values()).filter(e => e.status === 'pending_approval');
  res.json(list);
});

// 活動核准/拒絕
app.post('/admin/events/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  const ev = database.events.get(req.params.id);
  if (!ev) return res.status(404).json({ error: '活動不存在' });
  ev.status = 'approved';
  database.events.set(ev.id, ev);
  res.json(ev);
});
app.post('/admin/events/:id/reject', authenticateToken, requireAdmin, (req, res) => {
  const ev = database.events.get(req.params.id);
  if (!ev) return res.status(404).json({ error: '活動不存在' });
  ev.status = 'rejected';
  database.events.set(ev.id, ev);
  res.json(ev);
});

// KYC 審核列表
app.get('/admin/kyc-requests', authenticateToken, requireAdmin, (req, res) => {
  const list = Array.from(database.kycRequests.values());
  res.json(list);
});

// KYC 審核通過/駁回
app.post('/admin/kyc-requests/:userId/approve', authenticateToken, requireAdmin, (req, res) => {
  const userId = req.params.userId;
  const kyc = database.kycRequests.get(userId);
  if (!kyc) return res.status(404).json({ error: 'KYC 申請不存在' });
  kyc.status = 'approved';
  database.kycRequests.set(userId, kyc);
  const user = database.users.get(userId);
  if (user) {
    user.status = 'active';
    user.role = 'group_leader';
    database.users.set(userId, user);
  }
  res.json({ message: '已通過 KYC', user });
});
app.post('/admin/kyc-requests/:userId/reject', authenticateToken, requireAdmin, (req, res) => {
  const userId = req.params.userId;
  const kyc = database.kycRequests.get(userId);
  if (!kyc) return res.status(404).json({ error: 'KYC 申請不存在' });
  kyc.status = 'rejected';
  database.kycRequests.set(userId, kyc);
  const user = database.users.get(userId);
  if (user) {
    user.status = 'kyc_rejected';
    database.users.set(userId, user);
  }
  res.json({ message: '已駁回 KYC', user });
});

// 管理儀表板統計
app.get('/admin/stats', authenticateToken, requireAdmin, (req, res) => {
  const totalUsers = database.users.size;
  const totalEvents = database.events.size;
  const pendingKyc = Array.from(database.users.values()).filter(u => u.status === 'pending_kyc').length;
  const pendingEvents = Array.from(database.events.values()).filter(e => e.status === 'pending_approval').length;
  res.json({ totalUsers, totalEvents, pendingKyc, pendingEvents });
});

// 社交：收藏/追蹤
app.post('/events/:id/favorite', authenticateToken, (req, res) => {
  const key = `${req.user.sub}-${req.params.id}`;
  database.favorites.set(key, true);
  res.json({ message: '已收藏' });
});
app.delete('/events/:id/favorite', authenticateToken, (req, res) => {
  const key = `${req.user.sub}-${req.params.id}`;
  database.favorites.delete(key);
  res.json({ message: '已取消收藏' });
});
app.get('/users/me/favorites', authenticateToken, (req, res) => {
  const favEventIds = Array.from(database.favorites.keys()).filter(k => k.startsWith(`${req.user.sub}-`)).map(k => k.split('-')[1]);
  const events = favEventIds.map(id => database.events.get(id)).filter(Boolean);
  res.json(events);
});

app.post('/users/:id/follow', authenticateToken, (req, res) => {
  const key = `${req.user.sub}-${req.params.id}`;
  if (req.user.sub === req.params.id) return res.status(400).json({ error: '不可追蹤自己' });
  database.follows.set(key, true);
  res.json({ message: '已追蹤' });
});
app.delete('/users/:id/follow', authenticateToken, (req, res) => {
  const key = `${req.user.sub}-${req.params.id}`;
  database.follows.delete(key);
  res.json({ message: '已取消追蹤' });
});
app.get('/users/me/follows', authenticateToken, (req, res) => {
  const list = Array.from(database.follows.keys()).filter(k => k.startsWith(`${req.user.sub}-`)).map(k => k.split('-')[1]).map(id => database.users.get(id)).filter(Boolean);
  res.json(list);
});

// 評價
app.get('/reviews', (req, res) => {
  const { target_type, target_id } = req.query;
  const reviews = Array.from(database.reviews.values()).filter(r => (!target_type || r.target_type === target_type) && (!target_id || r.target_id === target_id));
  res.json(reviews);
});
app.post('/reviews', authenticateToken, (req, res) => {
  const { target_type, target_id, rating = 5, comment = '' } = req.body;
  if (!['user','event'].includes(target_type)) return res.status(400).json({ error: '無效的目標類型' });
  const id = uuidv4();
  const review = { id, reviewer_id: req.user.sub, target_id, target_type, rating: Number(rating), comment, created_at: new Date() };
  database.reviews.set(id, review);
  res.status(201).json(review);
});

// 更新用戶狀態（only admin/super_admin）
app.put('/admin/users/:id/status', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['active', 'suspended', 'pending_kyc', 'kyc_rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: '無效的狀態' });
    }
    const target = database.users.get(req.params.id);
    if (!target) return res.status(404).json({ error: '用戶不存在' });

    const requester = database.users.get(req.user.sub);

    // 禁止一般管理員操作超級管理員
    if (target.role === 'super_admin' && requester.role !== 'super_admin') {
      return res.status(403).json({ error: '只有超級管理員可變更超級管理員狀態' });
    }

    // 禁止自我停權或變更自身狀態（安全起見僅允許他人操作）
    if (target.id === requester.id && status !== 'active') {
      return res.status(400).json({ error: '不可變更自己的狀態' });
    }

    target.status = status;
    database.users.set(target.id, target);
    res.json(target);
  } catch (error) {
    console.error('更新用戶狀態錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 超級管理員新增管理員帳號（only super_admin）
app.post('/admin/add-admin', authenticateToken, requireSuperAdmin, (req, res) => {
  try {
    console.log('[add-admin] body raw:', req.body);
    let body = (req.body && typeof req.body === 'object') ? req.body : {};
    if (typeof req.body === 'string') {
      try { body = JSON.parse(req.body); } catch (e) { console.warn('[add-admin] failed to parse string body'); }
    }
    const phone_number = body.phone_number;
    const nickname = body.nickname;
    if (!phone_number) {
      console.warn('[add-admin] missing phone_number');
      return res.status(400).json({ error: '請提供手機號碼' });
    }
    const phoneRegex = /^09\d{8}$/;
    if (!phoneRegex.test(phone_number)) {
      console.warn('[add-admin] invalid phone_number:', phone_number);
      return res.status(400).json({ error: '無效的手機號碼格式' });
    }

    if (!database.usersByPhone) {
      console.error('[add-admin] usersByPhone map is missing');
      return res.status(500).json({ error: '伺服器設定錯誤' });
    }

    // 取出請求者（超級管理員）
    const requester = database.users.get(req.user.sub);
    if (requester && requester.phone_number === phone_number) {
      return res.status(400).json({ error: '不可使用自己的號碼新增管理員' });
    }

    let userId = database.usersByPhone.get(phone_number);
    let user;
    if (!userId) {
      userId = uuidv4();
      user = {
        id: userId,
        phone_number,
        nickname: nickname || `管理員${String(phone_number).slice(-4)}`,
        interests: [],
        role: 'admin',
        status: 'active',
        reputation_score: 100,
        created_at: new Date()
      };
      database.users.set(userId, user);
      database.usersByPhone.set(phone_number, userId);
      console.log('[add-admin] created new admin user:', userId, phone_number);
    } else {
      user = database.users.get(userId);
      if (!user) {
        console.warn('[add-admin] userId mapped but user missing, repairing:', userId);
        user = {
          id: userId,
          phone_number,
          nickname: nickname || `管理員${String(phone_number).slice(-4)}`,
          interests: [],
          role: 'admin',
          status: 'active',
          reputation_score: 100,
          created_at: new Date()
        };
      } else {
        // 已存在的帳號處理：
        if (user.role === 'super_admin') {
          return res.status(409).json({ error: '該號碼已是超級管理員，禁止覆蓋' });
        }
        if (user.role === 'admin') {
          return res.status(200).json({ message: '該號碼已是管理員', user });
        }
        // 一般用戶/團長可升級為管理員
        user.role = 'admin';
        if (nickname) user.nickname = nickname;
        user.status = 'active';
      }
      database.users.set(userId, user);
      console.log('[add-admin] upgraded/updated user to admin:', userId);
    }
    return res.status(201).json({ message: '管理員設定完成', user });
  } catch (error) {
    console.error('新增管理員錯誤:', error && error.stack || error);
    return res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 伺服器啟動 ====================

app.listen(port, () => {
  console.log(`🚀 樂活學伴後端 API 服務器運行在 http://localhost:${port}`);
  console.log('📚 可用的 API 端點:');
  console.log('   POST /auth/request-otp - 發送驗證碼');
  console.log('   POST /auth/login - 登入/註冊');
  console.log('   GET  /events - 獲取活動列表');
  console.log('   POST /events - 建立活動（團長/管理員）');
  console.log('   PUT  /events/:id - 更新活動（主辦/管理員）');
  console.log('   POST /events/:id/register - 報名活動');
  console.log('   GET  /users/me - 獲取用戶資訊');
  console.log('   PUT  /users/me - 更新用戶資訊');
  console.log('   GET  /users/me/events - 我的活動');
  console.log('   GET  /users/me/groups - 我的社團');
  console.log('   GET  /categories - 獲取分類');
  console.log('   GET  /tags - 獲取標籤');
  console.log('   GET  /groups - 獲取群組');
  console.log('   POST /groups/:id/join - 加入群組');
  console.log('   GET  /groups/:id/posts - 群組貼文列表');
  console.log('   POST /groups/:id/posts - 發表貼文');
  console.log('   POST /safety/report - 安全通報');
  console.log('   POST /upload - 檔案上傳（模擬）');
  console.log('   GET  /notifications - 通知列表');
  console.log('   POST /notifications/:id/read - 通知已讀');
  console.log('   GET  /admin/users - 用戶列表（管理員）');
  console.log('   PUT  /admin/users/:id/status - 更新用戶狀態（管理員）');
  console.log('   POST /admin/add-admin - 新增管理員（超級管理員）');
  console.log('   GET  /admin/events/pending - 待審活動（管理員）');
  console.log('   POST /admin/events/:id/approve|reject - 活動審核（管理員）');
  console.log('   GET  /admin/kyc-requests - KYC 申請列表（管理員）');
  console.log('   POST /admin/kyc-requests/:userId/approve|reject - KYC 審核（管理員）');
  console.log('   GET  /admin/stats - 儀表板統計（管理員）');
  console.log('');
  console.log('🔑 測試帳號: 任意手機號 + 驗證碼 1234');
  console.log('');
  console.log('📊 初始化完成:');
  console.log(`   - ${database.categories.size} 個分類`);
  console.log(`   - ${database.events.size} 個範例活動`);
  console.log(`   - ${database.users.size} 個系統用戶`);
});
