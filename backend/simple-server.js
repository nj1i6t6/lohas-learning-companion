const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3001;
const JWT_SECRET = 'lohas-learning-companion-secret';

// 中間件
app.use(cors());
app.use(express.json());

// 簡化的認證中間件
const authenticateToken = (req, res, next) => {
  console.log('認證中間件被調用:', req.method, req.path);
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  console.log('Token:', token);

  if (!token) {
    return res.status(401).json({ error: '需要認證 Token' });
  }

  try {
    const user = jwt.verify(token, JWT_SECRET);
    console.log('驗證成功，用戶:', user);
    req.user = user;
    next();
  } catch (err) {
    console.log('JWT 驗證失敗:', err.message);
    return res.status(403).json({ error: '無效的 Token' });
  }
};

// 簡單的記憶體資料庫
const users = new Map();

// 測試路由
app.get('/', (req, res) => {
  res.json({ message: '樂活學伴 API 服務器運行正常', status: 'ok' });
});

// 認證路由
app.post('/auth/login', (req, res) => {
  try {
    const { phone, otp_code } = req.body;
    console.log('登入請求:', { phone, otp_code });

    if (!phone || !otp_code) {
      return res.status(400).json({ error: '請提供手機號碼和驗證碼' });
    }

    if (otp_code !== '1234') {
      return res.status(401).json({ error: '驗證碼錯誤' });
    }

    // 創建或獲取用戶
    let user = users.get(phone) || {
      id: `user-${Date.now()}`,
      phone_number: phone,
      real_name: '',
      display_name: `用戶${phone.slice(-4)}`,
      role: 'member'
    };
    
    users.set(phone, user);

    // 生成 JWT
    const token = jwt.sign({ sub: user.id, phone: user.phone_number }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      token,
      user,
      isNewUser: !user.real_name
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 用戶路由
app.get('/users/me', authenticateToken, (req, res) => {
  console.log('GET /users/me 被調用');
  const userId = req.user.sub;
  const user = Array.from(users.values()).find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: '用戶不存在' });
  }
  
  res.json(user);
});

app.put('/users/me', authenticateToken, (req, res) => {
  console.log('PUT /users/me 被調用');
  console.log('請求內容:', req.body);
  
  const userId = req.user.sub;
  const user = Array.from(users.values()).find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: '用戶不存在' });
  }

  // 更新用戶資料
  const { real_name, birth_date, gender } = req.body;
  
  if (real_name) {
    user.real_name = real_name;
    const surname = real_name.charAt(0);
    const title = gender === 'female' ? '小姐' : '先生';
    user.display_name = `${surname}${title}`;
  }
  
  if (birth_date) user.birth_date = birth_date;
  if (gender) user.gender = gender;

  // 保存回 Map
  const phone = user.phone_number;
  users.set(phone, user);

  console.log('用戶資料更新成功:', user);
  res.json(user);
});

app.listen(port, () => {
  console.log(`🚀 樂活學伴簡化 API 服務器運行在 http://localhost:${port}`);
  console.log('📚 可用的 API 端點:');
  console.log('   GET  / - 健康檢查');
  console.log('   POST /auth/login - 登入');
  console.log('   GET  /users/me - 獲取用戶資訊');
  console.log('   PUT  /users/me - 更新用戶資訊');
  console.log('🔑 測試帳號: 任意手機號 + 驗證碼 1234');
});
