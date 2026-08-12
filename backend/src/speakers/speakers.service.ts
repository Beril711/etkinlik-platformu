import { Injectable } from '@nestjs/common';
import { Speaker } from './speaker.entity';
import { BaseService } from '../base/base.service';
import { SpeakersRepository } from './speakers.repository';

@Injectable()
export class SpeakersService extends BaseService<Speaker> {
  constructor(private readonly speakersRepository: SpeakersRepository) {
    super(speakersRepository);
  }

  findByEvent(eventId: string): Promise<Speaker[]> {
    return this.speakersRepository.findByEvent(eventId);
  }
}