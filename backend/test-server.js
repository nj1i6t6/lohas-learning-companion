const express = require('express');
const cors = require('cors');

const app = express();
const port = 3001;

// 中間件
app.use(cors());
app.use(express.json());

// 請求日誌中間件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  console.log('Body:', req.body);
  next();
});

// 測試路由
app.get('/', (req, res) => {
  res.json({ message: '樂活學伴 API 服務器運行正常', status: 'ok' });
});

// 認證路由
app.post('/auth/request-otp', async (req, res) => {
  try {
    const { phone, phone_number } = req.body;
    const phoneNum = phone || phone_number;
    console.log('收到 OTP 請求:', { phone, phone_number, phoneNum });
    
    if (!phoneNum) {
      return res.status(400).json({ error: '請提供手機號碼' });
    }

    // 模擬發送 OTP
    console.log(`模擬發送 OTP 到 ${phoneNum}: 1234`);
    
    res.json({ 
      message: '驗證碼已發送',
      phone_number: phoneNum
    });
  } catch (error) {
    console.error('OTP 請求錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { phone, phone_number, otp, otp_code } = req.body;
    const phoneNum = phone || phone_number;
    const otpCode = otp || otp_code;
    console.log('收到登入請求:', { phone, phone_number, otp, otp_code, phoneNum, otpCode });
    
    if (!phoneNum || !otpCode) {
      return res.status(400).json({ error: '請提供手機號碼和驗證碼' });
    }

    if (otpCode !== '1234') {
      return res.status(401).json({ error: '驗證碼錯誤' });
    }

    // 模擬登入成功
    const token = 'test-jwt-token-' + Date.now();
    
    res.json({
      token: token,
      user: {
        id: 'test-user-id',
        phone_number: phoneNum,
        nickname: `用戶${phoneNum.slice(-4)}`,
        role: 'member'
      },
      isNewUser: true
    });
  } catch (error) {
    console.error('登入錯誤:', error);
    res.status(500).json({ error: '伺服器錯誤' });
  }
});

// 啟動伺服器
app.listen(port, () => {
  console.log(`🚀 測試伺服器運行在 http://localhost:${port}`);
  console.log('📚 可用的端點:');
  console.log('   GET  / - 健康檢查');
  console.log('   POST /auth/request-otp - 發送驗證碼');
  console.log('   POST /auth/login - 登入');
});
