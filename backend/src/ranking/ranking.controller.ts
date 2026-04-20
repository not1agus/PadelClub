import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { RankingService } from './ranking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('ranking')
@UseGuards(JwtAuthGuard)
export class RankingController {
  constructor(private rankingService: RankingService) {}

  @Get('category/:categoryId')
  async getRankingByCategory(
    @Param('categoryId') categoryId: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '50',
  ) {
    return this.rankingService.getRankingByCategory(categoryId, parseInt(page), parseInt(limit));
  }

  @Get('category/:categoryId/pairs')
  async getPairsRanking(@Param('categoryId') categoryId: string) {
    return this.rankingService.getPairsRanking(categoryId);
  }

  @Get('user/:userId')
  async getUserRanking(@Param('userId') userId: string) {
    return this.rankingService.getUserRanking(userId);
  }

  @Get('me')
  async getMyRanking(@CurrentUser() user: any) {
    return this.rankingService.getUserRanking(user.id);
  }
}
