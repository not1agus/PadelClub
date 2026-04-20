import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { CreateBlockedScheduleDto } from './dto/blocked-schedule.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.RESPONSABLE)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  async getDashboard() {
    return this.adminService.getDashboardStats();
  }

  @Post('block-schedule')
  async createBlockedSchedule(
    @CurrentUser() user: any,
    @Body() createBlockedScheduleDto: CreateBlockedScheduleDto,
  ) {
    return this.adminService.createBlockedSchedule(user.id, createBlockedScheduleDto);
  }

  @Get('block-schedule')
  async getBlockedSchedules() {
    return this.adminService.getBlockedSchedules();
  }

  @Delete('block-schedule/:id')
  async removeBlockedSchedule(@Param('id') id: string) {
    return this.adminService.removeBlockedSchedule(id);
  }
}
