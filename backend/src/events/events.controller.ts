import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { EventsService } from './events.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateEventDto, UpdateEventDto, EventQueryDto, RegisterEventDto } from './dto';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: '獲取活動列表' })
  @ApiResponse({ status: 200, description: '成功獲取活動列表' })
  async findAll(@Query() query: EventQueryDto) {
    return this.eventsService.findAll(query);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '建立新活動' })
  @ApiResponse({ status: 201, description: '活動建立成功' })
  async create(
    @Request() req,
    @Body() createEventDto: CreateEventDto,
  ) {
    return this.eventsService.create(req.user.id, createEventDto);
  }

  @Get('recommendations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '獲取推薦活動' })
  @ApiResponse({ status: 200, description: '成功獲取推薦活動' })
  async getRecommendations(@Request() req) {
    return this.eventsService.getRecommendations(req.user.id);
  }

  @Get('categories')
  @ApiOperation({ summary: '獲取活動分類列表' })
  @ApiResponse({ status: 200, description: '成功獲取分類列表' })
  async getCategories() {
    return this.eventsService.getCategories();
  }

  @Get('tags')
  @ApiOperation({ summary: '獲取標籤列表' })
  @ApiResponse({ status: 200, description: '成功獲取標籤列表' })
  async getTags() {
    return this.eventsService.getTags();
  }

  @Get(':id')
  @ApiOperation({ summary: '獲取單一活動詳情' })
  @ApiResponse({ status: 200, description: '成功獲取活動詳情' })
  async findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新活動' })
  @ApiResponse({ status: 200, description: '活動更新成功' })
  async update(
    @Request() req,
    @Param('id') id: string,
    @Body() updateEventDto: UpdateEventDto,
  ) {
    return this.eventsService.update(id, req.user.id, updateEventDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除活動' })
  @ApiResponse({ status: 200, description: '活動刪除成功' })
  async delete(
    @Request() req,
    @Param('id') id: string,
  ) {
    return this.eventsService.delete(id, req.user.id);
  }

  @Post(':id/register')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '報名活動' })
  @ApiResponse({ status: 201, description: '報名成功' })
  async register(
    @Request() req,
    @Param('id') id: string,
    @Body() registerDto: RegisterEventDto,
  ) {
    return this.eventsService.register(id, req.user.id, registerDto);
  }

  @Get(':id/registrations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '獲取活動報名名單' })
  @ApiResponse({ status: 200, description: '成功獲取報名名單' })
  async getRegistrations(
    @Request() req,
    @Param('id') id: string,
  ) {
    return this.eventsService.getEventRegistrations(id, req.user.id);
  }
}
