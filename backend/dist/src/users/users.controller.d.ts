import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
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
    createMaster(body: {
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
    findOne(id: string): Promise<{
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
    update(id: string, updateUserDto: any): Promise<{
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
    changePassword(id: string, oldPassword: string, newPassword: string): Promise<import("@prisma/client/runtime/library").GetResult<{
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
    blockUser(id: string): Promise<import("@prisma/client/runtime/library").GetResult<{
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
    unblockUser(id: string): Promise<import("@prisma/client/runtime/library").GetResult<{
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
    remove(id: string): Promise<import("@prisma/client/runtime/library").GetResult<{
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
