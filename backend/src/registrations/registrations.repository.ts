import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Registration, ParticipantType } from './registration.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class RegistrationsRepository extends BaseRepository<Registration> {
  constructor(@InjectRepository(Registration) repo: Repository<Registration>) {
    super(repo);
  }

  findByEmailAndEvent(email: string, eventId: string): Promise<Registration | null> {
    return this.repository.findOne({ where: { email, eventId } });
  }

  findByEvent(eventId: string, participantType?: ParticipantType): Promise<Registration[]> {
    const where: any = { eventId };
    if (participantType) where.participantType = participantType;
    return this.repository.find({ where, order: { createdAt: 'DESC' } });
  }

  countByEvent(eventId: string): Promise<number> {
    return this.repository.count({ where: { eventId } });
  }
}