import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Equipment, equipments } from './equipments.data.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const TYPES = ['camera', 'laptop', 'sensor', 'projector'];
const STATUSES = ['available', 'borrowed', 'repair'];

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(type: string | undefined, status: string | undefined, page: number, limit: number) {
    if (type && !TYPES.includes(type)) {
      throw new BadRequestException(`type ต้องเป็นหนึ่งใน: ${TYPES.join(', ')}`);
    }
    if (status && !STATUSES.includes(status)) {
      throw new BadRequestException(`status ต้องเป็นหนึ่งใน: ${STATUSES.join(', ')}`);
    }
    const filtered = this.items.filter((item) =>
      (!type || item.type === type) && (!status || item.status === status),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => item.name.toLowerCase().includes(k));
  }

  findOne(id: number): Equipment {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) throw new NotFoundException(`ไม่พบอุปกรณ์รหัส ${id}`);
    return item;
  }

  create(dto: CreateEquipmentDto): Equipment {
    this.validate(dto);
    const item: Equipment = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: UpdateEquipmentDto): Equipment {
    const item = this.findOne(id);
    this.validate({ ...item, ...changes }, true);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }

  private validate(dto: object, forUpdate = false): void {
    const value = dto as Record<string, unknown>;
    if (!forUpdate || value.name !== undefined) {
      if (typeof value.name !== 'string' || value.name.length < 1 || value.name.length > 120) {
        throw new BadRequestException('name ต้องเป็นข้อความความยาว 1 ถึง 120 อักขระ');
      }
    }
    if (!forUpdate || value.type !== undefined) {
      if (typeof value.type !== 'string' || !TYPES.includes(value.type)) {
        throw new BadRequestException(`type ต้องเป็นหนึ่งใน: ${TYPES.join(', ')}`);
      }
    }
    if (!forUpdate || value.status !== undefined) {
      if (typeof value.status !== 'string' || !STATUSES.includes(value.status)) {
        throw new BadRequestException(`status ต้องเป็นหนึ่งใน: ${STATUSES.join(', ')}`);
      }
    }
    if (!forUpdate || value.pricePerDay !== undefined) {
      if (typeof value.pricePerDay !== 'number' || !Number.isInteger(value.pricePerDay) || value.pricePerDay < 0 || value.pricePerDay > 5000) {
        throw new BadRequestException('pricePerDay ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5000');
      }
    }
    if (!forUpdate || value.year !== undefined) {
      if (typeof value.year !== 'number' || !Number.isInteger(value.year) || value.year < 2550 || value.year > 2569) {
        throw new BadRequestException('year ต้องเป็นจำนวนเต็มตั้งแต่ 2550 ถึง 2569');
      }
    }
  }
}
