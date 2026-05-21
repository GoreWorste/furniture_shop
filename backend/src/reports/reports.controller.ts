import { Controller, Get, Query, UseGuards, Res } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('reports')
@UseGuards(JwtAuthGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('dashboard-stats')
  getDashboardStats() {
    return this.reportsService.getDashboardStats();
  }

  @Get('export-orders')
  async exportOrders(@Query() filters: any, @Res() res: Response) {
    const workbook = await this.reportsService.exportOrders(filters);
    
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=orders.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  }

  @Get('export-materials')
  async exportMaterials(@Res() res: Response) {
    const workbook = await this.reportsService.exportMaterialsReport();
    
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename=materials-report.xlsx'
    );

    await workbook.xlsx.write(res);
    res.end();
  }
}

