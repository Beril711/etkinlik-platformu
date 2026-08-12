import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Tenant } from '../tenants/tenant.entity';
import { Session } from '../sessions/session.entity';
import { Speaker } from '../speakers/speaker.entity';
import { Sponsor } from '../sponsors/sponsor.entity';
import { Announcement } from '../announcements/announcement.entity';

/** Kayıt formunda etkinlik sahibinin tanımladığı ek/esnek alan. */
export interface CustomFieldDef {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'email' | 'phone' | 'select' | 'checkbox';
  required: boolean;
  options?: string[]; // yalnızca type === 'select'
  placeholder?: string;
}

@Entity('events')
export class Event extends BaseEntity {
  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  heroImage: string;

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp' })
  endDate: Date;

  @Column({ nullable: true })
  venue: string;

  @Column({ nullable: true })
  venueAddress: string;

  @Column({ nullable: true })
  venueMapUrl: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  isPublished: boolean;

  @Column({ nullable: true })
  registrationUrl: string;

  /** Kayıt formuna eklenen esnek alanlar (etkinlik sahibi tanımlar). */
  @Column({ type: 'jsonb', nullable: true })
  customFields: CustomFieldDef[];

  @ManyToOne(() => Tenant, (tenant) => tenant.events, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;

  @Column()
  tenantId: string;

  @OneToMany(() => Session, (session) => session.event)
  sessions: Session[];

  @OneToMany(() => Speaker, (speaker) => speaker.event)
  speakers: Speaker[];

  @OneToMany(() => Sponsor, (sponsor) => sponsor.event)
  sponsors: Sponsor[];

  @OneToMany(() => Announcement, (announcement) => announcement.event)
  announcements: Announcement[];
}