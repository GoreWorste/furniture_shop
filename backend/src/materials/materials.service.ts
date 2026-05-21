import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateMaterialDto } from './dto/create-material.dto';
import { UpdateMaterialDto } from './dto/update-material.dto';

@Injectable()
export class MaterialsService {
  constructor(private prisma: PrismaService) {}

  async create(createMaterialDto: CreateMaterialDto) {
    return this.prisma.material.create({
      data: createMaterialDto
    });
  }

  async findAll() {
    return this.prisma.material.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async findOne(id: number) {
    return this.prisma.material.findUnique({
      where: { id },
      include: {
        writeOffs: {
          include: { order: true }
        }
      }
    });
  }

  async update(id: number, updateMaterialDto: UpdateMaterialDto) {
    return this.prisma.material.update({
      where: { id },
      data: updateMaterialDto
    });
  }

  async addStock(id: number, quantity: number) {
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

  async remove(id: number) {
    const writeOffs = await this.prisma.materialWriteOff.findMany({ 
      where: { materialId: id } 
    });
    if (writeOffs.length > 0) {
      throw new Error('Нельзя удалить материал, который использовался в заказах');
    }
    return this.prisma.material.delete({ where: { id } });
  }
}

