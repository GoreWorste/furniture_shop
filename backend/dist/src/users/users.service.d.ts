import { PrismaService } from '../prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        role: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            code: string;
            name: string;
            description: string;
        }, unknown> & {};
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {})[]>;
    findOne(id: number): Promise<{
        role: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            code: string;
            name: string;
            description: string;
        }, unknown> & {};
        clientProfile: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            userId: number;
            address: string;
            firstOrder: Date;
            note: string;
        }, unknown> & {};
        orders: ({
            status: import("@prisma/client/runtime/library").GetResult<{
                id: number;
                code: string;
                name: string;
                sortOrder: number;
            }, unknown> & {};
        } & import("@prisma/client/runtime/library").GetResult<{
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
        }, unknown> & {})[];
        assignedTasks: (import("@prisma/client/runtime/library").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    findClients(): Promise<({
        clientProfile: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            userId: number;
            address: string;
            firstOrder: Date;
            note: string;
        }, unknown> & {};
        orders: ({
            status: import("@prisma/client/runtime/library").GetResult<{
                id: number;
                code: string;
                name: string;
                sortOrder: number;
            }, unknown> & {};
        } & import("@prisma/client/runtime/library").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {})[]>;
    findMasters(): Promise<({
        assignedTasks: ({
            status: import("@prisma/client/runtime/library").GetResult<{
                id: number;
                code: string;
                name: string;
                sortOrder: number;
            }, unknown> & {};
        } & import("@prisma/client/runtime/library").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {})[]>;
    createMaster(data: {
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        password: string;
    }): Promise<{
        role: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            code: string;
            name: string;
            description: string;
        }, unknown> & {};
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    update(id: number, data: any): Promise<{
        role: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            code: string;
            name: string;
            description: string;
        }, unknown> & {};
        clientProfile: import("@prisma/client/runtime/library").GetResult<{
            id: number;
            userId: number;
            address: string;
            firstOrder: Date;
            note: string;
        }, unknown> & {};
        orders: ({
            status: import("@prisma/client/runtime/library").GetResult<{
                id: number;
                code: string;
                name: string;
                sortOrder: number;
            }, unknown> & {};
        } & import("@prisma/client/runtime/library").GetResult<{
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
        }, unknown> & {})[];
    } & import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    changePassword(id: number, oldPassword: string, newPassword: string): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    blockUser(id: number): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    unblockUser(id: number): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
    remove(id: number): Promise<import("@prisma/client/runtime/library").GetResult<{
        id: number;
        email: string;
        phone: string;
        firstName: string;
        lastName: string;
        passwordHash: string;
        roleId: number;
        isLocked: boolean;
        address: string;
        createdAt: Date;
    }, unknown> & {}>;
}
