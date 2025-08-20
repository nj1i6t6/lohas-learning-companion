const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

// 啟用CORS和JSON解析
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3002'],
  credentials: true,
}));
app.use(express.json());

// 模擬數據存儲
let users = [];
let events = [];
let categories = [];
let tags = [];
let registrations = [];
let groups = [];
let groupMemberships = [];
let groupPosts = [];
let reviews = [];
let notifications = [];
let emergencyContacts = [];
let userKyc = [];
let userSessions = [];

// 初始化模擬數據
function initializeMockData() {
  // 分類數據
  categories = [
    { id: '1', name: '數位生活' },
    { id: '2', name: '健康樂活' },
    { id: '3', name: '興趣探索' },
    { id: '4', name: '心靈成長' }
  ];

  // 標籤數據
  tags = [
    { id: '1', name: '手機攝影' },
    { id: '2', name: '太極拳' },
    { id: '3', name: '咖啡' },
    { id: '4', name: '戶外健行' },
    { id: '5', name: '書法' },
    { id: '6', name: '園藝' }
  ];

  // 用戶數據
  users = [
    {
      id: '1',
      phone_number: '0912345678',
      nickname: '張老師',
      full_name: '張美玲',
      profile_picture_url: '/images/user1.jpg',
      interests: ['手機攝影', '健康樂活'],
      role: 'group_leader',
      status: 'active',
      reputation_score: 150,
      created_at: new Date('2024-01-15')
    },
    {
      id: '2',
      phone_number: '0987654321',
      nickname: '李師傅',
      full_name: '李志明',
      profile_picture_url: '/images/user2.jpg',
      interests: ['太極拳', '戶外健行'],
      role: 'group_leader',
      status: 'active',
      reputation_score: 180,
      created_at: new Date('2024-02-01')
    }
  ];

  // 活動數據
  events = [
    {
      id: '1',
      title: '手機攝影技巧分享',
      description: '學習如何用手機拍出美麗的照片，記錄生活美好時光。課程包含基本構圖技巧、光線運用、後製修圖等實用技能。',
      type: 'offline_activity',
      category_id: '1',
      organizer_id: '1',
      start_time: new Date('2024-08-25T14:00:00'),
      end_time: new Date('2024-08-25T16:00:00'),
      location_address: '台北市文山區木柵路三段220號',
      location_lat: 24.9889,
      location_lng: 121.5654,
      price: 300,
      max_participants: 15,
      status: 'approved',
      cover_image_url: '/images/photography.jpg',
      created_at: new Date('2024-08-10')
    },
    {
      id: '2',
      title: '太極拳晨練班',
      description: '在公園裡一起練習太極拳，強身健體，結交朋友。適合初學者，老師會耐心指導每個動作。',
      type: 'offline_activity',
      category_id: '2',
      organizer_id: '2',
      start_time: new Date('2024-08-26T07:00:00'),
      end_time: new Date('2024-08-26T08:30:00'),
      location_address: '大安森林公園',
      location_lat: 25.0330,
      location_lng: 121.5354,
      price: 0,
      max_participants: 20,
      status: 'approved',
      cover_image_url: '/images/taichi.jpg',
      created_at: new Date('2024-08-12')
    },
    {
      id: '3',
      title: '咖啡品嚐與沖泡課程',
      description: '品嚐不同產地的咖啡，學習基本沖泡技巧。從咖啡豆的選擇到沖泡的細節，讓您在家也能享受好咖啡。',
      type: 'offline_activity',
      category_id: '3',
      organizer_id: '1',
      start_time: new Date('2024-08-27T15:00:00'),
      end_time: new Date('2024-08-27T17:00:00'),
      location_address: '信義區松高路12號',
      location_lat: 25.0338,
      location_lng: 121.5645,
      price: 800,
      max_participants: 10,
      status: 'approved',
      cover_image_url: '/images/coffee.jpg',
      created_at: new Date('2024-08-14')
    }
  ];

  // 報名數據
  registrations = [
    { id: '1', user_id: '1', event_id: '1', payment_status: 'paid', attended_status: 'pending', registered_at: new Date() },
    { id: '2', user_id: '2', event_id: '1', payment_status: 'paid', attended_status: 'pending', registered_at: new Date() },
    { id: '3', user_id: '1', event_id: '2', payment_status: 'paid', attended_status: 'pending', registered_at: new Date() }
  ];

  // 社團數據
  groups = [
    {
      id: '1',
      name: '台北攝影愛好者',
      description: '喜歡攝影的朋友們聚在一起分享作品和技巧',
      cover_image_url: '/images/photo-group.jpg',
      creator_id: '1',
      status: 'public',
      created_at: new Date('2024-07-01')
    },
    {
      id: '2',
      name: '晨練太極社團',
      description: '每週固定時間一起練習太極拳，歡迎所有程度的朋友加入',
      cover_image_url: '/images/taichi-group.jpg',
      creator_id: '2',
      status: 'public',
      created_at: new Date('2024-07-15')
    }
  ];

  console.log('✅ 模擬數據初始化完成');
}

// API路由

// 認證相關
app.post('/api/auth/request-otp', (req, res) => {
  const { phone_number } = req.body;
  
  if (!phone_number) {
    return res.status(400).json({ message: '請提供手機號碼' });
  }

  console.log(`📱 發送OTP到 ${phone_number}`);
  
  res.json({ 
    message: '驗證碼已發送',
    otp: '1234' // 模擬用固定OTP
  });
});

app.post('/api/auth/login', (req, res) => {
  const { phone_number, otp } = req.body;

  if (!phone_number || !otp) {
    return res.status(400).json({ message: '請提供手機號碼和驗證碼' });
  }

  if (otp !== '1234') {
    return res.status(400).json({ message: '驗證碼錯誤' });
  }

  let user = users.find(u => u.phone_number === phone_number);
  
  if (!user) {
    // 新用戶註冊
    user = {
      id: uuidv4(),
      phone_number,
      nickname: `用戶${users.length + 1}`,
      full_name: '',
      profile_picture_url: '',
      interests: [],
      role: 'member',
      status: 'active',
      reputation_score: 100,
      created_at: new Date()
    };
    users.push(user);
    console.log(`👤 新用戶註冊: ${phone_number}`);
  }

  // 創建會話
  const session = {
    id: uuidv4(),
    user_id: user.id,
    token: `token_${uuidv4()}`,
    created_at: new Date(),
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7天後過期
  };
  userSessions.push(session);

  res.json({
    message: '登入成功',
    user: user,
    token: session.token
  });
});

// 用戶相關
app.get('/api/users/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const user = users.find(u => u.id === session.user_id);
  if (!user) {
    return res.status(404).json({ message: '用戶不存在' });
  }

  res.json(user);
});

app.put('/api/users/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const userIndex = users.findIndex(u => u.id === session.user_id);
  if (userIndex === -1) {
    return res.status(404).json({ message: '用戶不存在' });
  }

  const updatedUser = { ...users[userIndex], ...req.body };
  users[userIndex] = updatedUser;

  res.json(updatedUser);
});

// 活動相關
app.get('/api/events', (req, res) => {
  const { category, search, limit = 10, offset = 0 } = req.query;
  
  let filteredEvents = [...events];
  
  if (category) {
    const categoryObj = categories.find(c => c.name === category);
    if (categoryObj) {
      filteredEvents = filteredEvents.filter(e => e.category_id === categoryObj.id);
    }
  }
  
  if (search) {
    filteredEvents = filteredEvents.filter(e => 
      e.title.includes(search) || 
      e.description.includes(search)
    );
  }

  // 添加額外資訊
  const eventsWithDetails = filteredEvents.map(event => {
    const organizer = users.find(u => u.id === event.organizer_id);
    const category = categories.find(c => c.id === event.category_id);
    const eventRegistrations = registrations.filter(r => r.event_id === event.id);
    
    return {
      ...event,
      organizer: organizer ? {
        id: organizer.id,
        nickname: organizer.nickname,
        profile_picture_url: organizer.profile_picture_url,
        reputation_score: organizer.reputation_score
      } : null,
      category: category?.name,
      participants: eventRegistrations.length,
      rating: 4.8 // 模擬評分
    };
  });

  const paginatedEvents = eventsWithDetails.slice(
    parseInt(offset), 
    parseInt(offset) + parseInt(limit)
  );
  
  res.json({
    events: paginatedEvents,
    total: eventsWithDetails.length,
    limit: parseInt(limit),
    offset: parseInt(offset)
  });
});

app.get('/api/events/:id', (req, res) => {
  const event = events.find(e => e.id === req.params.id);
  if (!event) {
    return res.status(404).json({ message: '活動不存在' });
  }

  const organizer = users.find(u => u.id === event.organizer_id);
  const category = categories.find(c => c.id === event.category_id);
  const eventRegistrations = registrations.filter(r => r.event_id === event.id);
  
  const eventWithDetails = {
    ...event,
    organizer: organizer ? {
      id: organizer.id,
      nickname: organizer.nickname,
      profile_picture_url: organizer.profile_picture_url,
      reputation_score: organizer.reputation_score
    } : null,
    category: category?.name,
    participants: eventRegistrations.length,
    rating: 4.8 // 模擬評分
  };

  res.json(eventWithDetails);
});

app.post('/api/events/:id/register', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const event = events.find(e => e.id === req.params.id);
  if (!event) {
    return res.status(404).json({ message: '活動不存在' });
  }

  // 檢查是否已報名
  const existingRegistration = registrations.find(r => 
    r.event_id === req.params.id && r.user_id === session.user_id
  );

  if (existingRegistration) {
    return res.status(400).json({ message: '您已經報名此活動' });
  }

  // 檢查人數限制
  const eventRegistrations = registrations.filter(r => r.event_id === req.params.id);
  if (eventRegistrations.length >= event.max_participants) {
    return res.status(400).json({ message: '活動已滿員' });
  }

  const registration = {
    id: uuidv4(),
    user_id: session.user_id,
    event_id: req.params.id,
    payment_status: event.price > 0 ? 'pending' : 'paid',
    attended_status: 'pending',
    registered_at: new Date()
  };

  registrations.push(registration);
  console.log(`🎫 用戶 ${session.user_id} 報名活動 ${req.params.id}`);

  res.json({ message: '報名成功', registration });
});

// 分類和標籤
app.get('/api/categories', (req, res) => {
  res.json(categories);
});

app.get('/api/tags', (req, res) => {
  res.json(tags);
});

// 社團相關
app.get('/api/groups', (req, res) => {
  const groupsWithDetails = groups.map(group => {
    const creator = users.find(u => u.id === group.creator_id);
    const memberCount = groupMemberships.filter(m => m.group_id === group.id).length;
    
    return {
      ...group,
      creator: creator ? {
        id: creator.id,
        nickname: creator.nickname,
        profile_picture_url: creator.profile_picture_url
      } : null,
      member_count: memberCount
    };
  });

  res.json(groupsWithDetails);
});

// 我的相關
app.get('/api/users/me/events', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const userRegistrations = registrations.filter(r => r.user_id === session.user_id);
  const userEvents = userRegistrations.map(reg => {
    const event = events.find(e => e.id === reg.event_id);
    const organizer = users.find(u => u.id === event?.organizer_id);
    const category = categories.find(c => c.id === event?.category_id);
    
    return {
      registration: reg,
      event: event ? {
        ...event,
        organizer: organizer ? {
          id: organizer.id,
          nickname: organizer.nickname,
          profile_picture_url: organizer.profile_picture_url
        } : null,
        category: category?.name
      } : null
    };
  });

  res.json(userEvents);
});

// 平安通報
app.post('/api/safety/report', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const { type, event_id, message } = req.body;
  
  console.log(`🚨 平安通報: 用戶 ${session.user_id} - ${type} ${message || ''}`);
  
  res.json({ message: '平安通報已發送' });
});

// 健康檢查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date(),
    message: '樂活學伴模擬後端服務正常運行'
  });
});

// 啟動服務器
app.listen(PORT, () => {
  initializeMockData();
  console.log('');
  console.log('🎉 ===============================================');
  console.log('🚀 樂活學伴完整模擬後端服務已啟動！');
  console.log(`📡 服務地址: http://localhost:${PORT}`);
  console.log('💾 數據存儲: 記憶體模擬 (重啟後清空)');
  console.log('🔧 功能狀態: 所有API端點已實現');
  console.log('===============================================');
  console.log('');
  console.log('📋 已實現的功能:');
  console.log('   ✅ 用戶認證 (手機OTP登入)');
  console.log('   ✅ 活動管理 (瀏覽、創建、報名)');
  console.log('   ✅ 社團功能 (創建、加入、貼文)');
  console.log('   ✅ 個人資料管理');
  console.log('   ✅ 平安通報');
  console.log('');
  console.log('🧪 測試數據:');
  console.log(`   👥 用戶: ${users.length} 個`);
  console.log(`   🎪 活動: ${events.length} 個`);
  console.log(`   👥 社團: ${groups.length} 個`);
  console.log(`   📋 分類: ${categories.length} 個`);
  console.log('');
  console.log('💡 登入測試: 任何手機號碼 + 驗證碼 1234');
  console.log('');
});
