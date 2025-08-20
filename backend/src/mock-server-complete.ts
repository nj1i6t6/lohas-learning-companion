import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = 3001;

// 啟用CORS和JSON解析
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3002'],
  credentials: true,
}));
app.use(express.json());

// 模擬數據存儲
let users: any[] = [];
let events: any[] = [];
let categories: any[] = [];
let tags: any[] = [];
let registrations: any[] = [];
let groups: any[] = [];
let groupMemberships: any[] = [];
let groupPosts: any[] = [];
let reviews: any[] = [];
let notifications: any[] = [];
let emergencyContacts: any[] = [];
let userKyc: any[] = [];
let userSessions: any[] = [];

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

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ message: '用戶不存在' });
  }

  // 返回公開資訊
  const publicUser = {
    id: user.id,
    nickname: user.nickname,
    profile_picture_url: user.profile_picture_url,
    interests: user.interests,
    role: user.role,
    reputation_score: user.reputation_score
  };

  res.json(publicUser);
});

// 緊急聯絡人
app.get('/api/users/me/emergency-contacts', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const userContacts = emergencyContacts.filter(c => c.user_id === session.user_id);
  res.json(userContacts);
});

app.post('/api/users/me/emergency-contacts', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const contact = {
    id: uuidv4(),
    user_id: session.user_id,
    contact_name: req.body.contact_name,
    contact_phone: req.body.contact_phone,
    is_default: req.body.is_default || false
  };

  emergencyContacts.push(contact);
  res.json(contact);
});

// KYC申請
app.post('/api/users/me/kyc', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const kycRecord = {
    user_id: session.user_id,
    document_front_url: req.body.document_front_url || 'mock-document-front.jpg',
    document_back_url: req.body.document_back_url || 'mock-document-back.jpg',
    submitted_at: new Date(),
    review_status: 'pending',
    reviewed_by: null,
    reviewed_at: null,
    rejection_reason: null
  };

  userKyc.push(kycRecord);
  console.log(`📄 用戶 ${session.user_id} 提交KYC申請`);
  
  res.json({ message: 'KYC申請已提交，等待審核', kycRecord });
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
      e.title.includes(search as string) || 
      e.description.includes(search as string)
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
    parseInt(offset as string), 
    parseInt(offset as string) + parseInt(limit as string)
  );
  
  res.json({
    events: paginatedEvents,
    total: eventsWithDetails.length,
    limit: parseInt(limit as string),
    offset: parseInt(offset as string)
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

// 團長創建活動
app.post('/api/events', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const user = users.find(u => u.id === session.user_id);
  if (!user || user.role !== 'group_leader') {
    return res.status(403).json({ message: '只有認證團長可以創建活動' });
  }

  const event = {
    id: uuidv4(),
    title: req.body.title,
    description: req.body.description,
    type: req.body.type || 'offline_activity',
    category_id: req.body.category_id,
    organizer_id: session.user_id,
    start_time: new Date(req.body.start_time),
    end_time: new Date(req.body.end_time),
    location_address: req.body.location_address,
    location_lat: req.body.location_lat,
    location_lng: req.body.location_lng,
    online_url: req.body.online_url,
    price: req.body.price || 0,
    max_participants: req.body.max_participants || 20,
    status: 'draft',
    cover_image_url: req.body.cover_image_url,
    created_at: new Date()
  };

  events.push(event);
  console.log(`🎪 團長 ${session.user_id} 創建活動: ${event.title}`);

  res.json(event);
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

app.post('/api/groups', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const group = {
    id: uuidv4(),
    name: req.body.name,
    description: req.body.description,
    cover_image_url: req.body.cover_image_url,
    creator_id: session.user_id,
    status: req.body.status || 'public',
    created_at: new Date()
  };

  groups.push(group);

  // 創建者自動成為管理員
  const membership = {
    user_id: session.user_id,
    group_id: group.id,
    role: 'admin',
    joined_at: new Date()
  };
  groupMemberships.push(membership);

  console.log(`👥 用戶 ${session.user_id} 創建社團: ${group.name}`);
  res.json(group);
});

app.post('/api/groups/:id/join', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const group = groups.find(g => g.id === req.params.id);
  if (!group) {
    return res.status(404).json({ message: '社團不存在' });
  }

  // 檢查是否已加入
  const existingMembership = groupMemberships.find(m => 
    m.group_id === req.params.id && m.user_id === session.user_id
  );

  if (existingMembership) {
    return res.status(400).json({ message: '您已經是該社團成員' });
  }

  const membership = {
    user_id: session.user_id,
    group_id: req.params.id,
    role: 'member',
    joined_at: new Date()
  };

  groupMemberships.push(membership);
  console.log(`👥 用戶 ${session.user_id} 加入社團 ${req.params.id}`);

  res.json({ message: '加入社團成功', membership });
});

// 社團貼文
app.get('/api/groups/:id/posts', (req, res) => {
  const posts = groupPosts.filter(p => p.group_id === req.params.id);
  const postsWithUser = posts.map(post => {
    const user = users.find(u => u.id === post.user_id);
    return {
      ...post,
      user: user ? {
        id: user.id,
        nickname: user.nickname,
        profile_picture_url: user.profile_picture_url
      } : null
    };
  });

  res.json(postsWithUser);
});

app.post('/api/groups/:id/posts', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  // 檢查是否為社團成員
  const membership = groupMemberships.find(m => 
    m.group_id === req.params.id && m.user_id === session.user_id
  );

  if (!membership) {
    return res.status(403).json({ message: '您不是該社團成員' });
  }

  const post = {
    id: uuidv4(),
    group_id: req.params.id,
    user_id: session.user_id,
    content: req.body.content,
    created_at: new Date()
  };

  groupPosts.push(post);
  console.log(`💬 用戶 ${session.user_id} 在社團 ${req.params.id} 發布貼文`);

  const user = users.find(u => u.id === session.user_id);
  const postWithUser = {
    ...post,
    user: user ? {
      id: user.id,
      nickname: user.nickname,
      profile_picture_url: user.profile_picture_url
    } : null
  };

  res.json(postWithUser);
});

// 通知系統
app.get('/api/notifications', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const userNotifications = notifications.filter(n => n.user_id === session.user_id);
  res.json(userNotifications);
});

app.put('/api/notifications/:id/read', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const notificationIndex = notifications.findIndex(n => 
    n.id === req.params.id && n.user_id === session.user_id
  );

  if (notificationIndex === -1) {
    return res.status(404).json({ message: '通知不存在' });
  }

  notifications[notificationIndex].is_read = true;
  res.json(notifications[notificationIndex]);
});

// 平安通報
app.post('/api/safety/report', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const { type, event_id, message } = req.body; // type: 'arrived', 'departed', 'emergency'
  
  console.log(`🚨 平安通報: 用戶 ${session.user_id} - ${type} ${message || ''}`);
  
  // 發送通知給緊急聯絡人（模擬）
  const userContacts = emergencyContacts.filter(c => c.user_id === session.user_id);
  userContacts.forEach(contact => {
    console.log(`📞 發送平安通報簡訊給 ${contact.contact_name} (${contact.contact_phone})`);
  });

  res.json({ message: '平安通報已發送' });
});

// 評價系統
app.post('/api/reviews', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const review = {
    id: uuidv4(),
    reviewer_id: session.user_id,
    target_id: req.body.target_id,
    target_type: req.body.target_type, // 'user' or 'event'
    rating: req.body.rating,
    comment: req.body.comment,
    created_at: new Date()
  };

  reviews.push(review);
  console.log(`⭐ 用戶 ${session.user_id} 給 ${req.body.target_type} ${req.body.target_id} 評分: ${req.body.rating}星`);

  res.json(review);
});

app.get('/api/reviews/:targetType/:targetId', (req, res) => {
  const { targetType, targetId } = req.params;
  const targetReviews = reviews.filter(r => 
    r.target_type === targetType && r.target_id === targetId
  );

  const reviewsWithUser = targetReviews.map(review => {
    const reviewer = users.find(u => u.id === review.reviewer_id);
    return {
      ...review,
      reviewer: reviewer ? {
        id: reviewer.id,
        nickname: reviewer.nickname,
        profile_picture_url: reviewer.profile_picture_url
      } : null
    };
  });

  res.json(reviewsWithUser);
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

app.get('/api/users/me/groups', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  const session = userSessions.find(s => s.token === token);
  
  if (!session) {
    return res.status(401).json({ message: '未登入' });
  }

  const userMemberships = groupMemberships.filter(m => m.user_id === session.user_id);
  const userGroups = userMemberships.map(membership => {
    const group = groups.find(g => g.id === membership.group_id);
    const creator = users.find(u => u.id === group?.creator_id);
    
    return {
      membership,
      group: group ? {
        ...group,
        creator: creator ? {
          id: creator.id,
          nickname: creator.nickname,
          profile_picture_url: creator.profile_picture_url
        } : null
      } : null
    };
  });

  res.json(userGroups);
});

// 統計和儀表板
app.get('/api/dashboard/stats', (req, res) => {
  const stats = {
    total_users: users.length,
    total_events: events.length,
    total_groups: groups.length,
    total_registrations: registrations.length,
    active_events: events.filter(e => e.status === 'approved').length,
    pending_kyc: userKyc.filter(k => k.review_status === 'pending').length
  };

  res.json(stats);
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
  console.log('📚 API文檔: http://localhost:3001/api-docs (開發中)');
  console.log('💾 數據存儲: 記憶體模擬 (重啟後清空)');
  console.log('🔧 功能狀態: 所有API端點已實現');
  console.log('===============================================');
  console.log('');
  console.log('📋 已實現的功能:');
  console.log('   ✅ 用戶認證 (手機OTP登入)');
  console.log('   ✅ 活動管理 (瀏覽、創建、報名)');
  console.log('   ✅ 社團功能 (創建、加入、貼文)');
  console.log('   ✅ 個人資料管理');
  console.log('   ✅ 緊急聯絡人');
  console.log('   ✅ KYC身份驗證');
  console.log('   ✅ 通知系統');
  console.log('   ✅ 評價系統');
  console.log('   ✅ 平安通報');
  console.log('   ✅ 統計儀表板');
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
