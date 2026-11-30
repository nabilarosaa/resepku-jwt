import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ResepService } from './resep.service';
import { CreateResepDto } from './dto/create-resep.dto';
import { UpdateResepDto } from './dto/update-resep.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

// Semua endpoint /resep diproteksi: wajib kirim header Authorization: Bearer <token>
@UseGuards(JwtAuthGuard)
@Controller('resep')
export class ResepController {
  // Service diterima lewat dependency injection (bukan new ResepService())
  constructor(private readonly resepService: ResepService) {}

  @Post()
  create(@Body() createResepDto: CreateResepDto) {
    return this.resepService.create(createResepDto);
  }

  @Get()
  findAll() {
    return this.resepService.findAll();
  }

  // (Opsional) GET /resep/statistik -- harus di atas ':id' supaya tidak dianggap id
  @Get('statistik')
  statistik() {
    return this.resepService.statistik();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.resepService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateResepDto: UpdateResepDto) {
    return this.resepService.update(id, updateResepDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.resepService.remove(id);
  }
}
