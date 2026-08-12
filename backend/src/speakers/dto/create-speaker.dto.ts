import { IsString, IsOptional, IsUUID, MinLength } from 'class-validator';

export class CreateSpeakerDto {
  @IsString({ message: 'Ad soyad metin olmalı' })
  @MinLength(2, { message: 'Ad soyad en az 2 karakter olmalı' })
  fullName: string;

  @IsOptional() @IsString()
  title?: string;

  @IsOptional() @IsString()
  bio?: string;

  @IsOptional() @IsString()
  photo?: string;

  @IsOptional() @IsString()
  linkedin?: string;

  @IsOptional() @IsString()
  twitter?: string;

  @IsOptional() @IsString()
  website?: string;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;
}