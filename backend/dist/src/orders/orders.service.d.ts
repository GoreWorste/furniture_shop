import { PrismaService } from '../prisma.service';
export declare class OrdersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createOrderDto: any): Promise<any>;
    findAll(filters: any): Promise<any>;
    findOne(id: number): Promise<any>;
    update(id: number, updateOrderDto: any): Promise<any>;
    private readonly statusTransitions;
    updateStatus(id: number, statusId: number, userId?: number): Promise<any>;
    assignMaster(id: number, masterId: number): Promise<any>;
    acceptOrder(id: number, masterId: number): Promise<any>;
    releaseOrder(id: number, masterId: number): Promise<any>;
    cancelOrder(id: number, userId?: number): Promise<any>;
    addMaterialWriteOff(orderId: number, materialId: number, quantity: number): Promise<any>;
    payOrder(orderId: number, userId?: number): Promise<any>;
    addReview(orderId: number, userId: number, rating: number, comment: string): Promise<any>;
    remove(id: number): Promise<any>;
}
