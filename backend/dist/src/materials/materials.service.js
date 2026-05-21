"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaterialsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let MaterialsService = class MaterialsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createMaterialDto) {
        return this.prisma.material.create({
            data: createMaterialDto
        });
    }
    async findAll() {
        return this.prisma.material.findMany({
            orderBy: { name: 'asc' }
        });
    }
    async findOne(id) {
        return this.prisma.material.findUnique({
            where: { id },
            include: {
                writeOffs: {
                    include: { order: true }
                }
            }
        });
    }
    async update(id, updateMaterialDto) {
        return this.prisma.material.update({
            where: { id },
            data: updateMaterialDto
        });
    }
    async addStock(id, quantity) {
        const material = await this.prisma.material.findUnique({ where: { id } });
        return this.prisma.material.update({
            where: { id },
            data: { quantity: material.quantity + quantity }
        });
    }
    async getLowStock() {
        return this.prisma.material.findMany({
            where: {
                quantity: {
                    lt: this.prisma.material.fields.minStock
                }
            }
        });
    }
    async remove(id) {
        const writeOffs = await this.prisma.materialWriteOff.findMany({
            where: { materialId: id }
        });
        if (writeOffs.length > 0) {
            throw new Error('Нельзя удалить материал, который использовался в заказах');
        }
        return this.prisma.material.delete({ where: { id } });
    }
};
exports.MaterialsService = MaterialsService;
exports.MaterialsService = MaterialsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MaterialsService);
//# sourceMappingURL=materials.service.js.map