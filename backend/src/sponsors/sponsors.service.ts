import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sponsor } from './sponsor.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class SponsorsService extends BaseService<Sponsor> {
  constructor(
    @InjectRepository(Sponsor)
    private sponsorRepo: Repository<Sponsor>,
  ) {
    super(sponsorRepo);
  }

  findByEvent(eventId: string): Promise<Sponsor[]> {
    return this.sponsorRepo.find({ where: { eventId }, order: { level: 'ASC' } });
  }
}