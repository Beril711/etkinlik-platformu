import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Event } from '../events/event.entity';

export enum SponsorLevel {
  MAIN = 'main',
  SUPPORT = 'support',
  MEDIA = 'media',
}

@Entity('sponsors')
export class Sponsor extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ type: 'enum', enum: SponsorLevel, default: SponsorLevel.SUPPORT })
  level: SponsorLevel;

  @Column({ nullable: true })
  website: string;

  @ManyToOne(() => Event, (event) => event.sponsors, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column()
  eventId: string;
}