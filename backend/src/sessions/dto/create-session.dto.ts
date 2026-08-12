import { IsString, IsOptional, IsDateString, IsInt, IsUUID, IsArray, MinLength } from 'class-validator';

export class CreateSessionDto {
  @IsString({ message: 'Başlık metin olmalı' })
  @MinLength(2, { message: 'Başlık en az 2 karakter olmalı' })
  title: string;

  @IsOptional() @IsString()
  description?: string;

  @IsDateString({}, { message: 'Geçerli bir başlangıç saati girin' })
  startTime: string;

  @IsDateString({}, { message: 'Geçerli bir bitiş saati girin' })
  endTime: string;

  @IsOptional() @IsString()
  hall?: string;

  @IsOptional() @IsInt({ message: 'Sıra numarası tam sayı olmalı' })
  orderIndex?: number;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;

  @IsOptional() @IsUUID('4', { message: 'Geçerli bir konuşmacı seçin' })
  speakerId?: string;

  @IsOptional() @IsArray()
  speakerIds?: string[];
}