import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, UserStatus } from './user.entity';
import { UserKyc, KycStatus } from './user-kyc.entity';
import { EmergencyContact } from './emergency-contact.entity';
import { CreateUserDto, UpdateUserDto, CreateKycDto, CreateEmergencyContactDto } from './dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(UserKyc)
    private userKycRepository: Repository<UserKyc>,
    @InjectRepository(EmergencyContact)
    private emergencyContactsRepository: Repository<EmergencyContact>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: { phoneNumber: createUserDto.phoneNumber },
    });

    if (existingUser) {
      throw new BadRequestException('手機號碼已被使用');
    }

    const user = this.usersRepository.create(createUserDto);
    
    if (createUserDto.password) {
      user.passwordHash = await bcrypt.hash(createUserDto.password, 12);
    }

    return this.usersRepository.save(user);
  }

  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['emergencyContacts', 'kyc'],
    });

    if (!user) {
      throw new NotFoundException('使用者不存在');
    }

    return user;
  }

  async findByPhoneNumber(phoneNumber: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { phoneNumber },
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    
    Object.assign(user, updateUserDto);
    
    if (updateUserDto.password) {
      user.passwordHash = await bcrypt.hash(updateUserDto.password, 12);
    }

    return this.usersRepository.save(user);
  }

  async submitKyc(userId: string, createKycDto: CreateKycDto): Promise<UserKyc> {
    const user = await this.findOne(userId);
    
    // 檢查是否已提交KYC
    const existingKyc = await this.userKycRepository.findOne({
      where: { userId },
    });

    if (existingKyc && existingKyc.reviewStatus === KycStatus.PENDING) {
      throw new BadRequestException('KYC申請正在審核中');
    }

    if (existingKyc && existingKyc.reviewStatus === KycStatus.APPROVED) {
      throw new BadRequestException('KYC已通過審核');
    }

    const kyc = this.userKycRepository.create({
      userId,
      ...createKycDto,
    });

    // 更新使用者狀態
    user.status = UserStatus.PENDING_KYC;
    await this.usersRepository.save(user);

    return this.userKycRepository.save(kyc);
  }

  async addEmergencyContact(userId: string, createContactDto: CreateEmergencyContactDto): Promise<EmergencyContact> {
    await this.findOne(userId); // 確認使用者存在

    const contact = this.emergencyContactsRepository.create({
      userId,
      ...createContactDto,
    });

    return this.emergencyContactsRepository.save(contact);
  }

  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return this.emergencyContactsRepository.find({
      where: { userId },
    });
  }

  async removeEmergencyContact(userId: string, contactId: string): Promise<void> {
    const contact = await this.emergencyContactsRepository.findOne({
      where: { id: contactId, userId },
    });

    if (!contact) {
      throw new NotFoundException('緊急聯絡人不存在');
    }

    await this.emergencyContactsRepository.remove(contact);
  }

  async getUserStats(userId: string) {
    const user = await this.findOne(userId);
    
    // 這裡可以加入更多統計資料
    return {
      user,
      stats: {
        totalEvents: 0, // 需要從events服務獲取
        totalRegistrations: 0, // 需要從registrations服務獲取
        reputationScore: user.reputationScore,
      }
    };
  }

  async validatePassword(user: User, password: string): Promise<boolean> {
    if (!user.passwordHash) {
      return false;
    }
    return bcrypt.compare(password, user.passwordHash);
  }
}
