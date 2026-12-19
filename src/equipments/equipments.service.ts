import { Injectable, NotFoundException } from '@nestjs/common';
import { Equipment, equipments } from './equipments.data.js';
import type { CreateEquipmentDto, UpdateEquipmentDto } from './schemas/equipment.schema.js';

@Injectable()
export class EquipmentsService {
  private items: Equipment[] = [...equipments];
  private nextId = 11;

  findAll(type: string | undefined, status: string | undefined, page: number, limit: number) {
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
    const { category, type, ...input } = dto as CreateEquipmentDto & {
      type?: Equipment['type'];
    };
    const item: Equipment = {
      id: this.nextId++,
      ...input,
      type: category ?? type!,
    };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: UpdateEquipmentDto): Equipment {
    const item = this.findOne(id);
    Object.assign(item, changes);
    return item;
  }

  remove(id: number): void {
    const item = this.findOne(id);
    this.items.splice(this.items.indexOf(item), 1);
  }
}
