import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, ManyToMany, JoinTable } from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from './category.entity';
import { Tag } from './tag.entity';
import { Registration } from './registration.entity';

export enum EventType {
  ONLINE_COURSE = 'online_course',
  OFFLINE_ACTIVITY = 'offline_activity',
}

export enum EventStatus {
  DRAFT = 'draft',
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 255 })
  title: string;

  @Column('text', { nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: EventType,
  })
  type: EventType;

  @Column('uuid', { nullable: true })
  categoryId: string;

  @Column('uuid')
  organizerId: string;

  @Column('timestamptz')
  startTime: Date;

  @Column('timestamptz')
  endTime: Date;

  @Column('text', { nullable: true })
  locationAddress: string;

  @Column('decimal', { precision: 9, scale: 6, nullable: true })
  locationLat: number;

  @Column('decimal', { precision: 9, scale: 6, nullable: true })
  locationLng: number;

  @Column('text', { nullable: true })
  onlineUrl: string;

  @Column('decimal', { precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ nullable: true })
  maxParticipants: number;

  @Column({
    type: 'enum',
    enum: EventStatus,
    default: EventStatus.DRAFT,
  })
  status: EventStatus;

  @Column('text', { nullable: true })
  coverImageUrl: string;

  @Column('text', { nullable: true })
  recurringRule: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // 關聯
  @ManyToOne(() => User, user => user.organizedEvents)
  organizer: User;

  @ManyToOne(() => Category, category => category.events)
  category: Category;

  @ManyToMany(() => Tag, tag => tag.events)
  @JoinTable({ name: 'event_tags' })
  tags: Tag[];

  @OneToMany(() => Registration, registration => registration.event)
  registrations: Registration[];
}
