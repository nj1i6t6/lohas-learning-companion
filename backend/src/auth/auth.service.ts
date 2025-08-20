import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto, VerifyOtpDto } from './dto';
import { User } from '../users/user.entity';

// 模擬OTP儲存 (實際應用中應使用Redis)
const otpStorage = new Map<string, { code: string; expires: Date }>();

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async requestOtp(phoneNumber: string): Promise<{ message: string }> {
    // 生成4位數OTP
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5分鐘後過期

    // 儲存OTP (實際應用中應使用Redis)
    otpStorage.set(phoneNumber, { code: otpCode, expires });

    // TODO: 整合簡訊服務發送OTP
    console.log(`📱 發送OTP到 ${phoneNumber}: ${otpCode}`);

    return { message: 'OTP已發送到您的手機' };
  }

  async verifyOtpAndLogin(verifyOtpDto: VerifyOtpDto): Promise<{ accessToken: string; user: User }> {
    const { phoneNumber, otpCode } = verifyOtpDto;

    // 驗證OTP
    const storedOtp = otpStorage.get(phoneNumber);
    if (!storedOtp || storedOtp.code !== otpCode || storedOtp.expires < new Date()) {
      throw new UnauthorizedException('無效的驗證碼或驗證碼已過期');
    }

    // 清除已使用的OTP
    otpStorage.delete(phoneNumber);

    // 查找或創建使用者
    let user = await this.usersService.findByPhoneNumber(phoneNumber);
    
    if (!user) {
      // 新使用者，自動註冊
      user = await this.usersService.create({
        phoneNumber,
        nickname: `使用者${phoneNumber.slice(-4)}`,
      });
    }

    // 生成JWT
    const payload = { sub: user.id, phoneNumber: user.phoneNumber };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user,
    };
  }

  async register(registerDto: RegisterDto): Promise<{ accessToken: string; user: User }> {
    // 先驗證OTP
    await this.verifyOtp(registerDto.phoneNumber, registerDto.otpCode);

    // 創建新使用者
    const user = await this.usersService.create(registerDto);

    // 生成JWT
    const payload = { sub: user.id, phoneNumber: user.phoneNumber };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user,
    };
  }

  async login(loginDto: LoginDto): Promise<{ accessToken: string; user: User }> {
    const user = await this.usersService.findByPhoneNumber(loginDto.phoneNumber);
    
    if (!user) {
      throw new UnauthorizedException('使用者不存在');
    }

    // 如果有密碼，驗證密碼
    if (loginDto.password) {
      const isPasswordValid = await this.usersService.validatePassword(user, loginDto.password);
      if (!isPasswordValid) {
        throw new UnauthorizedException('密碼錯誤');
      }
    } else if (loginDto.otpCode) {
      // 驗證OTP
      await this.verifyOtp(loginDto.phoneNumber, loginDto.otpCode);
    } else {
      throw new BadRequestException('請提供密碼或OTP驗證碼');
    }

    // 生成JWT
    const payload = { sub: user.id, phoneNumber: user.phoneNumber };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user,
    };
  }

  private async verifyOtp(phoneNumber: string, otpCode: string): Promise<void> {
    const storedOtp = otpStorage.get(phoneNumber);
    if (!storedOtp || storedOtp.code !== otpCode || storedOtp.expires < new Date()) {
      throw new UnauthorizedException('無效的驗證碼或驗證碼已過期');
    }
    otpStorage.delete(phoneNumber);
  }

  async validateUser(payload: any): Promise<User> {
    return this.usersService.findOne(payload.sub);
  }
}
