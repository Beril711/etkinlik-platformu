import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { generateCertificateBuffer } from './certificate-image';

export interface SendCertificateParams {
  to: string;
  participantName: string;
  eventName: string;
  eventDate: string;
  tenantName: string;
  contactEmail?: string;
  organizerName?: string;
  organizerTitle?: string;
}

export interface SendResult {
  sent: boolean;
  reason?: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('MAIL_HOST', 'smtp.gmail.com'),
      port: this.config.get<number>('MAIL_PORT', 587),
      secure: false,
      auth: {
        user: this.config.get<string>('MAIL_USER', ''),
        pass: this.config.get<string>('MAIL_PASS', ''),
      },
    });
  }

  isConfigured(): boolean {
    return !!this.config.get<string>('MAIL_USER', '');
  }

  /** Tarihi "15 Ekim 2026" formatında Türkçe olarak biçimlendirir */
  formatEventDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /**
   * "beril keser" -> "Beril KESER" — ad(lar) baş harf büyük diğerleri küçük,
   * soyad (son kelime) tamamen büyük yazılır. Türkçe İ/ı kurallarına uygun
   * olması için toLocaleUpperCase/toLocaleLowerCase 'tr-TR' locale'i ile kullanılır.
   */
  private formatParticipantName(rawName: string): string {
    const words = rawName.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return rawName;

    const capitalize = (w: string) =>
      w.charAt(0).toLocaleUpperCase('tr-TR') + w.slice(1).toLocaleLowerCase('tr-TR');

    if (words.length === 1) {
      return capitalize(words[0]);
    }

    const surname = words[words.length - 1].toLocaleUpperCase('tr-TR');
    const givenNames = words.slice(0, -1).map(capitalize);
    return [...givenNames, surname].join(' ');
  }

  async sendCertificateEmail(params: SendCertificateParams): Promise<SendResult> {
    const mailUser = this.config.get<string>('MAIL_USER', '');

    if (!mailUser) {
      this.logger.warn(`MAIL_USER tanımlı değil, mail gönderilmedi: ${params.to}`);
      return { sent: false, reason: '.env dosyasında MAIL_USER / MAIL_PASS tanımlı değil' };
    }

    const organizerName = params.organizerName || params.tenantName;
    const organizerTitle = params.organizerTitle || 'Etkinlik Ekibi';
    const formattedName = this.formatParticipantName(params.participantName);

    let certificateBuffer: Buffer;
    try {
      certificateBuffer = await generateCertificateBuffer({
        participantName: formattedName,
        eventName: params.eventName,
        eventDate: params.eventDate,
        organizerName,
        organizerTitle,
      });
    } catch (err) {
      this.logger.error('Belge görseli oluşturulamadı', err as Error);
      return { sent: false, reason: 'Belge görseli oluşturulurken bir hata oluştu' };
    }

    const html = this.buildEmailWrapper(params.eventName, params.tenantName, params.contactEmail || mailUser);

    try {
      await this.transporter.sendMail({
        from: `"${params.tenantName}" <${mailUser}>`,
        to: params.to,
        subject: `Kaydınız Alındı — ${params.eventName}`,
        html,
        attachments: [
          {
            // Mail gövdesinde görünen, gömülü (inline) belge görseli
            filename: 'belge.png',
            content: certificateBuffer,
            cid: 'tesekkur-belgesi',
          },
          {
            // Kullanıcının ayrıca indirebileceği gerçek dosya eki
            filename: `Tesekkur-Belgesi-${formattedName.replace(/\s+/g, '-')}.png`,
            content: certificateBuffer,
          },
        ],
      });
      return { sent: true };
    } catch (err) {
      this.logger.error(`Mail gönderilemedi: ${params.to}`, err as Error);
      return { sent: false, reason: 'Mail gönderilirken bir hata oluştu' };
    }
  }

  private buildEmailWrapper(eventName: string, tenantName: string, contactEmail: string): string {
    return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"></head>
<body style="margin:0; padding:0; background-color:#EFEAE1; font-family: Georgia, 'Times New Roman', serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#EFEAE1;">
    <tr>
      <td align="center" style="padding: 32px 12px;">
        <table role="presentation" width="700" cellpadding="0" cellspacing="0" style="width:700px; max-width:100%;">
          <tr>
            <td align="center" style="padding-bottom: 20px;">
              <img src="cid:tesekkur-belgesi" alt="Teşekkür Belgesi" width="700" style="width:100%; max-width:700px; height:auto; display:block; border:0;" />
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 8px 20px 24px 20px;">
              <p style="margin:0; font-size:12px; line-height:1.7; color:#9A9A9A; font-family: Arial, Helvetica, sans-serif;">
                Bu e-posta ${tenantName} tarafından, ${eventName} etkinliğine yaptığınız kayıt üzerine otomatik olarak gönderilmiştir.<br>
                Belgenizi bu e-postaya ek olarak da indirebilirsiniz.<br>
                Sorularınız için: <a href="mailto:${contactEmail}" style="color:#6B1622;">${contactEmail}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }
}