import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as cors from 'cors';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // 啟用CORS
  app.use(cors({
    origin: 'http://localhost:3000', // 前端URL
    credentials: true,
  }));
  
  // 全域驗證管道
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }));
  
  // API文檔設定
  const config = new DocumentBuilder()
    .setTitle('樂活學伴 API')
    .setDescription('樂活學伴整合平台API文檔')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);
  
  // 設定前綴
  app.setGlobalPrefix('api');
  
  await app.listen(3001);
  console.log('🚀 樂活學伴後端服務已啟動在 http://localhost:3001');
  console.log('📚 API文檔可在 http://localhost:3001/api-docs 查看');
}
bootstrap();
