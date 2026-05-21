import { Response } from 'express';
import { ReportsService } from './reports.service';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getDashboardStats(): Promise<{
        newOrders: any;
        inProgress: any;
        revenue: number;
        totalOrders: any;
        completedOrders: any;
    }>;
    exportOrders(filters: any, res: Response): Promise<void>;
    exportMaterials(res: Response): Promise<void>;
}
