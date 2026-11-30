import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  // REGISTRASI: password di-hash dengan bcrypt sebelum disimpan ke database
  async register(dto: AuthDto) {
    const email = dto.email.trim().toLowerCase();

    const sudahAda = await this.prisma.user.findUnique({ where: { email } });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10); // 10 = salt rounds
    const user = await this.prisma.user.create({
      data: { email, password: passwordHash },
    });

    return { id: user.id, email: user.email }; // password tidak ikut dikembalikan
  }

  // LOGIN: cocokkan password dengan hash, kalau cocok terbitkan JWT
  async login(dto: AuthDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Pesan sengaja disamakan agar tidak membocorkan email mana yang terdaftar
    const cocok = user && (await bcrypt.compare(dto.password, user.password));
    if (!cocok) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { accessToken };
  }
}
