import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Booking, bookings } from './bookings.data.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';

const ROOMS = ['R301', 'R302', 'R401', 'R402'];

@Injectable()
export class BookingsService {
  private items: Booking[] = [...bookings];
  private nextId = 11;

  findAll(room: string | undefined, date: string | undefined, page: number, limit: number) {
    if (room && !ROOMS.includes(room)) {
      throw new BadRequestException(`room ต้องเป็นหนึ่งใน: ${ROOMS.join(', ')}`);
    }
    if (date && !this.isValidDate(date)) {
      throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
    }
    const filtered = this.items.filter((item) =>
      (!room || item.room === room) && (!date || item.date === date),
    );
    const start = (page - 1) * limit;
    return {
      data: filtered.slice(start, start + limit),
      meta: { page, limit, total: filtered.length, totalPages: Math.ceil(filtered.length / limit) },
    };
  }

  search(keyword: string) {
    const k = keyword.toLowerCase();
    return this.items.filter((item) => item.bookedBy.toLowerCase().includes(k));
  }

  findOne(id: number): Booking {
    const item = this.items.find((entry) => entry.id === id);
    if (!item) throw new NotFoundException(`ไม่พบการจองรหัส ${id}`);
    return item;
  }

  create(dto: CreateBookingDto): Booking {
    this.validate(dto);
    const item: Booking = { id: this.nextId++, ...dto };
    this.items.push(item);
    return item;
  }

  update(id: number, changes: UpdateBookingDto): Booking {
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
    if (!forUpdate || value.room !== undefined) {
      if (typeof value.room !== 'string' || !ROOMS.includes(value.room)) {
        throw new BadRequestException(`room ต้องเป็นหนึ่งใน: ${ROOMS.join(', ')}`);
      }
    }
    if (!forUpdate || value.bookedBy !== undefined) {
      if (typeof value.bookedBy !== 'string' || value.bookedBy.length < 1 || value.bookedBy.length > 80) {
        throw new BadRequestException('bookedBy ต้องเป็นข้อความความยาว 1 ถึง 80 อักขระ');
      }
    }
    if (!forUpdate || value.date !== undefined) {
      if (typeof value.date !== 'string' || !this.isValidDate(value.date)) {
        throw new BadRequestException('date ต้องอยู่ในรูปแบบ YYYY-MM-DD');
      }
    }
    if (!forUpdate || value.startHour !== undefined) {
      if (typeof value.startHour !== 'number' || !Number.isInteger(value.startHour) || value.startHour < 8 || value.startHour > 18) {
        throw new BadRequestException('startHour ต้องเป็นจำนวนเต็มตั้งแต่ 8 ถึง 18');
      }
    }
    if (!forUpdate || value.hours !== undefined) {
      if (typeof value.hours !== 'number' || !Number.isInteger(value.hours) || value.hours < 1 || value.hours > 4) {
        throw new BadRequestException('hours ต้องเป็นจำนวนเต็มตั้งแต่ 1 ถึง 4');
      }
    }
  }

  private isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }
}
