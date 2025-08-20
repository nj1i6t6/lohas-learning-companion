import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Group } from './group.entity';
import { GroupMembership } from './group-membership.entity';
import { GroupPost } from './group-post.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Group, GroupMembership, GroupPost])],
  controllers: [],
  providers: [],
  exports: [],
})
export class GroupsModule {}
