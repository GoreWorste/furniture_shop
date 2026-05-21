"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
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
    await prisma.furnitureCategory.upsert({ where: { id: 1 }, update: {}, create: { id: 1, name: 'Диван', basePrice: 5000, description: 'Ремонт диванов' } });
    await prisma.furnitureCategory.upsert({ where: { id: 2 }, update: {}, create: { id: 2, name: 'Кресло', basePrice: 3000, description: 'Ремонт кресел' } });
    await prisma.furnitureCategory.upsert({ where: { id: 3 }, update: {}, create: { id: 3, name: 'Шкаф', basePrice: 4000, description: 'Ремонт шкафов' } });
    await prisma.furnitureCategory.upsert({ where: { id: 4 }, update: {}, create: { id: 4, name: 'Стол', basePrice: 2500, description: 'Ремонт столов' } });
    await prisma.furnitureCategory.upsert({ where: { id: 5 }, update: {}, create: { id: 5, name: 'Кровать', basePrice: 6000, description: 'Ремонт кроватей' } });
    await prisma.furnitureCategory.upsert({ where: { id: 6 }, update: {}, create: { id: 6, name: 'Другое', basePrice: 3500, description: 'Прочая мебель' } });
    const adminHash = await bcrypt.hash('admin123', 10);
    await prisma.user.upsert({
        where: { email: 'admin@furniture.ru' },
        update: {},
        create: { email: 'admin@furniture.ru', phone: '+79000000001', firstName: 'Админ', lastName: 'Системный', passwordHash: adminHash, roleId: adminRole.id },
    });
    const masterHash = await bcrypt.hash('master123', 10);
    await prisma.user.upsert({
        where: { email: 'master@furniture.ru' },
        update: {},
        create: { email: 'master@furniture.ru', phone: '+79000000002', firstName: 'Иван', lastName: 'Петров', passwordHash: masterHash, roleId: masterRole.id },
    });
    const clientHash = await bcrypt.hash('client123', 10);
    await prisma.user.upsert({
        where: { email: 'client@mail.ru' },
        update: {},
        create: { email: 'client@mail.ru', phone: '+79000000003', firstName: 'Сергей', lastName: 'Иванов', passwordHash: clientHash, roleId: clientRole.id, clientProfile: { create: { address: 'г. Москва, ул. Ленина, 1' } } },
    });
    await prisma.material.createMany({ skipDuplicates: true, data: [
            { name: 'Ткань обивочная', article: 'FAB-001', unit: 'м', quantity: 50, purchasePrice: 500, minStock: 10 },
            { name: 'Поролон', article: 'FOAM-001', unit: 'лист', quantity: 30, purchasePrice: 300, minStock: 5 },
            { name: 'Фанера 10мм', article: 'PLY-010', unit: 'лист', quantity: 20, purchasePrice: 800, minStock: 5 },
            { name: 'Пружинный блок', article: 'SPR-001', unit: 'шт', quantity: 15, purchasePrice: 1200, minStock: 3 },
            { name: 'Клей мебельный', article: 'GLUE-001', unit: 'кг', quantity: 10, purchasePrice: 200, minStock: 2 },
        ] });
    console.log('✅ База заполнена!');
}
main().catch(console.error).finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map