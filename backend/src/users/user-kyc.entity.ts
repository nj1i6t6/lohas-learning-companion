import { Entity, PrimaryColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum KycStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

@Entity('user_kyc')
export class UserKyc {
  @PrimaryColumn('uuid')
  userId: string;

  @Column()
  documentFrontUrl: string;

  @Column()
  documentBackUrl: string;

  @CreateDateColumn()
  submittedAt: Date;

  @Column({
    type: 'enum',
    enum: KycStatus,
    default: KycStatus.PENDING,
  })
  reviewStatus: KycStatus;

  @Column({ nullable: true })
  reviewedBy: string;

  @Column({ nullable: true })
  reviewedAt: Date;

  @Column({ nullable: true })
  rejectionReason: string;

  @UpdateDateColumn()
  updatedAt: Date;

  // 關聯
  @ManyToOne(() => User, user => user.kyc)
  @JoinColumn({ name: 'userId' })
  user: User;
}
