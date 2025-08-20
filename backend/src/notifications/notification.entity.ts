import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

export enum NotificationType {
  EVENT_REMINDER = 'event_reminder',
  NEW_REVIEW = 'new_review',
  NEW_FOLLOWER_EVENT = 'new_follower_event',
  PAYMENT_SUCCESS = 'payment_success',
  KYC_APPROVED = 'kyc_approved',
  KYC_REJECTED = 'kyc_rejected',
  EVENT_APPROVED = 'event_approved',
  EVENT_CANCELLED = 'event_cancelled',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  userId: string;

  @Column({
    type: 'enum',
    enum: NotificationType,
  })
  type: NotificationType;

  @Column('text')
  content: string;

  @Column('text', { nullable: true })
  linkUrl: string;

  @Column({ default: false })
  isRead: boolean;

  @CreateDateColumn()
  createdAt: Date;

  // 關聯
  @ManyToOne(() => User, user => user.notifications)
  user: User;
}
