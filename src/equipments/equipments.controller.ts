import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { EquipmentsService } from './equipments.service.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { UpdateEquipmentDto } from './dto/update-equipment.dto.js';

const MAX_LIMIT = 50;

@Controller({ path: 'equipments', version: '1' })
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}

  @Get()
  findAll(@Query('type') type?: string, @Query('status') status?: string,
    @Query('page') page = '1', @Query('limit') limit = '10') {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
      throw new BadRequestException('page ต้องเป็นจำนวนเต็มตั้งแต่ 1 ขึ้นไป');
    }
    if (!Number.isInteger(limitNumber) || limitNumber < 1 || limitNumber > MAX_LIMIT) {
      throw new BadRequestException(`limit ต้องเป็นจำนวนเต็มระหว่าง 1 ถึง ${MAX_LIMIT}`);
    }
    return this.service.findAll(type, status, pageNumber, limitNumber);
  }

  @Get('search')
  search(@Query('q') q?: string) {
    if (!q || q.trim() === '') throw new BadRequestException('ต้องระบุคำค้น q ใน Query String');
    return { data: this.service.search(q) };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateEquipmentDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEquipmentDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): void {
    this.service.remove(id);
  }
}
