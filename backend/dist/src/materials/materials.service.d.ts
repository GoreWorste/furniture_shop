import { PrismaService } from '../prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';
export declare class MaterialsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createMaterialDto: CreateMaterialDto): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {}>;
    findAll(): Promise<(import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {})[]>;
    findOne(id: number): Promise<{
        writeOffs: ({
            order: import("@prisma/client/runtime/library").GetResult<{
                id: number;
                clientId: number;
                masterId: number;
                categoryId: number;
                furnitureType: string;
                defectDesc: string;
                pickupAddress: string;
                deliveryAddress: string;
                selfDelivery: boolean;
                repairPrice: import("@prisma/client/runtime/library").Decimal;
                createdAt: Date;
                desiredDate: Date;
                completedDate: Date;
                statusId: number;
                totalCost: import("@prisma/client/runtime/library").Decimal;
                isPaid: boolean;
            }, unknown> & {};
        } & import("@prisma/client/runtime/library").GetResult<{
            id: number;
            orderId: number;
            materialId: number;
            quantity: number;
            createdAt: Date;
        }, unknown> & {})[];
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {}>;
    update(id: number, updateMaterialDto: UpdateMaterialDto): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {}>;
    addStock(id: number, quantity: number): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {}>;
    getLowStock(): Promise<(import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {})[]>;
    remove(id: number): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        name: string;
        article: string;
        unit: string;
        quantity: number;
        purchasePrice: import("@prisma/client/runtime/library").Decimal;
        minStock: number;
    }, unknown> & {}>;
}
