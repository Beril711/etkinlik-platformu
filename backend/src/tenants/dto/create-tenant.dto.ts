import { IsString, IsOptional, IsBoolean, IsEmail, MinLength } from 'class-validator';

export class CreateTenantDto {
  @IsString({ message: 'slug metin olmalı' })
  @MinLength(2, { message: 'slug en az 2 karakter olmalı' })
  slug: string;

  @IsString({ message: 'İsim metin olmalı' })
  @MinLength(2, { message: 'İsim en az 2 karakter olmalı' })
  name: string;

  @IsOptional() @IsString()
  logo?: string;

  @IsOptional() @IsString()
  primaryColor?: string;

  @IsOptional() @IsString()
  website?: string;

  @IsOptional() @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  contactEmail?: string;

  @IsOptional() @IsString()
  instagram?: string;

  @IsOptional() @IsString()
  twitter?: string;

  @IsOptional() @IsString()
  facebook?: string;

  @IsOptional() @IsString()
  linkedin?: string;

  @IsOptional() @IsString()
  youtube?: string;

  @IsOptional() @IsBoolean()
  isActive?: boolean;
}