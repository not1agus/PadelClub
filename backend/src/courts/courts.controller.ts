import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CourtsService } from './courts.service';
import { CreateCourtDto, UpdateCourtDto } from './dto/court.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('courts')
@UseGuards(JwtAuthGuard)
export class CourtsController {
  constructor(private courtsService: CourtsService) {}

  /**
   * GET /api/courts
   * Listar pistas
   */
  @Get()
  async findAll(@Query('includeInactive') includeInactive: string) {
    return this.courtsService.findAll(includeInactive === 'true');
  }

  /**
   * GET /api/courts/:id
   * Obtener pista por ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.courtsService.findOne(id);
  }

  /**
   * GET /api/courts/:id/availability
   * Consultar disponibilidad
   */
  @Get(':id/availability')
  async checkAvailability(
    @Param('id') id: string,
    @Query('startTime') startTime: string,
    @Query('endTime') endTime: string,
  ) {
    return this.courtsService.checkAvailability(
      id,
      new Date(startTime),
      new Date(endTime),
    );
  }

  /**
   * POST /api/courts
   * Crear pista - Solo ADMIN
   */
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @Post()
  async create(@Body() createCourtDto: CreateCourtDto) {
    return this.courtsService.create(createCourtDto);
  }

  /**
   * PATCH /api/courts/:id
   * Actualizar pista - Solo ADMIN
   */
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateCourtDto: UpdateCourtDto) {
    return this.courtsService.update(id, updateCourtDto);
  }

  /**
   * DELETE /api/courts/:id
   * Eliminar pista - Solo ADMIN
   */
  @Roles(Role.ADMIN)
  @UseGuards(RolesGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.courtsService.remove(id);
  }
}
