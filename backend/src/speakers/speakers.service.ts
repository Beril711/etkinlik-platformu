import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Speaker } from './speaker.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class SpeakersService extends BaseService<Speaker> {
  constructor(
    @InjectRepository(Speaker)
    private speakerRepo: Repository<Speaker>,
  ) {
    super(speakerRepo);
  }

  findByEvent(eventId: string): Promise<Speaker[]> {
    return this.speakerRepo.find({ where: { eventId } });
  }
}