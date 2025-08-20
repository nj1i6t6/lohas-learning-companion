import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateKycDto, UpdateUserDto, CreateEmergencyContactDto } from './dto';
import { User } from './user.entity';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '獲取當前使用者資訊' })
  @ApiResponse({ status: 200, description: '成功獲取使用者資訊' })
  async getProfile(@Request() req): Promise<User> {
    return this.usersService.findOne(req.user.id);
  }

  @Put('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '更新當前使用者資訊' })
  @ApiResponse({ status: 200, description: '成功更新使用者資訊' })
  async updateProfile(
    @Request() req,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<User> {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Get(':id')
  @ApiOperation({ summary: '獲取指定使用者公開資訊' })
  @ApiResponse({ status: 200, description: '成功獲取使用者資訊' })
  async getUser(@Param('id') id: string): Promise<User> {
    return this.usersService.findOne(id);
  }

  @Post('me/kyc')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '提交KYC申請' })
  @ApiResponse({ status: 201, description: 'KYC申請提交成功' })
  async submitKyc(
    @Request() req,
    @Body() createKycDto: CreateKycDto,
  ) {
    return this.usersService.submitKyc(req.user.id, createKycDto);
  }

  @Get('me/emergency-contacts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '獲取緊急聯絡人列表' })
  @ApiResponse({ status: 200, description: '成功獲取緊急聯絡人列表' })
  async getEmergencyContacts(@Request() req) {
    return this.usersService.getEmergencyContacts(req.user.id);
  }

  @Post('me/emergency-contacts')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '新增緊急聯絡人' })
  @ApiResponse({ status: 201, description: '成功新增緊急聯絡人' })
  async addEmergencyContact(
    @Request() req,
    @Body() createContactDto: CreateEmergencyContactDto,
  ) {
    return this.usersService.addEmergencyContact(req.user.id, createContactDto);
  }

  @Delete('me/emergency-contacts/:contactId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '刪除緊急聯絡人' })
  @ApiResponse({ status: 200, description: '成功刪除緊急聯絡人' })
  async removeEmergencyContact(
    @Request() req,
    @Param('contactId') contactId: string,
  ) {
    return this.usersService.removeEmergencyContact(req.user.id, contactId);
  }

  @Get('me/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: '獲取使用者統計資料' })
  @ApiResponse({ status: 200, description: '成功獲取統計資料' })
  async getUserStats(@Request() req) {
    return this.usersService.getUserStats(req.user.id);
  }
}
