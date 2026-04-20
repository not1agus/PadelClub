import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@Controller('reservations')
@UseGuards(JwtAuthGuard)
export class ReservationsController {
  constructor(private reservationsService: ReservationsService) {}

  /**
   * POST /api/reservations
   * Crear nueva reserva
   */
  @Post()
  async create(@CurrentUser() user: any, @Body() createReservationDto: CreateReservationDto) {
    return this.reservationsService.create(user.id, createReservationDto);
  }

  /**
   * GET /api/reservations
   * Listar reservas del usuario actual
   */
  @Get()
  async findUserReservations(
    @CurrentUser() user: any,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20',
  ) {
    return this.reservationsService.findUserReservations(user.id, parseInt(page), parseInt(limit));
  }

  /**
   * GET /api/reservations/all
   * Listar todas las reservas - Solo ADMIN
   */
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @UseGuards(RolesGuard)
  @Get('all')
  async findAll(@Query('page') page: string = '1', @Query('limit') limit: string = '50') {
    return this.reservationsService.findAll(parseInt(page), parseInt(limit));
  }

  /**
   * GET /api/reservations/availability
   * Obtener reservas de una fecha para calcular disponibilidad
   */
  @Get('availability')
  async findAvailabilityByDate(@Query('date') date: string) {
    return this.reservationsService.findAvailabilityByDate(date);
  }

  /**
   * GET /api/reservations/:id
   * Obtener reserva por ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.reservationsService.findOne(id);
  }

  /**
   * DELETE /api/reservations/:id
   * Cancelar reserva (solo si faltan más de 2 horas)
   */
  @Delete(':id')
  async cancel(@Param('id') id: string, @CurrentUser() user: any) {
    return this.reservationsService.cancel(id, user.id);
  }

  /**
   * DELETE /api/reservations/:id/admin
   * Eliminar reserva sin restricciones - Solo ADMIN
   */
  @Roles(Role.ADMIN, Role.RESPONSABLE)
  @UseGuards(RolesGuard)
  @Delete(':id/admin')
  async adminDelete(@Param('id') id: string) {
    return this.reservationsService.adminDelete(id);
  }
}
