import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma.service';
export declare class OrdersController {
    private readonly ordersService;
    private readonly prisma;
    constructor(ordersService: OrdersService, prisma: PrismaService);
    create(createOrderDto: any): Promise<any>;
    findAll(filters: any, req: any): Promise<any>;
    getStatuses(): Promise<any>;
    getCategories(): Promise<any>;
    findOne(id: string): Promise<any>;
    update(id: string, updateOrderDto: any): Promise<any>;
    updateStatus(id: string, statusId: number, userId?: number): Promise<any>;
    assignMaster(id: string, masterId: number): Promise<any>;
    acceptOrder(id: string, req: any): Promise<any>;
    releaseOrder(id: string, req: any): Promise<any>;
    cancelOrder(id: string, req: any): Promise<any>;
    addMaterial(id: string, materialId: number, quantity: number): Promise<any>;
    payOrder(id: string, req: any): Promise<any>;
    addReview(id: string, rating: number, comment: string, req: any): Promise<any>;
    remove(id: string): Promise<any>;
}
