const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const PASSWORDS = {
  admin: '$2b$10$Abfxr5cCmw1xb7t3i8YCIetcpi5DTi.UMVU1EPxfbbcwumjtv/FE6',
  master: '$2b$10$a5cNO9apOxRvoCnErr9lr.7/svVUOHbLez19RfFqCamgOveGe/qO6',
  client: '$2b$10$nBorrJ61dGDTf0FidUN6lOJ.bqGuAJsE/L5uvAekt/j52vI4hGUEi',
};

const CATEGORIES = [
  {
    id: 1,
    name: 'Диван',
    basePrice: 5000,
    imageUrl: '/images/services/divan.jpg',
    description:
      'Ремонт и перетяжка диванов: замена обивки, поролона, пружинных блоков, реставрация каркаса. Выезд мастера, бесплатная диагностика. Срок — от 2 до 5 дней.',
  },
  {
    id: 2,
    name: 'Кресло',
    basePrice: 3000,
    imageUrl: '/images/services/kreslo.jpg',
    description:
      'Ремонт кресел и стульев с мягкой спинкой: укрепление каркаса, замена наполнителя и ткани, покраска деревянных элементов. Гарантия 12 месяцев.',
  },
  {
    id: 3,
    name: 'Шкаф',
    basePrice: 4000,
    imageUrl: '/images/services/shkaf.jpg',
    description:
      'Ремонт шкафов и комодов: подгонка дверей и фасадов, замена фурнитуры, восстановление ЛДСП и шпона, установка новых ручек и направляющих.',
  },
  {
    id: 4,
    name: 'Стол',
    basePrice: 2500,
    imageUrl: '/images/services/stol.jpg',
    description:
      'Реставрация столов: устранение сколов, полировка столешницы, замена ножек, усиление креплений. Работаем с деревом, МДФ и стеклянными вставками.',
  },
  {
    id: 5,
    name: 'Кровать',
    basePrice: 6000,
    imageUrl: '/images/services/krovat.jpg',
    description:
      'Ремонт кроватей: замена ламелей, укрепление каркаса, обновление изголовья, ремонт механизмов подъёма. Подбор материалов под интерьер.',
  },
  {
    id: 6,
    name: 'Другое',
    basePrice: 3500,
    imageUrl: '/images/services/drugoe.jpg',
    description:
      'Ремонт прочей мебели: пуфы, банкетки, встроенная мебель, антиквариат. Оценка на месте, индивидуальная смета и согласование сроков с клиентом.',
  },
];

async function main() {
  console.log('🌱 Заполнение базы данных...');

  const adminRole = await prisma.role.upsert({
    where: { code: 'ADMIN' },
    update: {},
    create: { code: 'ADMIN', name: 'Администратор', description: 'Полный доступ' },
  });
  const masterRole = await prisma.role.upsert({
    where: { code: 'MASTER' },
    update: {},
    create: { code: 'MASTER', name: 'Мастер', description: 'Работа с заказами' },
  });
  const clientRole = await prisma.role.upsert({
    where: { code: 'CLIENT' },
    update: {},
    create: { code: 'CLIENT', name: 'Клиент', description: 'Свои заказы' },
  });

  await prisma.orderStatus.upsert({ where: { code: 'NEW' }, update: {}, create: { code: 'NEW', name: 'Новый', sortOrder: 1 } });
  await prisma.orderStatus.upsert({ where: { code: 'PENDING' }, update: {}, create: { code: 'PENDING', name: 'Ожидает', sortOrder: 2 } });
  await prisma.orderStatus.upsert({ where: { code: 'IN_PROGRESS' }, update: {}, create: { code: 'IN_PROGRESS', name: 'В работе', sortOrder: 3 } });
  await prisma.orderStatus.upsert({ where: { code: 'COMPLETED' }, update: {}, create: { code: 'COMPLETED', name: 'Выполнен', sortOrder: 4 } });
  await prisma.orderStatus.upsert({ where: { code: 'CANCELLED' }, update: {}, create: { code: 'CANCELLED', name: 'Отменен', sortOrder: 5 } });

  for (const cat of CATEGORIES) {
    await prisma.furnitureCategory.upsert({
      where: { id: cat.id },
      update: {
        name: cat.name,
        basePrice: cat.basePrice,
        description: cat.description,
        imageUrl: cat.imageUrl,
      },
      create: cat,
    });
  }

  const admin = await prisma.user.upsert({
    where: { email: 'admin@furniture.ru' },
    update: { passwordHash: PASSWORDS.admin },
    create: {
      email: 'admin@furniture.ru',
      phone: '+79000000001',
      firstName: 'Админ',
      lastName: 'Системный',
      passwordHash: PASSWORDS.admin,
      roleId: adminRole.id,
    },
  });

  const master = await prisma.user.upsert({
    where: { email: 'master@furniture.ru' },
    update: { passwordHash: PASSWORDS.master },
    create: {
      email: 'master@furniture.ru',
      phone: '+79000000002',
      firstName: 'Иван',
      lastName: 'Петров',
      passwordHash: PASSWORDS.master,
      roleId: masterRole.id,
    },
  });

  const client = await prisma.user.upsert({
    where: { email: 'client@mail.ru' },
    update: { passwordHash: PASSWORDS.client },
    create: {
      email: 'client@mail.ru',
      phone: '+79000000003',
      firstName: 'Сергей',
      lastName: 'Иванов',
      passwordHash: PASSWORDS.client,
      roleId: clientRole.id,
      address: 'г. Москва, ул. Ленина, 1',
      clientProfile: { create: { address: 'г. Москва, ул. Ленина, 1' } },
    },
  });

  await prisma.material.createMany({
    skipDuplicates: true,
    data: [
      { name: 'Ткань обивочная', article: 'FAB-001', unit: 'м', quantity: 50, purchasePrice: 500, minStock: 10 },
      { name: 'Поролон', article: 'FOAM-001', unit: 'лист', quantity: 30, purchasePrice: 300, minStock: 5 },
      { name: 'Фанера 10мм', article: 'PLY-010', unit: 'лист', quantity: 20, purchasePrice: 800, minStock: 5 },
      { name: 'Пружинный блок', article: 'SPR-001', unit: 'шт', quantity: 15, purchasePrice: 1200, minStock: 3 },
      { name: 'Клей мебельный', article: 'GLUE-001', unit: 'кг', quantity: 10, purchasePrice: 200, minStock: 2 },
    ],
  });

  const statusNew = await prisma.orderStatus.findUnique({ where: { code: 'NEW' } });
  const statusProgress = await prisma.orderStatus.findUnique({ where: { code: 'IN_PROGRESS' } });
  const statusCompleted = await prisma.orderStatus.findUnique({ where: { code: 'COMPLETED' } });

  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && statusNew && statusProgress && statusCompleted) {
    await prisma.order.createMany({
      data: [
        {
          clientId: client.id,
          masterId: master.id,
          categoryId: 1,
          furnitureType: 'Диван',
          defectDesc: 'Прорвана обивка сиденья, просела пружина',
          statusId: statusProgress.id,
          repairPrice: 8500,
          totalCost: 8500,
          isPaid: false,
        },
        {
          clientId: client.id,
          categoryId: 3,
          furnitureType: 'Шкаф',
          defectDesc: 'Не закрывается дверца, сломана петля',
          statusId: statusNew.id,
          repairPrice: 4200,
          totalCost: 4200,
          isPaid: false,
        },
        {
          clientId: client.id,
          masterId: master.id,
          categoryId: 2,
          furnitureType: 'Кресло',
          defectDesc: 'Замена обивки и наполнителя',
          statusId: statusCompleted.id,
          repairPrice: 3200,
          totalCost: 3200,
          isPaid: true,
        },
      ],
    });
    console.log('📦 Добавлены демо-заказы');
  }

  console.log('✅ База заполнена!');
  console.log(`   Админ: admin@furniture.ru / admin123 (id ${admin.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
