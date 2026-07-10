import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Session } from './session.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class SessionsService extends BaseService<Session> {
  constructor(
    @InjectRepository(Session)
    private sessionRepo: Repository<Session>,
  ) {
    super(sessionRepo);
  }

  findByEvent(eventId: string): Promise<Session[]> {
    return this.sessionRepo.find({
      where: { eventId },
      relations: { speaker: true },
      order: { startTime: 'ASC', orderIndex: 'ASC' },
    });
  }
}