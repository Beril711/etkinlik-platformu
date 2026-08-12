import { Injectable, BadRequestException } from '@nestjs/common';
import { Registration, ParticipantType } from './registration.entity';
import { RegistrationsRepository } from './registrations.repository';
import { MailService, SendResult } from '../mail/mail.service';
import { EventsService } from '../events/events.service';
import { TenantsService } from '../tenants/tenants.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { SendCertificateDto } from './dto/send-certificate.dto';

const PARTICIPANT_TYPE_LABELS: Record<ParticipantType, string> = {
  [ParticipantType.STUDENT]: 'Öğrenci',
  [ParticipantType.ACADEMIC]: 'Akademisyen',
  [ParticipantType.EXTERNAL]: 'Dış Katılımcı',
};

@Injectable()
export class RegistrationsService {
  constructor(
    private readonly registrationsRepository: RegistrationsRepository,
    private readonly mailService: MailService,
    private readonly eventsService: EventsService,
    private readonly tenantsService: TenantsService,
  ) {}

  async create(data: CreateRegistrationDto): Promise<Registration> {
    // NOT: Test aşamasında aynı mail ile tekrar kayıt/gönderim yapılabilsin diye
    // çift kayıt kontrolü geçici olarak kaldırıldı. Teşekkür mail'i sorunsuz
    // çalıştığında bu kontrolü geri eklemek için aşağıdaki yorumlu bloğu aç.
    //
    // const existing = await this.registrationsRepository.findByEmailAndEvent(data.email, data.eventId);
    // if (existing) {
    //   throw new ConflictException('Bu e-posta adresi ile zaten kayıt yapılmış.');
    // }

    const saved = await this.registrationsRepository.create(data as any);

    // Etkinliğin gerçek adını/tarihini ve kurum bilgisini veritabanından çekip
    // mail her seferinde kayıt yapılan etkinliğe göre uyarlanır.
    const event = await this.eventsService.findOne(data.eventId);
    const tenant = await this.tenantsService.findOne(event.tenantId);

    await this.mailService.sendCertificateEmail({
      to: data.email,
      participantName: data.fullName,
      eventName: event.title,
      eventDate: this.mailService.formatEventDate(event.startDate),
      tenantName: tenant.name,
      contactEmail: tenant.contactEmail,
    });

    return saved;
  }

  /**
   * Admin panelden manuel belge gönderimi. Kayıt tablosuna satır eklemez,
   * sadece isim/mail/etkinlik bilgisiyle doldurulmuş belgeyi gönderir.
   */
  async sendManualCertificate(data: SendCertificateDto): Promise<SendResult> {
    if (!data.fullName || !data.email || !data.eventId) {
      throw new BadRequestException('Ad soyad, e-posta ve etkinlik seçimi zorunludur.');
    }

    const event = await this.eventsService.findOne(data.eventId);
    const tenant = await this.tenantsService.findOne(event.tenantId);

    return this.mailService.sendCertificateEmail({
      to: data.email,
      participantName: data.fullName,
      eventName: event.title,
      eventDate: this.mailService.formatEventDate(event.startDate),
      tenantName: tenant.name,
      contactEmail: tenant.contactEmail,
      organizerName: data.organizerName,
      organizerTitle: data.organizerTitle,
    });
  }

  findByEvent(eventId: string, participantType?: ParticipantType): Promise<Registration[]> {
    return this.registrationsRepository.findByEvent(eventId, participantType);
  }

  countByEvent(eventId: string): Promise<number> {
    return this.registrationsRepository.countByEvent(eventId);
  }

  async remove(id: string): Promise<void> {
    await this.registrationsRepository.deleteById(id);
  }

  static participantTypeLabel(type: ParticipantType): string {
    return PARTICIPANT_TYPE_LABELS[type] ?? type;
  }
}