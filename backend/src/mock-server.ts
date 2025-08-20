import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Module, Controller, Get, Post, Put, Delete, Body, Param, Query, HttpException, HttpStatus } from '@nestjs/common';

// 模擬數據儲存
const mockUsers = new Map();
const mockEvents = new Map();
const mockRegistrations = new Map();

// 初始化一些模擬數據
const initMockData = () => {
  // 模擬使用者
  mockUsers.set('user1', {
    id: 'user1',
    phoneNumber: '0912345678',
    nickname: '張大哥',
    fullName: '張志明',
    interests: ['攝影', '太極拳'],
    role: 'member',
    status: 'active',
    createdAt: new Date(),
  });

  mockUsers.set('user2', {
    id: 'user2',
    phoneNumber: '0987654321',
    nickname: '李老師',
    fullName: '李美美',
    interests: ['咖啡', '烘焙'],
    role: 'group_leader',
    status: 'active',
    createdAt: new Date(),
  });

  // 模擬活動
  mockEvents.set('event1', {
    id: 'event1',
    title: '手機攝影技巧分享',
    description: '學習如何用手機拍出美麗的照片，記錄生活美好時光',
    type: 'offline_activity',
    organizerId: 'user2',
    startTime: new Date('2024-08-25T14:00:00'),
    endTime: new Date('2024-08-25T16:00:00'),
    locationAddress: '台北市文山區指南路二段64號',
    price: 300,
    maxParticipants: 15,
    status: 'approved',
    category: '數位生活',
    organizer: mockUsers.get('user2'),
    currentParticipants: 12,
    rating: 4.8,
    createdAt: new Date(),
  });

  mockEvents.set('event2', {
    id: 'event2',
    title: '太極拳晨練班',
    description: '在公園裡一起練習太極拳，強身健體，結交朋友',
    type: 'offline_activity',
    organizerId: 'user2',
    startTime: new Date('2024-08-26T07:00:00'),
    endTime: new Date('2024-08-26T08:30:00'),
    locationAddress: '大安森林公園',
    price: 0,
    maxParticipants: 20,
    status: 'approved',
    category: '健康樂活',
    organizer: mockUsers.get('user2'),
    currentParticipants: 8,
    rating: 4.9,
    createdAt: new Date(),
  });

  mockEvents.set('event3', {
    id: 'event3',
    title: '咖啡品嚐與沖泡課程',
    description: '品嚐不同產地的咖啡，學習基本沖泡技巧',
    type: 'offline_activity',
    organizerId: 'user2',
    startTime: new Date('2024-08-27T15:00:00'),
    endTime: new Date('2024-08-27T17:00:00'),
    locationAddress: '信義區咖啡館',
    price: 800,
    maxParticipants: 10,
    status: 'approved',
    category: '興趣探索',
    organizer: mockUsers.get('user2'),
    currentParticipants: 6,
    rating: 4.7,
    createdAt: new Date(),
  });
};

// 健康檢查控制器
@Controller()
class HealthController {
  @Get()
  getHealth() {
    return {
      status: 'OK',
      message: '樂活學伴後端服務運行正常',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      features: {
        auth: '✅ 模擬認證',
        users: '✅ 使用者管理',
        events: '✅ 活動管理',
        database: '⚠️ 使用記憶體模擬',
      }
    };
  }
}

// 認證控制器
@Controller('auth')
class AuthController {
  @Post('request-otp')
  requestOtp(@Body() body: { phoneNumber: string }) {
    const { phoneNumber } = body;
    console.log(`📱 模擬發送OTP到 ${phoneNumber}: 1234`);
    return {
      success: true,
      message: 'OTP已發送到您的手機',
      mockOtp: '1234', // 開發用，生產環境不會回傳
    };
  }

  @Post('verify-otp')
  verifyOtp(@Body() body: { phoneNumber: string; otpCode: string }) {
    const { phoneNumber, otpCode } = body;
    
    if (otpCode !== '1234') {
      throw new HttpException('無效的驗證碼', HttpStatus.UNAUTHORIZED);
    }

    // 查找或創建使用者
    let user = Array.from(mockUsers.values()).find(u => u.phoneNumber === phoneNumber);
    
    if (!user) {
      const userId = `user_${Date.now()}`;
      user = {
        id: userId,
        phoneNumber,
        nickname: `使用者${phoneNumber.slice(-4)}`,
        interests: [],
        role: 'member',
        status: 'active',
        createdAt: new Date(),
      };
      mockUsers.set(userId, user);
    }

    return {
      success: true,
      message: '登入成功',
      accessToken: `mock_token_${user.id}`,
      user,
    };
  }
}

// 使用者控制器
@Controller('users')
class UsersController {
  @Get('me')
  getProfile(@Query('token') token: string) {
    if (!token || !token.startsWith('mock_token_')) {
      throw new HttpException('需要登入', HttpStatus.UNAUTHORIZED);
    }
    
    const userId = token.replace('mock_token_', '');
    const user = mockUsers.get(userId);
    
    if (!user) {
      throw new HttpException('使用者不存在', HttpStatus.NOT_FOUND);
    }
    
    return user;
  }

  @Put('me')
  updateProfile(@Query('token') token: string, @Body() updateData: any) {
    if (!token || !token.startsWith('mock_token_')) {
      throw new HttpException('需要登入', HttpStatus.UNAUTHORIZED);
    }
    
    const userId = token.replace('mock_token_', '');
    const user = mockUsers.get(userId);
    
    if (!user) {
      throw new HttpException('使用者不存在', HttpStatus.NOT_FOUND);
    }
    
    Object.assign(user, updateData);
    mockUsers.set(userId, user);
    
    return user;
  }
}

// 活動控制器
@Controller('events')
class EventsController {
  @Get()
  getEvents(@Query() query: any) {
    const events = Array.from(mockEvents.values()).filter(event => event.status === 'approved');
    
    // 簡單分頁
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return {
      events: events.slice(startIndex, endIndex),
      total: events.length,
      page,
      limit,
    };
  }

  @Get('categories')
  getCategories() {
    return [
      { id: 'digital', name: '數位生活', count: 24 },
      { id: 'health', name: '健康樂活', count: 18 },
      { id: 'hobby', name: '興趣探索', count: 32 },
      { id: 'spiritual', name: '心靈成長', count: 15 },
    ];
  }

  @Get('recommendations')
  getRecommendations(@Query('token') token: string) {
    // 簡單推薦：回傳前3個活動
    const events = Array.from(mockEvents.values()).slice(0, 3);
    return events;
  }

  @Get(':id')
  getEvent(@Param('id') id: string) {
    const event = mockEvents.get(id);
    if (!event) {
      throw new HttpException('活動不存在', HttpStatus.NOT_FOUND);
    }
    return event;
  }

  @Post()
  createEvent(@Query('token') token: string, @Body() eventData: any) {
    if (!token || !token.startsWith('mock_token_')) {
      throw new HttpException('需要登入', HttpStatus.UNAUTHORIZED);
    }
    
    const eventId = `event_${Date.now()}`;
    const event = {
      id: eventId,
      ...eventData,
      organizerId: token.replace('mock_token_', ''),
      status: 'pending_approval',
      currentParticipants: 0,
      createdAt: new Date(),
    };
    
    mockEvents.set(eventId, event);
    return event;
  }

  @Post(':id/register')
  registerEvent(@Param('id') id: string, @Query('token') token: string) {
    if (!token || !token.startsWith('mock_token_')) {
      throw new HttpException('需要登入', HttpStatus.UNAUTHORIZED);
    }
    
    const event = mockEvents.get(id);
    if (!event) {
      throw new HttpException('活動不存在', HttpStatus.NOT_FOUND);
    }
    
    const userId = token.replace('mock_token_', '');
    const registrationId = `reg_${Date.now()}`;
    
    const registration = {
      id: registrationId,
      userId,
      eventId: id,
      paymentStatus: event.price > 0 ? 'pending' : 'paid',
      attendedStatus: 'pending',
      registeredAt: new Date(),
    };
    
    mockRegistrations.set(registrationId, registration);
    
    // 更新參與人數
    event.currentParticipants = (event.currentParticipants || 0) + 1;
    mockEvents.set(id, event);
    
    return {
      success: true,
      message: '報名成功',
      registration,
    };
  }
}

@Module({
  controllers: [HealthController, AuthController, UsersController, EventsController],
})
class MockAppModule {}

async function bootstrap() {
  // 初始化模擬數據
  initMockData();
  
  const app = await NestFactory.create(MockAppModule);
  
  // 啟用CORS
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  });
  
  // 全域驗證管道
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: false, // 允許額外屬性，因為是模擬
  }));
  
  // API文檔設定
  const config = new DocumentBuilder()
    .setTitle('樂活學伴 API (模擬版)')
    .setDescription('樂活學伴整合平台API文檔 - 功能完整的模擬版本')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', '認證相關')
    .addTag('users', '使用者管理')
    .addTag('events', '活動管理')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);
  
  // 設定前綴
  app.setGlobalPrefix('api');
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log('🚀 樂活學伴模擬後端服務已啟動');
  console.log(`🌐 服務地址: http://localhost:${port}`);
  console.log(`📚 API文檔: http://localhost:${port}/api-docs`);
  console.log(`💚 健康檢查: http://localhost:${port}/`);
  console.log('');
  console.log('📋 模擬功能:');
  console.log('✅ 手機OTP登入 (固定驗證碼: 1234)');
  console.log('✅ 使用者資料管理');
  console.log('✅ 活動列表和詳情');
  console.log('✅ 活動報名功能');
  console.log('✅ 分類和推薦系統');
  console.log('');
  console.log('🧪 測試步驟:');
  console.log('1. 前端: http://localhost:3000');
  console.log('2. 點擊登入按鈕');
  console.log('3. 輸入任意台灣手機號碼');
  console.log('4. 使用驗證碼: 1234');
  console.log('5. 瀏覽活動並測試報名功能');
}

bootstrap().catch(err => {
  console.error('❌ 服務啟動失敗:', err);
});
