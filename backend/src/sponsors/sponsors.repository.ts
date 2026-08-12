import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sponsor } from './sponsor.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class SponsorsRepository extends BaseRepository<Sponsor> {
  constructor(@InjectRepository(Sponsor) repo: Repository<Sponsor>) {
    super(repo);
  }

  findByEvent(eventId: string): Promise<Sponsor[]> {
    return this.repository.find({ where: { eventId }, order: { level: 'ASC' } });
  }
}