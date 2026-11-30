import { IsEmail, IsString, MinLength } from 'class-validator';

// Dipakai untuk register dan login
export class AuthDto {
  @IsEmail({}, { message: 'Format email tidak valid' })
  email: string;

  @IsString({ message: 'Password harus berupa teks' })
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password: string;
}
