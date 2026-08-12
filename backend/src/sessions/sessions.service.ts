import { Injectable } from '@nestjs/common';
import { Session } from './session.entity';
import { BaseService } from '../base/base.service';
import { SessionsRepository } from './sessions.repository';

@Injectable()
export class SessionsService extends BaseService<Session> {
  constructor(private readonly sessionsRepository: SessionsRepository) {
    super(sessionsRepository);
  }

  findByEvent(eventId: string): Promise<Session[]> {
    return this.sessionsRepository.findByEvent(eventId);
  }
}