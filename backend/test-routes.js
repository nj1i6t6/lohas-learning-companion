const express = require('express');
const app = express();

// 測試路由
app.put('/users/me', (req, res) => {
  console.log('PUT /users/me 被調用了！');
  res.json({ message: '路由正常' });
});

app.listen(3333, () => {
  console.log('測試伺服器運行在 3333');
});
