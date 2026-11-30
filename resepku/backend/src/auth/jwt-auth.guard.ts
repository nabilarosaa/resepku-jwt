import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

// GUARD: dijalankan sebelum controller. Tanpa token valid -> 401 Unauthorized.
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Header yang diharapkan: Authorization: Bearer <token>
    const header: string = request.headers['authorization'] || '';
    const [tipe, token] = header.split(' ');
    if (tipe !== 'Bearer' || !token) {
      throw new UnauthorizedException('Token tidak ditemukan');
    }

    try {
      request.user = await this.jwt.verifyAsync(token); // cek tanda tangan + kedaluwarsa
    } catch {
      throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
    }
    return true;
  }
}
