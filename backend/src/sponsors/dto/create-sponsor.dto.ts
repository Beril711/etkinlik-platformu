import { IsString, IsOptional, IsEnum, IsUUID, MinLength } from 'class-validator';
import { SponsorLevel } from '../sponsor.entity';

export class CreateSponsorDto {
  @IsString({ message: 'İsim metin olmalı' })
  @MinLength(2, { message: 'İsim en az 2 karakter olmalı' })
  name: string;

  @IsOptional() @IsString()
  logo?: string;

  @IsOptional() @IsEnum(SponsorLevel, { message: 'Geçerli bir sponsor seviyesi seçin' })
  level?: SponsorLevel;

  @IsOptional() @IsString()
  website?: string;

  @IsUUID('4', { message: 'Geçerli bir etkinlik seçin' })
  eventId: string;
}