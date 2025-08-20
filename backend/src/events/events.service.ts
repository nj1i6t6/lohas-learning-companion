import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between, In } from 'typeorm';
import { Event, EventStatus, EventType } from './event.entity';
import { Category } from './category.entity';
import { Tag } from './tag.entity';
import { Registration, PaymentStatus } from './registration.entity';
import { CreateEventDto, UpdateEventDto, EventQueryDto, RegisterEventDto } from './dto/index';

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    @InjectRepository(Tag)
    private tagsRepository: Repository<Tag>,
    @InjectRepository(Registration)
    private registrationsRepository: Repository<Registration>,
  ) {}

  async create(organizerId: string, createEventDto: CreateEventDto): Promise<Event> {
    const event = this.eventsRepository.create({
      ...createEventDto,
      organizerId,
    });

    // 處理標籤
    if (createEventDto.tagIds && createEventDto.tagIds.length > 0) {
      const tags = await this.tagsRepository.findBy({ id: In(createEventDto.tagIds) });
      event.tags = tags;
    }

    return this.eventsRepository.save(event);
  }

  async findAll(query: EventQueryDto): Promise<{ events: Event[]; total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      categoryId,
      type,
      status = EventStatus.APPROVED,
      startDate,
      endDate,
      organizerId,
    } = query;

    const queryBuilder = this.eventsRepository.createQueryBuilder('event')
      .leftJoinAndSelect('event.organizer', 'organizer')
      .leftJoinAndSelect('event.category', 'category')
      .leftJoinAndSelect('event.tags', 'tags')
      .leftJoinAndSelect('event.registrations', 'registrations');

    // 基本篩選
    queryBuilder.where('event.status = :status', { status });

    if (search) {
      queryBuilder.andWhere('(event.title ILIKE :search OR event.description ILIKE :search)', {
        search: `%${search}%`,
      });
    }

    if (categoryId) {
      queryBuilder.andWhere('event.categoryId = :categoryId', { categoryId });
    }

    if (type) {
      queryBuilder.andWhere('event.type = :type', { type });
    }

    if (organizerId) {
      queryBuilder.andWhere('event.organizerId = :organizerId', { organizerId });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('event.startTime BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      });
    }

    // 排序
    queryBuilder.orderBy('event.createdAt', 'DESC');

    // 分頁
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    const [events, total] = await queryBuilder.getManyAndCount();

    return { events, total };
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ['organizer', 'category', 'tags', 'registrations', 'registrations.user'],
    });

    if (!event) {
      throw new NotFoundException('活動不存在');
    }

    return event;
  }

  async update(id: string, userId: string, updateEventDto: UpdateEventDto): Promise<Event> {
    const event = await this.findOne(id);

    // 檢查權限
    if (event.organizerId !== userId) {
      throw new ForbiddenException('您沒有權限修改此活動');
    }

    // 處理標籤更新
    if (updateEventDto.tagIds) {
      const tags = await this.tagsRepository.findBy({ id: In(updateEventDto.tagIds) });
      event.tags = tags;
    }

    Object.assign(event, updateEventDto);
    return this.eventsRepository.save(event);
  }

  async delete(id: string, userId: string): Promise<void> {
    const event = await this.findOne(id);

    // 檢查權限
    if (event.organizerId !== userId) {
      throw new ForbiddenException('您沒有權限刪除此活動');
    }

    // 檢查是否有報名者
    const registrationCount = await this.registrationsRepository.count({
      where: { eventId: id, paymentStatus: PaymentStatus.PAID },
    });

    if (registrationCount > 0) {
      throw new BadRequestException('已有報名者的活動無法刪除，請改為取消活動');
    }

    await this.eventsRepository.remove(event);
  }

  async register(eventId: string, userId: string, registerDto: RegisterEventDto): Promise<Registration> {
    const event = await this.findOne(eventId);

    // 檢查活動狀態
    if (event.status !== EventStatus.APPROVED) {
      throw new BadRequestException('此活動尚未開放報名');
    }

    // 檢查是否已報名
    const existingRegistration = await this.registrationsRepository.findOne({
      where: { eventId, userId },
    });

    if (existingRegistration) {
      throw new BadRequestException('您已報名此活動');
    }

    // 檢查名額
    if (event.maxParticipants) {
      const currentRegistrations = await this.registrationsRepository.count({
        where: { eventId, paymentStatus: PaymentStatus.PAID },
      });

      if (currentRegistrations >= event.maxParticipants) {
        // 加入候補名單
        const registration = this.registrationsRepository.create({
          eventId,
          userId,
          paymentStatus: PaymentStatus.WAITLISTED,
        });
        return this.registrationsRepository.save(registration);
      }
    }

    // 創建報名紀錄
    const registration = this.registrationsRepository.create({
      eventId,
      userId,
      paymentStatus: event.price > 0 ? PaymentStatus.PENDING : PaymentStatus.PAID,
    });

    return this.registrationsRepository.save(registration);
  }

  async getUserRegistrations(userId: string): Promise<Registration[]> {
    return this.registrationsRepository.find({
      where: { userId },
      relations: ['event', 'event.organizer'],
      order: { registeredAt: 'DESC' },
    });
  }

  async getEventRegistrations(eventId: string, organizerId: string): Promise<Registration[]> {
    const event = await this.findOne(eventId);

    // 檢查權限
    if (event.organizerId !== organizerId) {
      throw new ForbiddenException('您沒有權限查看此活動的報名名單');
    }

    return this.registrationsRepository.find({
      where: { eventId },
      relations: ['user'],
      order: { registeredAt: 'ASC' },
    });
  }

  // 分類管理
  async createCategory(name: string): Promise<Category> {
    const category = this.categoriesRepository.create({ name });
    return this.categoriesRepository.save(category);
  }

  async getCategories(): Promise<Category[]> {
    return this.categoriesRepository.find();
  }

  // 標籤管理
  async createTag(name: string): Promise<Tag> {
    const tag = this.tagsRepository.create({ name });
    return this.tagsRepository.save(tag);
  }

  async getTags(): Promise<Tag[]> {
    return this.tagsRepository.find();
  }

  // 模擬推薦系統
  async getRecommendations(userId: string): Promise<Event[]> {
    // 簡單推薦：最新的已核准活動
    const { events } = await this.findAll({
      status: EventStatus.APPROVED,
      page: 1,
      limit: 6,
    });

    return events;
  }
}
