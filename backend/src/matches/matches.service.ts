import { 
  Injectable, 
  BadRequestException, 
  NotFoundException,
  ForbiddenException,
  ConflictException
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMatchDto, UpdateMatchScoreDto } from './dto/match.dto';
import { MatchStatus } from '@prisma/client';

@Injectable()
export class MatchesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crear partido de ranking con validaciones de categorías
   */
  async create(userId: string, createMatchDto: CreateMatchDto) {
    const { reservationId, categoryId, playerIds, teams } = createMatchDto;

    // Validar que la reserva existe y pertenece al usuario
    const reservation = await this.prisma.reservation.findUnique({
      where: { id: reservationId },
      include: { user: true },
    });

    if (!reservation) {
      throw new NotFoundException('Reserva no encontrada');
    }

    if (reservation.userId !== userId) {
      throw new ForbiddenException('Solo puedes crear partidos para tus propias reservas');
    }

    if (!reservation.isForRanking) {
      throw new BadRequestException('Esta reserva no está marcada como partido de ranking');
    }

    // Validar que no haya ya un partido asociado
    const existingMatch = await this.prisma.match.findUnique({
      where: { reservationId },
    });

    if (existingMatch) {
      throw new ConflictException('Ya existe un partido asociado a esta reserva');
    }

    // Validar categoría
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    // Validar que haya exactamente 4 jugadores
    if (playerIds.length !== 4) {
      throw new BadRequestException('Debe haber exactamente 4 jugadores');
    }

    // Validar que los equipos sean correctos [1,1,2,2] o similar
    if (teams.length !== 4) {
      throw new BadRequestException('Debe especificar el equipo para cada jugador');
    }

    const team1Count = teams.filter(t => t === 1).length;
    const team2Count = teams.filter(t => t === 2).length;

    if (team1Count !== 2 || team2Count !== 2) {
      throw new BadRequestException('Cada equipo debe tener exactamente 2 jugadores');
    }

    // Obtener todos los jugadores con sus categorías
    const players = await this.prisma.user.findMany({
      where: { id: { in: playerIds } },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    if (players.length !== 4) {
      throw new BadRequestException('Uno o más jugadores no existen');
    }

    // VALIDACIÓN CRÍTICA: Verificar que ningún jugador esté 2 niveles por debajo
    for (const player of players) {
      const playerCategories = player.categories.map(uc => uc.category);
      
      if (playerCategories.length === 0) {
        throw new BadRequestException(
          `El jugador ${player.name} no tiene categorías asignadas`
        );
      }

      // Obtener el nivel más alto del jugador
      const maxLevel = Math.max(...playerCategories.map(c => c.level));

      // Calcular diferencia con la categoría del partido
      const levelDifference = maxLevel - category.level;

      // Si la diferencia es >= 2, el jugador está jugando MUY por debajo de su nivel
      if (levelDifference >= 2) {
        throw new BadRequestException(
          `El jugador ${player.name} no puede participar en este partido. ` +
          `Su categoría más alta es nivel ${maxLevel}, pero el partido es de categoría nivel ${category.level}. ` +
          `No se permite participar en categorías que estén 2 niveles o más por debajo.`
        );
      }
    }

    // Crear el partido con los jugadores en transacción
    return this.prisma.$transaction(async (tx) => {
      const match = await tx.match.create({
        data: {
          reservationId,
          categoryId,
          status: MatchStatus.PENDING,
        },
      });

      // Crear los matchPlayers
      await tx.matchPlayer.createMany({
        data: playerIds.map((playerId, index) => ({
          matchId: match.id,
          userId: playerId,
          team: teams[index],
        })),
      });

      // Retornar el partido completo
      return tx.match.findUnique({
        where: { id: match.id },
        include: {
          reservation: {
            include: {
              court: true,
            },
          },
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
      });
    });
  }

  /**
   * Listar partidos (con filtros opcionales)
   */
  async findAll(status?: MatchStatus, categoryId?: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;

    const [matches, total] = await Promise.all([
      this.prisma.match.findMany({
        where,
        skip,
        take: limit,
        include: {
          reservation: {
            include: {
              court: true,
              user: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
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
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.match.count({ where }),
    ]);

    return {
      matches,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Obtener partido por ID
   */
  async findOne(id: string) {
    const match = await this.prisma.match.findUnique({
      where: { id },
      include: {
        reservation: {
          include: {
            court: true,
            user: true,
          },
        },
        category: true,
        players: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                categories: {
                  include: {
                    category: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!match) {
      throw new NotFoundException('Partido no encontrado');
    }

    return match;
  }

  /**
   * Aprobar partido (solo ADMIN)
   */
  async approve(id: string, adminId: string) {
    const match = await this.findOne(id);

    if (match.status !== MatchStatus.PENDING) {
      throw new BadRequestException('Solo se pueden aprobar partidos en estado PENDING');
    }

    const approved = await this.prisma.match.update({
      where: { id },
      data: {
        status: MatchStatus.APPROVED,
        approvedBy: adminId,
        approvedAt: new Date(),
      },
      include: {
        category: true,
        players: true,
      },
    });

    // Aquí se podría llamar al servicio de ranking para actualizar puntos
    // Por ahora solo retornamos el partido aprobado

    return approved;
  }

  /**
   * Rechazar partido (solo ADMIN)
   */
  async reject(id: string, reason?: string) {
    const match = await this.findOne(id);

    if (match.status !== MatchStatus.PENDING) {
      throw new BadRequestException('Solo se pueden rechazar partidos en estado PENDING');
    }

    return this.prisma.match.update({
      where: { id },
      data: {
        status: MatchStatus.REJECTED,
        rejectedReason: reason,
      },
    });
  }

  /**
   * Actualizar resultado del partido
   */
  async updateScore(id: string, updateMatchScoreDto: UpdateMatchScoreDto) {
    await this.findOne(id);

    return this.prisma.match.update({
      where: { id },
      data: {
        team1Score: updateMatchScoreDto.team1Score,
        team2Score: updateMatchScoreDto.team2Score,
      },
    });
  }
}
