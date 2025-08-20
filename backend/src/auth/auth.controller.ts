import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, VerifyOtpDto } from './dto';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('request-otp')
  @ApiOperation({ summary: '發送手機驗證碼' })
  @ApiResponse({ status: 200, description: 'OTP已發送' })
  async requestOtp(@Body() body: { phoneNumber: string }) {
    return this.authService.requestOtp(body.phoneNumber);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: '驗證OTP並登入' })
  @ApiResponse({ status: 200, description: '登入成功' })
  async verifyOtpAndLogin(@Body() verifyOtpDto: VerifyOtpDto) {
    return this.authService.verifyOtpAndLogin(verifyOtpDto);
  }

  @Post('login')
  @ApiOperation({ summary: '使用密碼或OTP登入' })
  @ApiResponse({ status: 200, description: '登入成功' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register')
  @ApiOperation({ summary: '註冊新帳號' })
  @ApiResponse({ status: 201, description: '註冊成功' })
  async register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }
}
