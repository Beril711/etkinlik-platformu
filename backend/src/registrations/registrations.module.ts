import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Registration } from './registration.entity';
import { RegistrationsService } from './registrations.service';
import { RegistrationsRepository } from './registrations.repository';
import { RegistrationsController } from './registrations.controller';
import { MailModule } from '../mail/mail.module';
import { EventsModule } from '../events/events.module';
import { TenantsModule } from '../tenants/tenants.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Registration]),
    ConfigModule,
    MailModule,
    EventsModule,
    TenantsModule,
  ],
  controllers: [RegistrationsController],
  providers: [RegistrationsService, RegistrationsRepository],
  exports: [RegistrationsService],
})
export class RegistrationsModule {}