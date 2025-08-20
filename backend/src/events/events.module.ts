import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { Event } from './event.entity';
import { Category } from './category.entity';
import { Tag } from './tag.entity';
import { Registration } from './registration.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Event, Category, Tag, Registration])],
  controllers: [EventsController],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
