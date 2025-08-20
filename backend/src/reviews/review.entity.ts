import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';

export enum ReviewTargetType {
  USER = 'user',
  EVENT = 'event',
}

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  reviewerId: string;

  @Column('uuid')
  targetId: string;

  @Column({
    type: 'enum',
    enum: ReviewTargetType,
  })
  targetType: ReviewTargetType;

  @Column('int')
  rating: number;

  @Column('text', { nullable: true })
  comment: string;

  @CreateDateColumn()
  createdAt: Date;

  // 關聯
  @ManyToOne(() => User, user => user.givenReviews)
  reviewer: User;
}
