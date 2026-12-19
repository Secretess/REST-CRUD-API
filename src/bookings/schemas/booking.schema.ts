import { z } from 'zod';

export const BookingRoomSchema = z.enum(['R301', 'R302', 'R401', 'R402']);

export const DateStringSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'วันที่ต้องอยู่ในรูปแบบ YYYY-MM-DD')
  .refine((value) => {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year
      && date.getUTCMonth() === month - 1
      && date.getUTCDate() === day;
  }, 'ไม่มีวันที่นี้อยู่จริงในปฏิทิน');

const BookingBaseSchema = z.object({
  room: BookingRoomSchema,
  bookedBy: z.string().trim().min(1).max(80),
  date: DateStringSchema,
  startHour: z.number().int().min(8).max(18),
  hours: z.number().int().min(1).max(4),
});

export const CreateBookingSchema = BookingBaseSchema.refine((data) =>
  data.startHour + data.hours <= 20, {
  message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
  path: ['hours'],
});

export const UpdateBookingSchema = BookingBaseSchema.partial().strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'ต้องระบุข้อมูลที่ต้องการแก้ไขอย่างน้อย 1 เขตข้อมูล',
  }).refine((data) =>
    data.startHour === undefined
    || data.hours === undefined
    || data.startHour + data.hours <= 20, {
    message: 'เวลาสิ้นสุดการจองต้องไม่เกิน 20 นาฬิกา',
    path: ['hours'],
  });

export const QueryBookingsSchema = z.object({
  room: BookingRoomSchema.optional(),
  date: DateStringSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SearchBookingsSchema = z.object({
  q: z.string({ error: 'ต้องระบุคำค้น q ใน Query String' })
    .trim().min(1, 'ต้องระบุคำค้น q ใน Query String'),
});

export type CreateBookingDto = z.infer<typeof CreateBookingSchema>;
export type UpdateBookingDto = z.infer<typeof UpdateBookingSchema>;
