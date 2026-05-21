import { PrismaService } from '../prisma.service';
import * as ExcelJS from 'exceljs';
export declare class ReportsService {
    private prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(): Promise<{
        newOrders: any;
        inProgress: any;
        revenue: number;
        totalOrders: any;
        completedOrders: any;
    }>;
    exportOrders(filters: any): Promise<ExcelJS.Workbook>;
    exportMaterialsReport(): Promise<ExcelJS.Workbook>;
}
