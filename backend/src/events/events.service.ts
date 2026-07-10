import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class EventsService extends BaseService<Event> {
  constructor(
    @InjectRepository(Event)
    private eventRepo: Repository<Event>,
  ) {
    super(eventRepo);
  }

  findByTenant(tenantId: string): Promise<Event[]> {
    return this.eventRepo.find({ where: { tenantId }, order: { startDate: 'DESC' } });
  }

  findPublished(tenantId: string): Promise<Event[]> {
    return this.eventRepo.find({ where: { tenantId, isPublished: true }, order: { startDate: 'DESC' } });
  }
}