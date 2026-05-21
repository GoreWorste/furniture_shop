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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const ExcelJS = __importStar(require("exceljs"));
let ReportsService = class ReportsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats() {
        const p = this.prisma;
        const newStatus = await p.orderStatus.findUnique({ where: { code: 'NEW' } });
        const progressStatus = await p.orderStatus.findUnique({ where: { code: 'IN_PROGRESS' } });
        const completedStatus = await p.orderStatus.findUnique({ where: { code: 'COMPLETED' } });
        const pendingStatus = await p.orderStatus.findUnique({ where: { code: 'PENDING' } });
        const [newOrders, inProgress, revenue, totalOrders, completedOrders] = await Promise.all([
            p.order.count({ where: { statusId: { in: [newStatus.id, pendingStatus.id] } } }),
            p.order.count({ where: { statusId: progressStatus.id } }),
            p.order.aggregate({
                where: { statusId: completedStatus.id, isPaid: true },
                _sum: { totalCost: true },
            }),
            p.order.count(),
            p.order.count({ where: { statusId: completedStatus.id } }),
        ]);
        return {
            newOrders,
            inProgress,
            revenue: Number(revenue._sum.totalCost || 0),
            totalOrders,
            completedOrders,
        };
    }
    async exportOrders(filters) {
        const p = this.prisma;
        const where = {};
        if (filters.statusId)
            where.statusId = parseInt(filters.statusId);
        if (filters.masterId)
            where.masterId = parseInt(filters.masterId);
        const orders = await p.order.findMany({
            where, include: { client: true, master: true, status: true, category: true },
            orderBy: { createdAt: 'desc' }
        });
        const workbook = new ExcelJS.Workbook();
        const ws = workbook.addWorksheet('Заказы');
        ws.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Клиент', key: 'client', width: 30 },
            { header: 'Тип', key: 'type', width: 20 },
            { header: 'Статус', key: 'status', width: 15 },
            { header: 'Мастер', key: 'master', width: 30 },
            { header: 'Сумма', key: 'cost', width: 15 },
            { header: 'Оплачен', key: 'paid', width: 10 },
        ];
        orders.forEach((order) => {
            ws.addRow({
                id: order.id,
                client: `${order.client?.lastName || ''} ${order.client?.firstName || ''}`,
                type: order.furnitureType,
                status: order.status?.name,
                master: order.master ? `${order.master.lastName} ${order.master.firstName}` : '-',
                cost: order.totalCost,
                paid: order.isPaid ? 'Да' : 'Нет',
            });
        });
        return workbook;
    }
    async exportMaterialsReport() {
        const p = this.prisma;
        const materials = await p.material.findMany({ include: { writeOffs: true } });
        const workbook = new ExcelJS.Workbook();
        const ws = workbook.addWorksheet('Материалы');
        ws.columns = [
            { header: 'Материал', key: 'name', width: 30 },
            { header: 'Артикул', key: 'article', width: 15 },
            { header: 'Остаток', key: 'current', width: 15 },
            { header: 'Израсходовано', key: 'used', width: 20 },
        ];
        materials.forEach((mat) => {
            ws.addRow({
                name: mat.name,
                article: mat.article,
                current: mat.quantity,
                used: mat.writeOffs.reduce((sum, wo) => sum + wo.quantity, 0),
            });
        });
        return workbook;
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map