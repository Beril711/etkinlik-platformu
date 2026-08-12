import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './session.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class SessionsRepository extends BaseRepository<Session> {
  constructor(@InjectRepository(Session) repo: Repository<Session>) {
    super(repo);
  }

  findByEvent(eventId: string): Promise<Session[]> {
    return this.repository.find({
      where: { eventId },
      relations: { speaker: true },
      order: { startTime: 'ASC', orderIndex: 'ASC' },
    });
  }
}