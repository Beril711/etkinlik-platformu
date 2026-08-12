import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../base/base.entity';

/**
 * Public iletişim/şikayet formundan gelen mesajlar. Üniversite e-posta altyapısı
 * (VPN/SMTP) hazır olana kadar mesajlar buraya düşer, admin panelde "Şikayetler"
 * başlığı altında görüntülenir.
 */
@Entity('contact_messages')
export class ContactMessage extends BaseEntity {
  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  subject: string;

  @Column({ type: 'text' })
  message: string;

  @Column({ default: false })
  isRead: boolean;

  @Column()
  tenantId: string;

  @Column({ nullable: true })
  eventId: string;
}
