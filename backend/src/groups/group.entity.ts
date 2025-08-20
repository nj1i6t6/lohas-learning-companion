import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { User } from '../users/user.entity';
import { GroupMembership } from './group-membership.entity';
import { GroupPost } from './group-post.entity';

export enum GroupStatus {
  PUBLIC = 'public',
  PRIVATE = 'private',
}

@Entity('groups')
export class Group {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column('text', { nullable: true })
  description: string;

  @Column('text', { nullable: true })
  coverImageUrl: string;

  @Column('uuid')
  creatorId: string;

  @Column({
    type: 'enum',
    enum: GroupStatus,
    default: GroupStatus.PUBLIC,
  })
  status: GroupStatus;

  @CreateDateColumn()
  createdAt: Date;

  // 關聯
  @ManyToOne(() => User)
  creator: User;

  @OneToMany(() => GroupMembership, membership => membership.group)
  memberships: GroupMembership[];

  @OneToMany(() => GroupPost, post => post.group)
  posts: GroupPost[];
}
