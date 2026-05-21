import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

/** Публичный каталог услуг для главной страницы (без авторизации). */
@Controller('catalog')
export class CatalogController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('categories')
  getCategories() {
    return this.prisma.furnitureCategory.findMany({
      orderBy: { id: 'asc' },
    });
  }
}
