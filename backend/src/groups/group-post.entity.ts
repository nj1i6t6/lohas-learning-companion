import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Group } from './group.entity';

@Entity('group_posts')
export class GroupPost {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  groupId: string;

  @Column('uuid')
  userId: string;

  @Column('text')
  content: string;

  @CreateDateColumn()
  createdAt: Date;

  // 關聯
  @ManyToOne(() => Group, group => group.posts)
  group: Group;

  @ManyToOne(() => User)
  user: User;
}
