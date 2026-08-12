import { Injectable } from '@nestjs/common';
import { Sponsor } from './sponsor.entity';
import { BaseService } from '../base/base.service';
import { SponsorsRepository } from './sponsors.repository';

@Injectable()
export class SponsorsService extends BaseService<Sponsor> {
  constructor(private readonly sponsorsRepository: SponsorsRepository) {
    super(sponsorsRepository);
  }

  findByEvent(eventId: string): Promise<Sponsor[]> {
    return this.sponsorsRepository.findByEvent(eventId);
  }
}