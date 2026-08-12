import { IsString, IsEmail, IsOptional, IsEnum, IsUUID, IsObject, MinLength } from 'class-validator';
import { ParticipantType } from '../registration.entity';

export class CreateRegistrationDto {
  @IsString({ message: 'Ad soyad metin olmalı' })
  @MinLength(2, { message: 'Ad soyad en az 2 karakter olmalı' })
  fullName: string;

  @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  email: string;

  @IsOptional() @IsString()
  phone?: string;

  @IsOptional() @IsString()
  organization?: string;

  @IsOptional() @IsEnum(ParticipantType, { message: 'Geçerli bir katılımcı tipi seçin' })
  participantType?: ParticipantType;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;

  @IsOptional() @IsObject()
  customData?: Record<string, any>;
}