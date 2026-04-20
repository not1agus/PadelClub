import { Controller, Get, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto, AssignCategoriesDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  /**
   * GET /api/users/profile
   * Obtener perfil del usuario actual
   */
  @Get('profile')
  async getProfile(@CurrentUser() user: any) {
    return this.usersService.getProfile(user.id);
  }

  /**
   * PATCH /api/users/profile
   * Actualizar perfil del usuario actual
   */
  @Patch('profile')
  async updateProfile(@CurrentUser() user: any, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.updateProfile(user.id, updateUserDto);
  }

  /**
   * GET /api/users/:id
   * Obtener usuario por ID
   */
  /**
   * GET /api/users/search
   * Buscar usuarios por nombre o email
   */
  @Get('search')
  async searchUsers(@Query('q') q: string) {
    return this.usersService.searchUsers(q);
  }

  /**
   * GET /api/users/:id
   * Obtener usuario por ID
   */
  @Get(':id')
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserById(id);
  }

  /**
   * GET /api/users
   * Listar usuarios (paginado) - Solo ADMIN
   */
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @Get()
  async getAllUsers(@Query('page') page: string = '1', @Query('limit') limit: string = '20') {
    return this.usersService.getAllUsers(parseInt(page), parseInt(limit));
  }

  /**
   * PATCH /api/users/:id/categories
   * Asignar categorías a usuario - Solo ADMIN
   */
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @Patch(':id/categories')
  async assignCategories(@Param('id') id: string, @Body() assignCategoriesDto: AssignCategoriesDto) {
    return this.usersService.assignCategories(id, assignCategoriesDto);
  }

  /**
   * PATCH /api/users/:id/block
   * Bloquear/desbloquear usuario - Solo ADMIN
   */
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @Patch(':id/block')
  async toggleBlockUser(@Param('id') id: string, @Body('isBlocked') isBlocked: boolean) {
    return this.usersService.toggleBlockUser(id, isBlocked);
  }
}
