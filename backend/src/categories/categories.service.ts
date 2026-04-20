import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  /**
   * Crear nueva categoría
   */
  async create(createCategoryDto: CreateCategoryDto) {
    // Verificar que el level no esté ya en uso
    const existing = await this.prisma.category.findUnique({
      where: { level: createCategoryDto.level },
    });

    if (existing) {
      throw new ConflictException(`Ya existe una categoría con nivel ${createCategoryDto.level}`);
    }

    return this.prisma.category.create({
      data: createCategoryDto,
    });
  }

  /**
   * Listar todas las categorías (ordenadas por nivel)
   */
  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { level: 'asc' },
    });
  }

  /**
   * Obtener categoría por ID
   */
  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            matches: true,
          },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return category;
  }

  /**
   * Actualizar categoría
   */
  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    await this.findOne(id); // Verificar que existe

    return this.prisma.category.update({
      where: { id },
      data: updateCategoryDto,
    });
  }

  /**
   * Eliminar categoría
   */
  async remove(id: string) {
    await this.findOne(id); // Verificar que existe

    // Verificar que no tenga usuarios o partidos asociados
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            users: true,
            matches: true,
          },
        },
      },
    });

    if (category._count.users > 0 || category._count.matches > 0) {
      throw new ConflictException('No se puede eliminar una categoría con usuarios o partidos asociados');
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }
}
