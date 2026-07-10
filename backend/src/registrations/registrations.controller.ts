import { Controller, Post, Get, Delete, Body, Param, Query, HttpCode, UseGuards } from '@nestjs/common';
import { RegistrationsService } from './registrations.service';
import { ParticipantType } from './registration.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/user.entity';

@Controller('registrations')
export class RegistrationsController {
  constructor(private readonly service: RegistrationsService) {}

  /** Public — herkes kayıt olabilir */
  @Post()
  @HttpCode(201)
  create(@Body() body: {
    fullName: string;
    email: string;
    phone?: string;
    organization?: string;
    participantType?: ParticipantType;
    eventId: string;
    eventTitle?: string;
  }) {
    return this.service.create(body);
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