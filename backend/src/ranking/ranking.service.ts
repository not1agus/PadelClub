import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class RankingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Obtener ranking de una categoría
   */
  async getRankingByCategory(categoryId: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [rankings, total] = await Promise.all([
      this.prisma.rankingEntry.findMany({
        where: { categoryId },
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          category: true,
        },
        orderBy: [
          { points: 'desc' },
          { matchesWon: 'desc' },
        ],
      }),
      this.prisma.rankingEntry.count({ where: { categoryId } }),
    ]);

    return {
      rankings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Obtener ranking de un usuario (todas sus categorías)
   */
  async getUserRanking(userId: string) {
    return this.prisma.rankingEntry.findMany({
      where: { userId },
      include: {
        category: true,
      },
      orderBy: {
        points: 'desc',
      },
    });
  }

  /**
   * Actualizar puntos después de partido aprobado
   * Sistema simple: +3 puntos por victoria, +0 por derrota
   */
  async updateRankingAfterMatch(matchId: string) {
    const match = await this.prisma.match.findUnique({
      where: { id: matchId },
      include: {
        players: true,
        category: true,
      },
    });

    if (!match || !match.team1Score || !match.team2Score) {
      return; // No hay resultado todavía
    }

    const winningTeam = match.team1Score > match.team2Score ? 1 : 2;

    // Actualizar o crear ranking entries
    for (const player of match.players) {
      const isWinner = player.team === winningTeam;
      
      await this.prisma.rankingEntry.upsert({
        where: {
          userId_categoryId: {
            userId: player.userId,
            categoryId: match.categoryId,
          },
        },
        create: {
          userId: player.userId,
          categoryId: match.categoryId,
          points: isWinner ? 3 : 0,
          matchesWon: isWinner ? 1 : 0,
          matchesLost: isWinner ? 0 : 1,
        },
        update: {
          points: {
            increment: isWinner ? 3 : 0,
          },
          matchesWon: {
            increment: isWinner ? 1 : 0,
          },
          matchesLost: {
            increment: isWinner ? 0 : 1,
          },
        },
      });
    }
  }
  /**
   * Obtener ranking de parejas (calculado al vuelo)
   */
  async getPairsRanking(categoryId: string) {
    // 1. Obtener todos los partidos APROBADOS de la categoría
    const matches = await this.prisma.match.findMany({
      where: {
        categoryId,
        status: 'APPROVED',
      },
      include: {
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
    });

    // 2. Procesar estadísticas por pareja
    const pairsStats = new Map<string, {
      player1: any,
      player2: any,
      matchesWon: number,
      matchesLost: number,
      points: number
    }>();

    for (const match of matches) {
      if (!match.team1Score || !match.team2Score) continue;

      const winnerTeam = match.team1Score > match.team2Score ? 1 : 2;

      // Agrupar jugadores por equipo
      const team1Players = match.players.filter(p => p.team === 1).sort((a, b) => a.userId.localeCompare(b.userId));
      const team2Players = match.players.filter(p => p.team === 2).sort((a, b) => a.userId.localeCompare(b.userId));

      const teams = [
        { players: team1Players, teamId: 1 },
        { players: team2Players, teamId: 2 }
      ];

      for (const team of teams) {
        if (team.players.length !== 2) continue; // Solo parejas válidas

        const p1 = team.players[0].user;
        const p2 = team.players[1].user;
        const pairKey = `${p1.id}-${p2.id}`; // Clave única ordenadada

        if (!pairsStats.has(pairKey)) {
          pairsStats.set(pairKey, {
            player1: p1,
            player2: p2,
            matchesWon: 0,
            matchesLost: 0,
            points: 0
          });
        }

        const stats = pairsStats.get(pairKey);
        const isWinner = team.teamId === winnerTeam;

        if (isWinner) {
          stats.matchesWon++;
          stats.points += 3;
        } else {
          stats.matchesLost++;
        }
      }
    }

    // 3. Convertir a array y ordenar
    return Array.from(pairsStats.values())
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return b.matchesWon - a.matchesWon;
      });
  }
}
