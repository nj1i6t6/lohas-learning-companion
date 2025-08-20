import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

// 簡化的模組，不依賴資料庫
import { Module, Controller, Get } from '@nestjs/common';

@Controller()
class HealthController {
  @Get()
  getHealth() {
    return {
      status: 'OK',
      message: '樂活學伴後端服務運行正常',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    };
  }

  @Get('api')
  getApiInfo() {
    return {
      name: '樂活學伴 API',
      version: '1.0.0',
      description: '專為熟齡族群設計的學習與社交平台API',
      endpoints: {
        health: 'GET /',
        docs: 'GET /api-docs',
        auth: {
          'request-otp': 'POST /api/auth/request-otp',
          'login': 'POST /api/auth/login'
        },
        users: {
          'profile': 'GET /api/users/me',
          'update': 'PUT /api/users/me'
        },
        events: {
          'list': 'GET /api/events',
          'create': 'POST /api/events',
          'detail': 'GET /api/events/:id'
        }
      }
    };
  }
}

@Module({
  controllers: [HealthController],
})
class SimpleAppModule {}

async function bootstrap() {
  const app = await NestFactory.create(SimpleAppModule);
  
  // 啟用CORS
  app.enableCors({
    origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
    credentials: true,
  });
  
  // 全域驗證管道
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));
  
  // API文檔設定
  const config = new DocumentBuilder()
    .setTitle('樂活學伴 API')
    .setDescription('樂活學伴整合平台API文檔 - 簡化版本')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);
  
  // 設定前綴
  app.setGlobalPrefix('api');
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log('🚀 樂活學伴後端服務已啟動');
  console.log(`🌐 服務地址: http://localhost:${port}`);
  console.log(`📚 API文檔: http://localhost:${port}/api-docs`);
  console.log(`💚 健康檢查: http://localhost:${port}/`);
  console.log('');
  console.log('📋 功能狀態:');
  console.log('✅ 基礎API服務');
  console.log('✅ CORS跨域支援');
  console.log('✅ API文檔生成');
  console.log('⏳ 資料庫連接 (開發中)');
  console.log('⏳ 使用者認證 (開發中)');
  console.log('⏳ 活動管理 (開發中)');
}

bootstrap().catch(err => {
  console.error('❌ 服務啟動失敗:', err);
});
