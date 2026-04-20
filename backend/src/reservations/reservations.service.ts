import { 
  Injectable, 
  BadRequestException, 
  ConflictException, 
  NotFoundException,
  ForbiddenException
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Injectable()
export class ReservationsService {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService,
  ) {}

  /**
   * Crear reserva con validaciones estrictas
   */
  async create(userId: string, createReservationDto: CreateReservationDto) {
    const { courtId, startTime, isForRanking, notes } = createReservationDto;
    const startDate = new Date(startTime);

    // VALIDACIÓN 1: Horario permitido (08:00 - 01:00, bloqueado de 01:00 a 08:00)
    const hour = startDate.getHours();
    const blockedStartHour = this.configService.get<number>('BLOCKED_START_HOUR') || 1;
    const blockedEndHour = this.configService.get<number>('BLOCKED_END_HOUR') || 8;

    if (hour >= blockedStartHour && hour < blockedEndHour) {
      throw new BadRequestException(
        `Las reservas están deshabilitadas entre las ${blockedStartHour}:00 y las ${blockedEndHour}:00`
      );
    }

    // VALIDACIÓN 2: Calcular endTime (SIEMPRE +90 minutos)
    const durationMinutes = this.configService.get<number>('RESERVATION_DURATION_MINUTES') || 90;
    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + durationMinutes);

    // Usar transacción para evitar race conditions
    return this.prisma.$transaction(async (tx) => {
      // VALIDACIÓN 3: Verificar que el usuario no esté bloqueado
      const user = await tx.user.findUnique({
        where: { id: userId },
      });

      if (user.isBlocked) {
        throw new ForbiddenException('Tu cuenta está bloqueada. No puedes hacer reservas.');
      }

      // VALIDACIÓN 4: Verificar que la pista exista y esté activa
      const court = await tx.court.findUnique({
        where: { id: courtId },
      });

      if (!court) {
        throw new NotFoundException('Pista no encontrada');
      }

      if (!court.isActive) {
        throw new BadRequestException('La pista no está disponible');
      }

      // VALIDACIÓN 5: Verificar que no haya doble reserva (mismo horario, misma pista)
      const existingReservation = await tx.reservation.findFirst({
        where: {
          courtId,
          startTime: startDate,
        },
      });

      if (existingReservation) {
        throw new ConflictException('La pista ya está reservada en ese horario');
      }

      // VALIDACIÓN 6: Verificar horarios bloqueados
      const blockedSchedule = await tx.blockedSchedule.findFirst({
        where: {
          OR: [
            { courtId: courtId }, // Bloqueado específicamente esta pista
            { courtId: null },    // Bloqueado todas las pistas
          ],
          AND: [
            { startTime: { lte: startDate } },
            { endTime: { gte: endDate } },
          ],
        },
      });

      if (blockedSchedule) {
        throw new BadRequestException(
          blockedSchedule.reason 
            ? `Horario bloqueado: ${blockedSchedule.reason}`
            : 'Horario bloqueado por administración'
        );
      }

      // VALIDACIÓN 7: Verificar que el usuario no haya reservado ya este mismo horario y pista
      const userSameReservation = await tx.reservation.findFirst({
        where: {
          courtId,
          userId,
          startTime: startDate,
        },
      });

      if (userSameReservation) {
        throw new ConflictException('Ya has reservado esta pista en este horario');
      }

      // Crear la reserva
      const reservation = await tx.reservation.create({
        data: {
          courtId,
          userId,
          startTime: startDate,
          endTime: endDate,
          isForRanking: isForRanking || false,
          notes,
        },
        include: {
          court: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return reservation;
    });
  }

  /**
   * Listar reservas del usuario actual
   */
  async findUserReservations(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [reservations, total] = await Promise.all([
      this.prisma.reservation.findMany({
        where: { userId },
        skip,
        take: limit,
        include: {
          court: true,
          match: {
            include: {
              category: true,
              players: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                      email: true,
                    },
                  },
                },
              },
            },
          },
        },
        orderBy: {
          startTime: 'desc',
        },
      }),
      this.prisma.reservation.count({
        where: { userId },
      }),
    ]);

    return {
      reservations,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Listar todas las reservas (solo ADMIN)
   */
  async findAll(page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [reservations, total] = await Promise.all([
      this.prisma.reservation.findMany({
        skip,
        take: limit,
        include: {
          court: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          match: true,
        },
        orderBy: {
          startTime: 'desc',
        },
      }),
      this.prisma.reservation.count(),
    ]);

    return {
      reservations,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Obtener reservas de una fecha específica
   */
  async findAvailabilityByDate(dateStr: string) {
    if (!dateStr) return [];
    
    // Crear rango de fecha (desde 00:00 hasta 23:59 del día)
    const startDate = new Date(dateStr);
    startDate.setHours(0, 0, 0, 0);
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);

    const [reservations, blockedSchedules] = await this.prisma.$transaction([
      this.prisma.reservation.findMany({
        where: {
          startTime: {
            gte: startDate,
            lt: endDate,
          },
        },
        include: {
          court: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          match: true,
        },
      }),
      this.prisma.blockedSchedule.findMany({
        where: {
          startTime: {
            gte: startDate,
            lt: endDate,
          },
        },
      }),
    ]);

    return { reservations, blockedSchedules };
  }

  /**
   * Obtener reserva por ID
   */
  async findOne(id: string) {
    const reservation = await this.prisma.reservation.findUnique({
      where: { id },
      include: {
        court: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        match: {
          include: {
            category: true,
            players: {
              include: {
                user: {
                  select: {
                    id: true,
                    name: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    return reservation;
  }

  /**
   * Cancelar reserva (solo si faltan más de 2 horas)
   */
  async cancel(id: string, userId: string) {
    const reservation = await this.findOne(id);

    // Verificar que la reserva pertenece al usuario
    if (reservation.userId !== userId) {
      throw new ForbiddenException('No tienes permiso para cancelar esta reserva');
    }

    // Verificar que falten más de MIN_CANCEL_HOURS horas
    const now = new Date();
    const minCancelHours = this.configService.get<number>('MIN_CANCEL_HOURS') || 2;
    const timeDiff = reservation.startTime.getTime() - now.getTime();
    const hoursDiff = timeDiff / (1000 * 60 * 60);

    if (hoursDiff < minCancelHours) {
      throw new BadRequestException(
        `No puedes cancelar una reserva con menos de ${minCancelHours} horas de antelación`
      );
    }

    // Si tiene partido de ranking asociado, también eliminarlo
    await this.prisma.$transaction([
      this.prisma.matchPlayer.deleteMany({
        where: { 
          match: {
            reservationId: id,
          },
        },
      }),
      this.prisma.match.deleteMany({
        where: { reservationId: id },
      }),
      this.prisma.reservation.delete({
        where: { id },
      }),
    ]);

    return { message: 'Reserva cancelada exitosamente' };
  }

  /**
   * Eliminar reserva (solo ADMIN, sin restricciones de tiempo)
   */
  async adminDelete(id: string) {
    await this.findOne(id);

    await this.prisma.$transaction([
      this.prisma.matchPlayer.deleteMany({
        where: { 
          match: {
            reservationId: id,
          },
        },
      }),
      this.prisma.match.deleteMany({
        where: { reservationId: id },
      }),
      this.prisma.reservation.delete({
        where: { id },
      }),
    ]);

    return { message: 'Reserva eliminada exitosamente' };
  }
}
