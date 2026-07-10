import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Registration, ParticipantType } from './registration.entity';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class RegistrationsService {
  private transporter: nodemailer.Transporter;

  constructor(
    @InjectRepository(Registration)
    private readonly repo: Repository<Registration>,
    private readonly config: ConfigService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get('MAIL_HOST', 'smtp.gmail.com'),
      port: this.config.get<number>('MAIL_PORT', 587),
      secure: false,
      auth: {
        user: this.config.get('MAIL_USER', ''),
        pass: this.config.get('MAIL_PASS', ''),
      },
    });
  }

  async create(data: {
    fullName: string;
    email: string;
    phone?: string;
    organization?: string;
    participantType?: ParticipantType;
    eventId: string;
    eventTitle?: string;
  }): Promise<Registration> {
    const existing = await this.repo.findOne({
      where: { email: data.email, eventId: data.eventId },
    });
    if (existing) {
      throw new ConflictException('Bu e-posta adresi ile zaten kayıt yapılmış.');
    }

    const { eventTitle, ...registrationData } = data;
    const registration = this.repo.create(registrationData);
    const saved = await this.repo.save(registration);

    // Mail gönder
    await this.sendConfirmationEmail(data.email, data.fullName, eventTitle || 'Etkinlik');

    return saved;
  }

  private async sendConfirmationEmail(
    to: string,
    fullName: string,
    eventTitle: string,
  ): Promise<void> {
    const mailUser = this.config.get('MAIL_USER', '');
    if (!mailUser) return; // Mail ayarı yoksa geç

    try {
      await this.transporter.sendMail({
        from: `"${eventTitle}" <${mailUser}>`,
        to,
        subject: `Kayıt Onayı — ${eventTitle}`,
        html: `
          <!DOCTYPE html>
          <html lang="tr">
          <head><meta charset="UTF-8"></head>
          <body style="margin:0;padding:0;background:#F3F0E8;font-family:'Georgia',serif;">
            <div style="max-width:560px;margin:40px auto;background:#FBFAF5;border:1px solid #DED8CC;">
              <div style="background:#1B1916;padding:32px;text-align:center;">
                <h1 style="margin:0;color:#F3F0E8;font-size:1.8rem;font-weight:600;">${eventTitle}</h1>
              </div>
              <div style="padding:40px;">
                <p style="color:#1B1916;font-size:1.1rem;margin:0 0 16px;">Sayın <strong>${fullName}</strong>,</p>
                <p style="color:#57524B;line-height:1.7;margin:0 0 24px;">
                  <strong>${eventTitle}</strong> etkinliğine kaydınız başarıyla alınmıştır. 
                  Sizi aramızda görmekten mutluluk duyacağız.
                </p>
                <div style="border-left:3px solid #6B1622;padding:16px 20px;background:#F0E4E2;margin:24px 0;">
                  <p style="margin:0;color:#4E0F18;font-size:0.9rem;">
                    Etkinlik günü bu e-postayı yanınızda bulundurmanızı öneririz.
                  </p>
                </div>
                <p style="color:#57524B;line-height:1.7;margin:24px 0 0;">
                  Sorularınız için bizimle iletişime geçebilirsiniz.
                </p>
              </div>
              <div style="border-top:1px solid #DED8CC;padding:20px;text-align:center;">
                <p style="margin:0;color:#B4ADA2;font-size:0.78rem;letter-spacing:0.1em;">
                  © ${new Date().getFullYear()} ${eventTitle} · Etkinlik Platformu
                </p>
              </div>
            </div>
          </body>
          </html>
        `,
      });
    } catch (err) {
      console.error('Mail gönderilemedi:', err);
      // Mail hatası kayıt işlemini engellemez
    }
  }

  async findByEvent(eventId: string, participantType?: ParticipantType): Promise<Registration[]> {
    const where: any = { eventId };
    if (participantType) where.participantType = participantType;
    return this.repo.find({ where, order: { createdAt: 'DESC' } });
  }

  async countByEvent(eventId: string): Promise<number> {
    return this.repo.count({ where: { eventId } });
  }

  async remove(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}