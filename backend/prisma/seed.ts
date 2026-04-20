import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // 1. Crear categorías
  console.log('📊 Creando categorías...');
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { level: 1 },
      update: {},
      create: {
        name: 'Principiante',
        level: 1,
        description: 'Nivel inicial para jugadores que están empezando',
      },
    }),
    prisma.category.upsert({
      where: { level: 2 },
      update: {},
      create: {
        name: 'Aficionados',
        level: 2,
        description: 'Nivel amateur para jugadores con experiencia básica',
      },
    }),
    prisma.category.upsert({
      where: { level: 3 },
      update: {},
      create: {
        name: 'Cuarta',
        level: 3,
        description: 'Nivel intermedio para jugadores regulares',
      },
    }),
    prisma.category.upsert({
      where: { level: 4 },
      update: {},
      create: {
        name: 'Tercera',
        level: 4,
        description: 'Nivel avanzado para jugadores experimentados',
      },
    }),
    prisma.category.upsert({
      where: { level: 5 },
      update: {},
      create: {
        name: 'Open',
        level: 5,
        description: 'Nivel profesional para los mejores jugadores',
      },
    }),
  ]);
  console.log(`✅ Creadas ${categories.length} categorías`);

  // 2. Crear pistas
  console.log('🎾 Creando pistas...');
  const courts = await Promise.all([
    prisma.court.upsert({
      where: { id: '00000000-0000-0000-0000-000000000001' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Pista Central 1',
        description: 'Pista principal con iluminación LED',
        isActive: true,
      },
    }),
    prisma.court.upsert({
      where: { id: '00000000-0000-0000-0000-000000000002' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000002',
        name: 'Pista Central 2',
        description: 'Pista principal con iluminación LED',
        isActive: true,
      },
    }),
    prisma.court.upsert({
      where: { id: '00000000-0000-0000-0000-000000000003' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000003',
        name: 'Pista Exterior 1',
        description: 'Pista exterior con césped artificial',
        isActive: true,
      },
    }),
    prisma.court.upsert({
      where: { id: '00000000-0000-0000-0000-000000000004' },
      update: {},
      create: {
        id: '00000000-0000-0000-0000-000000000004',
        name: 'Pista Exterior 2',
        description: 'Pista exterior con césped artificial',
        isActive: true,
      },
    }),
  ]);
  console.log(`✅ Creadas ${courts.length} pistas`);

  // 3. Crear usuario admin
  console.log('👤 Creando usuario admin...');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@padelclub.com' },
    update: {},
    create: {
      email: 'admin@padelclub.com',
      password: hashedPassword,
      name: 'Administrador',
      phone: '+34 600 000 000',
      role: 'ADMIN',
    },
  });
  console.log(`✅ Usuario admin creado: ${admin.email}`);

  // 4. Crear usuarios de prueba
  console.log('👥 Creando usuarios de prueba...');
  const users = await Promise.all([
    prisma.user.upsert({
      where: { email: 'juan@example.com' },
      update: {},
      create: {
        email: 'juan@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Juan Pérez',
        phone: '+34 611 111 111',
        role: 'USER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'maria@example.com' },
      update: {},
      create: {
        email: 'maria@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'María García',
        phone: '+34 622 222 222',
        role: 'USER',
      },
    }),
    prisma.user.upsert({
      where: { email: 'carlos@example.com' },
      update: {},
      create: {
        email: 'carlos@example.com',
        password: await bcrypt.hash('password123', 10),
        name: 'Carlos López',
        phone: '+34 633 333 333',
        role: 'USER',
      },
    }),
  ]);
  console.log(`✅ Creados ${users.length} usuarios de prueba`);

  // 5. Asignar categorías a usuarios
  console.log('🏆 Asignando categorías...');
  await prisma.userCategory.createMany({
    data: [
      { userId: users[0].id, categoryId: categories[1].id }, // Juan - Aficionados
      { userId: users[0].id, categoryId: categories[2].id }, // Juan - Cuarta
      { userId: users[1].id, categoryId: categories[2].id }, // María - Cuarta
      { userId: users[1].id, categoryId: categories[3].id }, // María - Tercera
      { userId: users[2].id, categoryId: categories[0].id }, // Carlos - Principiante
    ],
    skipDuplicates: true,
  });
  console.log('✅ Categorías asignadas');

  // 6. Crear novedad inicial
  console.log('📰 Creando novedad de bienvenida...');
  await prisma.news.upsert({
    where: { id: '00000000-0000-0000-0000-000000000001' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000001',
      title: '¡Bienvenidos al nuevo sistema de gestión!',
      content: 'Estamos encantados de presentar nuestro nuevo sistema de gestión del club de pádel. Ahora puedes reservar pistas, participar en el ranking y mucho más desde nuestra plataforma web y móvil.',
      authorId: admin.id,
      isPublished: true,
    },
  });
  console.log('✅ Novedad creada');

  console.log('\n🎉 Seed completado exitosamente!');
  console.log('\n📝 Credenciales de acceso:');
  console.log('   Admin: admin@padelclub.com / admin123');
  console.log('   Usuario 1: juan@example.com / password123');
  console.log('   Usuario 2: maria@example.com / password123');
  console.log('   Usuario 3: carlos@example.com / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
