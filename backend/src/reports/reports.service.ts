import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import * as ExcelJS from 'exceljs';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const p: any = this.prisma;
    
    const newStatus: any = await p.orderStatus.findUnique({ where: { code: 'NEW' } });
    const progressStatus: any = await p.orderStatus.findUnique({ where: { code: 'IN_PROGRESS' } });
    const completedStatus: any = await p.orderStatus.findUnique({ where: { code: 'COMPLETED' } });

    const pendingStatus: any = await p.orderStatus.findUnique({ where: { code: 'PENDING' } });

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

  async exportOrders(filters: any) {
    const p: any = this.prisma;
    const where: any = {};
    if (filters.statusId) where.statusId = parseInt(filters.statusId);
    if (filters.masterId) where.masterId = parseInt(filters.masterId);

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

    orders.forEach((order: any) => {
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
    const p: any = this.prisma;
    const materials = await p.material.findMany({ include: { writeOffs: true } });

    const workbook = new ExcelJS.Workbook();
    const ws = workbook.addWorksheet('Материалы');
    ws.columns = [
      { header: 'Материал', key: 'name', width: 30 },
      { header: 'Артикул', key: 'article', width: 15 },
      { header: 'Остаток', key: 'current', width: 15 },
      { header: 'Израсходовано', key: 'used', width: 20 },
    ];

    materials.forEach((mat: any) => {
      ws.addRow({
        name: mat.name,
        article: mat.article,
        current: mat.quantity,
        used: mat.writeOffs.reduce((sum: number, wo: any) => sum + wo.quantity, 0),
      });
    });

    return workbook;
  }
}