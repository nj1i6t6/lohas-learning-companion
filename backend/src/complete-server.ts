import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { MemoryDatabase } from './database/memory-database';

const app = express();
const port = 3001;
const JWT_SECRET = 'your-secret-key'; // 實際應用中應該使用環境變數

// 中間件
app.use(cors());
app.use(express.json());

// 取得資料庫實例
const db = MemoryDatabase.getInstance();

// 認證中間件
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: '需要認證 Token' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ error: '無效的 Token' });
    }
    req.user = user;
    next();
  });
};

// ==================== 認證路由 ====================

// 發送 OTP 驗證碼
app.post('/auth/request-otp', async (req, res) => {
  try {
    const { phone_number } = req.body;
    
    if (!phone_number) {
      return res.status(400).json({ error: '請提供手機號碼' });
    }

    // 驗證手機號碼格式
    const phoneRegex = /^09\d{8}$/;
    if (!phoneRegex.test(phone_number)) {
      return res.status(400).json({ error: '無效的手機號碼格式' });
    }

    // 模擬發送簡訊 OTP（開發環境固定為 1234）
    const otpCode = '1234';
    console.log(`[模擬簡訊] 發送至 ${phone_number}: 您的驗證碼是 ${otpCode}，5分鐘內有效。`);

    res.json({ 
      message: '驗證碼已發送，請查收簡訊',
      test_code: otpCode // 開發環境顯示測試碼
    });
  } catch (error) {
    console.error('發送 OTP 錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 登入/註冊
app.post('/auth/login', async (req, res) => {
  try {
    const { phone_number, otp_code } = req.body;
    
    if (!phone_number || !otp_code) {
      return res.status(400).json({ error: '請提供手機號碼和驗證碼' });
    }

    // 驗證 OTP（開發環境固定驗證碼為 1234）
    if (otp_code !== '1234') {
      return res.status(401).json({ error: '驗證碼錯誤' });
    }

    // 查找或創建用戶
    let user = db.getUserByPhone(phone_number);
    if (!user) {
      user = db.createUser(phone_number);
      
      // 發送歡迎通知
      db.createNotification(
        user.id,
        'welcome',
        '歡迎加入樂活學伴！開始探索精彩的學習與社交之旅吧！'
      );
    }

    // 生成 JWT Token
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
      access_token: token,
      user: {
        id: user.id,
        phone_number: user.phone_number,
        nickname: user.nickname,
        role: user.role,
        status: user.status,
        interests: user.interests,
        reputation_score: user.reputation_score
      }
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 驗證 Token
app.post('/auth/validate', authenticateToken, (req: any, res) => {
  const user = db.getUserById(req.user.sub);
  if (!user) {
    return res.status(404).json({ error: '用戶不存在' });
  }
  
  res.json({ user });
});

// ==================== 用戶路由 ====================

// 獲取當前用戶資訊
app.get('/users/me', authenticateToken, (req: any, res) => {
  const user = db.getUserById(req.user.sub);
  if (!user) {
    return res.status(404).json({ error: '用戶不存在' });
  }
  
  res.json(user);
});

// 更新用戶資訊
app.put('/users/me', authenticateToken, (req: any, res) => {
  try {
    const userId = req.user.sub;
    const updates = req.body;
    
    // 過濾允許更新的欄位
    const allowedFields = ['nickname', 'interests', 'profile_picture_url'];
    const filteredUpdates: any = {};
    
    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        filteredUpdates[field] = updates[field];
      }
    });
    
    const updatedUser = db.updateUser(userId, filteredUpdates);
    if (!updatedUser) {
      return res.status(404).json({ error: '用戶不存在' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    console.error('更新用戶錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 獲取用戶的緊急聯絡人
app.get('/users/me/emergency-contacts', authenticateToken, (req: any, res) => {
  const contacts = db.getEmergencyContactsByUser(req.user.sub);
  res.json(contacts);
});

// 新增緊急聯絡人
app.post('/users/me/emergency-contacts', authenticateToken, (req: any, res) => {
  try {
    const { contact_name, contact_phone, is_default } = req.body;
    
    if (!contact_name || !contact_phone) {
      return res.status(400).json({ error: '請提供聯絡人姓名和電話' });
    }
    
    const contact = db.createEmergencyContact(
      req.user.sub,
      contact_name,
      contact_phone,
      is_default || false
    );
    
    res.status(201).json(contact);
  } catch (error) {
    console.error('新增緊急聯絡人錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 申請成為團長（KYC）
app.post('/users/me/kyc', authenticateToken, (req: any, res) => {
  try {
    // 模擬檔案上傳處理
    console.log('[模擬] KYC 文件上傳處理');
    
    // 在實際應用中，這裡會：
    // 1. 處理檔案上傳
    // 2. 儲存到雲端儲存
    // 3. 創建 KYC 申請記錄
    
    res.json({ 
      message: 'KYC 申請已提交，我們會在 3-5 個工作天內審核',
      status: 'pending'
    });
  } catch (error) {
    console.error('KYC 申請錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 活動路由 ====================

// 獲取活動列表
app.get('/events', (req, res) => {
  try {
    const {
      category_id,
      type,
      status = 'approved',
      limit = 20,
      offset = 0
    } = req.query;
    
    const events = db.getEventsByFilters({
      category_id: category_id as string,
      type: type as any,
      status: status as any,
      limit: parseInt(limit as string),
      offset: parseInt(offset as string)
    });
    
    // 加入主辦者資訊
    const eventsWithOrganizer = events.map(event => {
      const organizer = db.getUserById(event.organizer_id);
      return {
        ...event,
        organizer: organizer ? {
          id: organizer.id,
          nickname: organizer.nickname,
          reputation_score: organizer.reputation_score
        } : null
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

// 獲取單一活動詳情
app.get('/events/:id', (req, res) => {
  try {
    const event = db.getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: '活動不存在' });
    }
    
    const organizer = db.getUserById(event.organizer_id);
    
    res.json({
      ...event,
      organizer: organizer ? {
        id: organizer.id,
        nickname: organizer.nickname,
        reputation_score: organizer.reputation_score
      } : null
    });
  } catch (error) {
    console.error('獲取活動詳情錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 報名活動
app.post('/events/:id/register', authenticateToken, (req: any, res) => {
  try {
    const eventId = req.params.id;
    const userId = req.user.sub;
    
    const registration = db.createRegistration(userId, eventId);
    
    // 創建通知
    db.createNotification(
      userId,
      'event_registered',
      `您已成功報名活動！`,
      `/events/${eventId}`
    );
    
    res.status(201).json(registration);
  } catch (error: any) {
    console.error('報名活動錯誤:', error);
    if (error.message === '已經報名過此活動') {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: '伺服器錯誤' });
    }
  }
});

// 創建活動（需要團長權限）
app.post('/events', authenticateToken, (req: any, res) => {
  try {
    const user = db.getUserById(req.user.sub);
    if (!user || (user.role !== 'group_leader' && user.role !== 'admin')) {
      return res.status(403).json({ error: '需要團長權限才能創建活動' });
    }
    
    const eventData = {
      ...req.body,
      organizer_id: req.user.sub,
      status: 'pending_approval' as const // 預設需要審核
    };
    
    const event = db.createEvent(eventData);
    res.status(201).json(event);
  } catch (error) {
    console.error('創建活動錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 分類和標籤路由 ====================

// 獲取所有分類
app.get('/categories', (req, res) => {
  const categories = db.getAllCategories();
  res.json(categories);
});

// 獲取所有標籤
app.get('/tags', (req, res) => {
  const tags = db.getAllTags();
  res.json(tags);
});

// ==================== 群組路由 ====================

// 獲取群組列表
app.get('/groups', (req, res) => {
  const groups = Array.from(db.groups.values());
  res.json(groups);
});

// 創建群組
app.post('/groups', authenticateToken, (req: any, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: '請提供群組名稱' });
    }
    
    const group = db.createGroup(name, req.user.sub, description);
    res.status(201).json(group);
  } catch (error) {
    console.error('創建群組錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 加入群組
app.post('/groups/:id/join', authenticateToken, (req: any, res) => {
  try {
    const groupId = req.params.id;
    const userId = req.user.sub;
    
    const membership = db.joinGroup(userId, groupId);
    res.status(201).json(membership);
  } catch (error: any) {
    console.error('加入群組錯誤:', error);
    if (error.message === '已經是群組成員') {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: '伺服器錯誤' });
    }
  }
});

// ==================== 通知路由 ====================

// 獲取用戶通知
app.get('/notifications', authenticateToken, (req: any, res) => {
  const notifications = db.getNotificationsByUser(req.user.sub);
  res.json(notifications);
});

// ==================== 安全通報路由 ====================

// 安全通報
app.post('/safety/report', authenticateToken, (req: any, res) => {
  try {
    const { type, event_id, message } = req.body;
    const userId = req.user.sub;
    
    if (!['arrived', 'departed', 'emergency'].includes(type)) {
      return res.status(400).json({ error: '無效的通報類型' });
    }
    
    const notification = db.createSafetyReport(userId, type, event_id, message);
    
    res.json({
      message: '安全通報已發送',
      notification
    });
  } catch (error) {
    console.error('安全通報錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 管理後台路由 ====================

// 管理員驗證中間件
const requireAdmin = (req: any, res: any, next: any) => {
  const user = db.getUserById(req.user.sub);
  if (!user || user.role !== 'admin') {
    return res.status(403).json({ error: '需要管理員權限' });
  }
  next();
};

// 獲取所有用戶（管理員）
app.get('/admin/users', authenticateToken, requireAdmin, (req, res) => {
  const users = Array.from(db.users.values());
  res.json(users);
});

// 更新用戶狀態（管理員）
app.put('/admin/users/:id/status', authenticateToken, requireAdmin, (req, res) => {
  try {
    const { status } = req.body;
    const userId = req.params.id;
    
    const updatedUser = db.updateUser(userId, { status });
    if (!updatedUser) {
      return res.status(404).json({ error: '用戶不存在' });
    }
    
    res.json(updatedUser);
  } catch (error) {
    console.error('更新用戶狀態錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 審核活動（管理員）
app.post('/admin/events/:id/approve', authenticateToken, requireAdmin, (req, res) => {
  try {
    const eventId = req.params.id;
    const { status } = req.body; // 'approved' 或 'rejected'
    
    const event = db.getEventById(eventId);
    if (!event) {
      return res.status(404).json({ error: '活動不存在' });
    }
    
    // 更新活動狀態（這裡需要在資料庫中實現 updateEvent 方法）
    // const updatedEvent = db.updateEvent(eventId, { status });
    
    res.json({ message: `活動已${status === 'approved' ? '批准' : '拒絕'}` });
  } catch (error) {
    console.error('審核活動錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 支付路由（模擬） ====================

// 創建支付訂單
app.post('/payments/create-order', authenticateToken, (req: any, res) => {
  try {
    const { event_id, amount } = req.body;
    
    // 模擬建立支付訂單
    const orderId = `order_${Date.now()}`;
    
    console.log(`[模擬支付] 創建訂單 ${orderId}，金額 ${amount} 元`);
    
    // 實際實現會整合金流服務（如綠界、藍新等）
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
    // 模擬處理支付結果回調
    console.log('[模擬支付回調] 收到支付結果:', req.body);
    
    // 實際實現會：
    // 1. 驗證回調簽名
    // 2. 更新訂單狀態
    // 3. 更新報名狀態
    // 4. 發送通知
    
    res.json({ status: 'received' });
  } catch (error) {
    console.error('處理支付回調錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// ==================== 伺服器啟動 ====================

app.listen(port, () => {
  console.log(`🚀 樂活學伴後端 API 服務器運行在 http://localhost:${port}`);
  console.log('📚 可用的 API 端點:');
  console.log('   POST /auth/request-otp - 發送驗證碼');
  console.log('   POST /auth/login - 登入/註冊');
  console.log('   GET  /events - 獲取活動列表');
  console.log('   POST /events/:id/register - 報名活動');
  console.log('   GET  /users/me - 獲取用戶資訊');
  console.log('   GET  /categories - 獲取分類');
  console.log('   GET  /groups - 獲取群組');
  console.log('   POST /safety/report - 安全通報');
  console.log('');
  console.log('🔑 測試帳號: 任意手機號 + 驗證碼 1234');
});
