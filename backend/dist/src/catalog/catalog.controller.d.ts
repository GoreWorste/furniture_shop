import { PrismaService } from '../prisma.service';
export declare class CatalogController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getCategories(): import(".prisma/client").Prisma.PrismaPromise<(import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        basePrice: import("@prisma/client/runtime/library").Decimal;
        description: string;
        imageUrl: string;
    }, unknown> & {})[]>;
}
