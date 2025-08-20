import { Entity, PrimaryColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { User } from '../users/user.entity';
import { Group } from './group.entity';

export enum GroupRole {
  MEMBER = 'member',
  ADMIN = 'admin',
}

@Entity('group_memberships')
export class GroupMembership {
  @PrimaryColumn('uuid')
  userId: string;

  @PrimaryColumn('uuid')
  groupId: string;

  @Column({
    type: 'enum',
    enum: GroupRole,
    default: GroupRole.MEMBER,
  })
  role: GroupRole;

  @CreateDateColumn()
  joinedAt: Date;

  // 關聯
  @ManyToOne(() => User)
  user: User;

  @ManyToOne(() => Group, group => group.memberships)
  group: Group;
}
