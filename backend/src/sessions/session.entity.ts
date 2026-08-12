import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Event } from '../events/event.entity';
import { Speaker } from '../speakers/speaker.entity';

@Entity('sessions')
export class Session extends BaseEntity {
  @Column()
  title: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'timestamp' })
  startTime: Date;

  @Column({ type: 'timestamp' })
  endTime: Date;

  @Column({ nullable: true })
  hall: string;

  @Column({ default: 0 })
  orderIndex: number;

  @ManyToOne(() => Event, (event) => event.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column()
  eventId: string;

  @ManyToOne(() => Speaker, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'speakerId' })
  speaker: Speaker;

  /** Eski tek-konuşmacı alanı (geriye dönük uyumluluk için korunuyor). */
  @Column({ nullable: true })
  speakerId: string;

  /** Bir oturuma birden fazla konuşmacı atanabilir. */
  @Column({ type: 'jsonb', nullable: true })
  speakerIds: string[];
}