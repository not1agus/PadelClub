import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBlockedScheduleDto } from './dto/blocked-schedule.dto';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  /**
   * Dashboard estadísticas
   */
  async getDashboardStats() {
    const [
      totalUsers,
      totalCourts,
      totalReservations,
      totalMatches,
      pendingMatches,
      todayReservations,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.court.count({ where: { isActive: true } }),
      this.prisma.reservation.count(),
      this.prisma.match.count(),
      this.prisma.match.count({ where: { status: 'PENDING' } }),
      this.prisma.reservation.count({
        where: {
          startTime: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lt: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
    ]);

    return {
      totalUsers,
      totalCourts,
      totalReservations,
      totalMatches,
      pendingMatches,
      todayReservations,
    };
  }

  /**
   * Crear horario bloqueado
   */
  async createBlockedSchedule(adminId: string, createBlockedScheduleDto: CreateBlockedScheduleDto) {
    return this.prisma.blockedSchedule.create({
      data: {
        ...createBlockedScheduleDto,
        startTime: new Date(createBlockedScheduleDto.startTime),
        endTime: new Date(createBlockedScheduleDto.endTime),
        createdBy: adminId,
      },
      include: {
        court: true,
      },
    });
  }

  /**
   * Listar horarios bloqueados
   */
  async getBlockedSchedules() {
    return this.prisma.blockedSchedule.findMany({
      include: {
        court: true,
      },
      orderBy: {
        startTime: 'desc',
      },
    });
  }

  /**
   * Eliminar horario bloqueado
   */
  async removeBlockedSchedule(id: string) {
    return this.prisma.blockedSchedule.delete({
      where: { id },
    });
  }
}
