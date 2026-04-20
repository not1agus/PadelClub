import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MatchesService } from './matches.service';
import { CreateMatchDto, UpdateMatchScoreDto } from './dto/match.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role, MatchStatus } from '@prisma/client';

@Controller('matches')
@UseGuards(JwtAuthGuard)
export class MatchesController {
  constructor(private matchesService: MatchesService) {}

  @Post()
  async create(@CurrentUser() user: any, @Body() createMatchDto: CreateMatchDto) {
    return this.matchesService.create(user.id, createMatchDto);
  }

  @Get()
  async findAll(
    @Query('status') status: MatchStatus,
    @Query('categoryId') categoryId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.matchesService.findAll(status, categoryId, parseInt(page), parseInt(limit));
  }

  @Get('pending')
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @UseGuards(RolesGuard)
  async findPending() {
    return this.matchesService.findAll(MatchStatus.PENDING);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.matchesService.findOne(id);
  }

  @Patch(':id/approve')
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @UseGuards(RolesGuard)
  async approve(@Param('id') id: string, @CurrentUser() user: any) {
    return this.matchesService.approve(id, user.id);
  }

  @Patch(':id/reject')
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @UseGuards(RolesGuard)
  async reject(@Param('id') id: string, @Body('reason') reason: string) {
    return this.matchesService.reject(id, reason);
  }

  @Patch(':id/score')
  async updateScore(@Param('id') id: string, @Body() updateMatchScoreDto: UpdateMatchScoreDto) {
    return this.matchesService.updateScore(id, updateMatchScoreDto);
  }
}
