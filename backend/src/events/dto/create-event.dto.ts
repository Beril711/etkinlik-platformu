import { IsString, IsOptional, IsBoolean, IsDateString, IsUUID, IsArray, MinLength } from 'class-validator';

export class CreateEventDto {
  @IsString({ message: 'Başlık metin olmalı' })
  @MinLength(2, { message: 'Başlık en az 2 karakter olmalı' })
  title: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsString()
  heroImage?: string;

  @IsDateString({}, { message: 'Geçerli bir başlangıç tarihi girin' })
  startDate: string;

  @IsDateString({}, { message: 'Geçerli bir bitiş tarihi girin' })
  endDate: string;

  @IsOptional() @IsString()
  venue?: string;

  @IsOptional() @IsString()
  venueAddress?: string;

  @IsOptional() @IsString()
  venueMapUrl?: string;

  @IsOptional() @IsBoolean()
  isActive?: boolean;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsString()
  registrationUrl?: string;

  @IsOptional() @IsArray()
  customFields?: any[];

  // Genelde req.user.tenantId'den otomatik dolduruluyor; superuser isterse
  // farklı bir tenant için de etkinlik oluşturabilsin diye opsiyonel bırakıldı.
  @IsOptional() @IsUUID('4', { message: 'Geçerli bir tenant seçin' })
  tenantId?: string;
}