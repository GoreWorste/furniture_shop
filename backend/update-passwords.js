const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function updatePasswords() {
  try {
    const adminHash = await bcrypt.hash('admin123', 10);
    const masterHash = await bcrypt.hash('master123', 10);
    const clientHash = await bcrypt.hash('client123', 10);

    const admin = await prisma.user.update({
      where: { email: 'admin@furniture.ru' },
      data: { passwordHash: adminHash }
    });
    console.log('✅ Админ обновлен:', admin.email);

    const master = await prisma.user.update({
      where: { email: 'master@furniture.ru' },
      data: { passwordHash: masterHash }
    });
    console.log('✅ Мастер обновлен:', master.email);

    const client = await prisma.user.update({
      where: { email: 'client@mail.ru' },
      data: { passwordHash: clientHash }
    });
    console.log('✅ Клиент обновлен:', client.email);

    console.log('\n🎉 Все пароли обновлены!');
    console.log('Теперь можно войти:');
    console.log('  Админ: admin@furniture.ru / admin123');
    console.log('  Мастер: master@furniture.ru / master123');
    console.log('  Клиент: client@mail.ru / client123');
  } catch (error) {
    console.error('❌ Ошибка:', error);
  } finally {
    await prisma.$disconnect();
  }
}

updatePasswords();