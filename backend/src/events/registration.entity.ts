import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Event } from './event.entity';

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  REFUNDED = 'refunded',
  WAITLISTED = 'waitlisted',
}

export enum AttendedStatus {
  PENDING = 'pending',
  CHECKED_IN = 'checked_in',
  ABSENT = 'absent',
}

@Entity('registrations')
export class Registration {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  userId: string;

  @Column('uuid')
  eventId: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  paymentStatus: PaymentStatus;

  @Column({
    type: 'enum',
    enum: AttendedStatus,
    default: AttendedStatus.PENDING,
  })
  attendedStatus: AttendedStatus;

  @CreateDateColumn()
  registeredAt: Date;

  // 關聯
  @ManyToOne(() => User, user => user.registrations)
  user: User;

  @ManyToOne(() => Event, event => event.registrations)
  event: Event;
}
