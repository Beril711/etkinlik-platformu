import { IsString, IsOptional, IsEmail, IsUUID, MinLength } from 'class-validator';

export class CreateContactMessageDto {
  @IsOptional() @IsString()
  name?: string;

  @IsOptional() @IsEmail({}, { message: 'Geçerli bir e-posta adresi girin' })
  email?: string;

  @IsOptional() @IsString()
  subject?: string;

  @IsString({ message: 'Mesaj metin olmalı' })
  @MinLength(1, { message: 'Mesaj boş olamaz' })
  message: string;

  @IsUUID('4', { message: 'Geçerli bir kurum seçin' })
  tenantId: string;

  @IsOptional() @IsUUID('4')
  eventId?: string;
}
