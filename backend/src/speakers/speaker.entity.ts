import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Event } from '../events/event.entity';

@Entity('speakers')
export class Speaker extends BaseEntity {
  @Column()
  fullName: string;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  bio: string;

  @Column({ nullable: true })
  photo: string;

  @Column({ nullable: true })
  linkedin: string;

  @Column({ nullable: true })
  twitter: string;

  @Column({ nullable: true })
  website: string;

  @ManyToOne(() => Event, (event) => event.speakers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column()
  eventId: string;
}