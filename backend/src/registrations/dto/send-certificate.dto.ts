import { IsString, IsEmail, IsOptional, IsUUID, MinLength } from 'class-validator';

export class SendCertificateDto {
  @IsString({ message: 'Ad soyad metin olmalı' })
  @MinLength(2, { message: 'Ad soyad en az 2 karakter olmalı' })
  fullName: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  email: string;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;

  @IsOptional() @IsString()
  organizerName?: string;

  @IsOptional() @IsString()
  organizerTitle?: string;
}