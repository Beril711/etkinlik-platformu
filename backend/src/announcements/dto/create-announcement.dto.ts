import { IsString, IsOptional, IsBoolean, IsDateString, IsUUID, MinLength } from 'class-validator';

export class CreateAnnouncementDto {
  @IsString({ message: 'Başlık metin olmalı' })
  @MinLength(2, { message: 'Başlık en az 2 karakter olmalı' })
  title: string;

  @IsString({ message: 'İçerik metin olmalı' })
  @MinLength(2, { message: 'İçerik en az 2 karakter olmalı' })
  content: string;

  @IsOptional() @IsBoolean()
  isPublished?: boolean;

  @IsOptional() @IsDateString()
  publishedAt?: string;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;
}