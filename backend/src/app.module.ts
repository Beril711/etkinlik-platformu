import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tenant } from './tenants/tenant.entity';
import { Event } from './events/event.entity';
import { User } from './users/user.entity';
import { Session } from './sessions/session.entity';
import { Speaker } from './speakers/speaker.entity';
import { Sponsor } from './sponsors/sponsor.entity';
import { Announcement } from './announcements/announcement.entity';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TenantsModule } from './tenants/tenants.module';
import { EventsModule } from './events/events.module';
import { SessionsModule } from './sessions/sessions.module';
import { SpeakersModule } from './speakers/speakers.module';
import { SponsorsModule } from './sponsors/sponsors.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { UploadsModule } from './uploads/uploads.module';
import { RegistrationsModule } from './registrations/registrations.module';
import { Registration } from './registrations/registration.entity';
import { ContactMessagesModule } from './contact-messages/contact-messages.module';
import { ContactMessage } from './contact-messages/contact-message.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get('DB_USER', 'etkinlik_user'),
        password: config.get('DB_PASS', 'etkinlik_pass'),
        database: config.get('DB_NAME', 'etkinlik_db'),
        entities: [Tenant, Event, User, Session, Speaker, Sponsor, Announcement, Registration, ContactMessage],
        synchronize: true, // sadece development'ta, prod'da migration kullanacağız
        logging: false,
      }),
    }),
    AuthModule,
    UsersModule,
    TenantsModule,
    EventsModule,
    SessionsModule,
    SpeakersModule,
    SponsorsModule,
    AnnouncementsModule,
    UploadsModule,
    RegistrationsModule,
    ContactMessagesModule
  ],
})
export class AppModule {}