import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCourtDto, UpdateCourtDto } from './dto/court.dto';

@Injectable()
export class CourtsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crear nueva pista
   */
  async create(createCourtDto: CreateCourtDto) {
    return this.prisma.court.create({
      data: createCourtDto,
    });
  }

  /**
   * Listar todas las pistas (solo activas si no es admin)
   */
  async findAll(includeInactive: boolean = false) {
    return this.prisma.court.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  /**
   * Obtener pista por ID
   */
  async findOne(id: string) {
    const court = await this.prisma.court.findUnique({
      where: { id },
    });

    if (!court) {
      throw new NotFoundException('Pista no encontrada');
    }

    return court;
  }

  /**
   * Actualizar pista
   */
  async update(id: string, updateCourtDto: UpdateCourtDto) {
    await this.findOne(id); // Verificar que existe

    return this.prisma.court.update({
      where: { id },
      data: updateCourtDto,
    });
  }

  /**
   * Eliminar pista
   */
  async remove(id: string) {
    await this.findOne(id); // Verificar que existe

    return this.prisma.court.delete({
      where: { id },
    });
  }

  /**
   * Consultar disponibilidad de una pista
   */
  async checkAvailability(courtId: string, startTime: Date, endTime: Date) {
    await this.findOne(courtId);

    // Verificar si hay reservas en ese horario
    const existingReservation = await this.prisma.reservation.findFirst({
      where: {
        courtId,
        OR: [
          {
            AND: [
              { startTime: { lte: startTime } },
              { endTime: { gt: startTime } },
            ],
          },
          {
            AND: [
              { startTime: { lt: endTime } },
              { endTime: { gte: endTime } },
            ],
          },
        ],
      },
    });

    return {
      isAvailable: !existingReservation,
      conflictingReservation: existingReservation || null,
    };
  }
}
