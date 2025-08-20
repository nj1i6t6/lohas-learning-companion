import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { UserKyc } from './user-kyc.entity';
import { EmergencyContact } from './emergency-contact.entity';
import { Event } from '../events/event.entity';
import { Registration } from '../events/registration.entity';
import { Review } from '../reviews/review.entity';
import { Notification } from '../notifications/notification.entity';

export enum UserRole {
  MEMBER = 'member',
  GROUP_LEADER = 'group_leader',
  BRAND_AMBASSADOR = 'brand_ambassador',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  PENDING_KYC = 'pending_kyc',
  KYC_REJECTED = 'kyc_rejected',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  phoneNumber: string;

  @Column({ length: 50, nullable: true })
  nickname: string;

  @Column({ length: 50, nullable: true })
  fullName: string;

  @Column({ nullable: true })
  profilePictureUrl: string;

  @Column('text', { array: true, default: [] })
  interests: string[];

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.MEMBER,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE,
  })
  status: UserStatus;

  @Column({ default: 100 })
  reputationScore: number;

  @Column({ nullable: true })
  passwordHash: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 關聯
  @OneToMany(() => UserKyc, kyc => kyc.user)
  kyc: UserKyc;

  @OneToMany(() => EmergencyContact, contact => contact.user)
  emergencyContacts: EmergencyContact[];

  @OneToMany(() => Event, event => event.organizer)
  organizedEvents: Event[];

  @OneToMany(() => Registration, registration => registration.user)
  registrations: Registration[];

  @OneToMany(() => Review, review => review.reviewer)
  givenReviews: Review[];

  @OneToMany(() => Notification, notification => notification.user)
  notifications: Notification[];
}
