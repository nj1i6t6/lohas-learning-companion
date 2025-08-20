import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { UserKyc } from './user-kyc.entity';
import { EmergencyContact } from './emergency-contact.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserKyc, EmergencyContact])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
