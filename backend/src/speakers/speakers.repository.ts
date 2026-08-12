import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Speaker } from './speaker.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class SpeakersRepository extends BaseRepository<Speaker> {
  constructor(@InjectRepository(Speaker) repo: Repository<Speaker>) {
    super(repo);
  }

  findByEvent(eventId: string): Promise<Speaker[]> {
    return this.repository.find({ where: { eventId } });
  }
}