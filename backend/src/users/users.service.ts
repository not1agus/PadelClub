import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto, AssignCategoriesDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Obtener perfil del usuario actual
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isBlocked: true,
        categories: {
          include: {
            category: true,
          },
        },
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  /**
   * Actualizar perfil de usuario
   */
  async updateProfile(userId: string, updateUserDto: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        categories: {
          include: {
            category: true,
          },
        },
        updatedAt: true,
      },
    });
  }

  /**
   * Obtener usuario por ID
   */
  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        isBlocked: true,
        categories: {
          include: {
            category: true,
          },
        },
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return user;
  }

  /**
   * Listar todos los usuarios (paginado)
   */
  async getAllUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          isBlocked: true,
          categories: {
            include: {
              category: true,
            },
          },
          createdAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      }),
      this.prisma.user.count(),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Asignar categorías a un usuario (máximo 2)
   */
  async assignCategories(userId: string, assignCategoriesDto: AssignCategoriesDto) {
    const { categoryIds } = assignCategoriesDto;

    // Validar que no sean más de 2 categorías
    if (categoryIds.length > 2) {
      throw new BadRequestException('Un usuario puede tener máximo 2 categorías');
    }

    // Verificar que las categorías existan
    const categories = await this.prisma.category.findMany({
      where: { id: { in: categoryIds } },
    });

    if (categories.length !== categoryIds.length) {
      throw new BadRequestException('Una o más categorías no existen');
    }

    // Eliminar categorías actuales y asignar las nuevas
    await this.prisma.$transaction([
      this.prisma.userCategory.deleteMany({
        where: { userId },
      }),
      this.prisma.userCategory.createMany({
        data: categoryIds.map((categoryId) => ({
          userId,
          categoryId,
        })),
      }),
    ]);

    return this.getUserById(userId);
  }

  /**
   * Bloquear/desbloquear usuario (solo ADMIN)
   */
  async toggleBlockUser(userId: string, isBlocked: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isBlocked },
      select: {
        id: true,
        email: true,
        name: true,
        isBlocked: true,
      },
    });
  }
  /**
   * Buscar usuarios por nombre o email
   */
  async searchUsers(query: string) {
    if (!query || query.length < 2) return [];

    return this.prisma.user.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
        isBlocked: false, // Solo usuarios activos
      },
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        categories: {
          include: {
            category: true,
          },
        },
      },
    });
  }
}
