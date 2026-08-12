import { IsString, IsEmail, IsOptional, IsEnum, IsUUID, MinLength } from 'class-validator';
import { UserRole } from '../user.entity';

export class CreateUserDto {
  @IsString({ message: 'Ad soyad metin olmalı' })
  @MinLength(2, { message: 'Ad soyad en az 2 karakter olmalı' })
  fullName: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  email: string;

  @IsString()
  @MinLength(6, { message: 'Şifre en az 6 karakter olmalı' })
  password: string;

  @IsOptional() @IsEnum(UserRole, { message: 'Geçerli bir rol seçin' })
  role?: UserRole;

  @IsOptional() @IsUUID('4', { message: 'Geçerli bir tenant seçin' })
  tenantId?: string;
}