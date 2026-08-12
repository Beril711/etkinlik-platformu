import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Event } from '../events/event.entity';

export enum ParticipantType {
  STUDENT = 'student',
  ACADEMIC = 'academic',
  EXTERNAL = 'external',
}

@Entity('registrations')
export class Registration extends BaseEntity {
  @Column()
  fullName: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  organization: string;

  @Column({
    type: 'enum',
    enum: ParticipantType,
    default: ParticipantType.STUDENT,
  })
  participantType: ParticipantType;

  /** Etkinliğe özel esnek alanların cevapları: { fieldId: değer }. */
  @Column({ type: 'jsonb', nullable: true })
  customData: Record<string, any>;

  @ManyToOne(() => Event, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column()
  eventId: string;
}