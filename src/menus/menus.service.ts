import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Menu, menus } from './menus.data.js';
import { CreateMenuDto } from './dto/create-menu.dto.js';
import { UpdateMenuDto } from './dto/update-menu.dto.js';

const CATEGORIES = ['rice', 'noodle', 'drink', 'dessert'];

@Injectable()
export class MenusService {
  private items: Menu[] = [...menus];
  private nextId = 11;

  findAll(shop: string | undefined, maxPrice: number | undefined, page: number, limit: number) {
    const filtered = this.items.filter((item) =>
      (!shop || item.shop === shop) && (maxPrice === undefined || item.price <= maxPrice),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((item) =>
      item.name.toLowerCase().includes(k) || item.shop.toLowerCase().includes(k),
    );
  }

  findOne(id: number): Menu {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) throw new NotFoundException(`ไม่พบเมนูรหัส ${id}`);
    return item;
  }

  create(dto: CreateMenuDto): Menu {
    this.validate(dto);
    const item: Menu = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: UpdateMenuDto): Menu {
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
    if (!forUpdate || value.shop !== undefined) {
      if (typeof value.shop !== 'string' || value.shop.length < 1 || value.shop.length > 60) {
        throw new BadRequestException('shop ต้องเป็นข้อความความยาว 1 ถึง 60 อักขระ');
      }
    }
    if (!forUpdate || value.category !== undefined) {
      if (typeof value.category !== 'string' || !CATEGORIES.includes(value.category)) {
        throw new BadRequestException(`category ต้องเป็นหนึ่งใน: ${CATEGORIES.join(', ')}`);
      }
    }
    if (!forUpdate || value.price !== undefined) {
      if (typeof value.price !== 'number' || !Number.isInteger(value.price) || value.price < 10 || value.price > 500) {
        throw new BadRequestException('price ต้องเป็นจำนวนเต็มตั้งแต่ 10 ถึง 500');
      }
    }
    if (!forUpdate || value.spicyLevel !== undefined) {
      if (typeof value.spicyLevel !== 'number' || !Number.isInteger(value.spicyLevel) || value.spicyLevel < 0 || value.spicyLevel > 5) {
        throw new BadRequestException('spicyLevel ต้องเป็นจำนวนเต็มตั้งแต่ 0 ถึง 5');
      }
    }
  }
}
