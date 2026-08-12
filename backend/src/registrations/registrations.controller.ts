import { Controller, Post, Get, Delete, Body, Param, Query, HttpCode, UseGuards } from '@nestjs/common';
import { RegistrationsService } from './registrations.service';
import { ParticipantType } from './registration.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';
import { CreateRegistrationDto, SendCertificateDto } from './dto';

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly service: RegistrationsService) {}

  /** Public — herkes kayıt olabilir */
  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateRegistrationDto) {
    return this.service.create(dto);
  }

  /** Admin — kenar panelden isim/mail/etkinlik girip manuel belge gönderme */
  @Post('send-certificate')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN, UserRole.EDITOR)
  sendCertificate(@Body() dto: SendCertificateDto) {
    return this.service.sendManualCertificate(dto);
  }

  /** Admin — etkinliğe ait kayıtları listele, opsiyonel filtre */
  @Get('event/:eventId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN, UserRole.EDITOR)
  findByEvent(
    @Param('eventId') eventId: string,
    @Query('type') participantType?: ParticipantType,
  ) {
    return this.service.findByEvent(eventId, participantType);
  }

  /** Admin — kayıt sayısı */
  @Get('event/:eventId/count')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN, UserRole.EDITOR)
  countByEvent(@Param('eventId') eventId: string) {
    return this.service.countByEvent(eventId);
  }

  /** Admin — kayıt sil */
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}