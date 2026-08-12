import { Injectable, NotFoundException } from '@nestjs/common';
import { Event } from './event.entity';
import { BaseService } from '../base/base.service';
import { EventsRepository } from './events.repository';

@Injectable()
export class EventsService extends BaseService<Event> {
  constructor(private readonly eventsRepository: EventsRepository) {
    super(eventsRepository);
  }

  findByTenant(tenantId: string): Promise<Event[]> {
    return this.eventsRepository.findByTenant(tenantId);
  }

  findPublished(tenantId: string): Promise<Event[]> {
    return this.eventsRepository.findPublished(tenantId);
  }

  async publishExclusive(id: string): Promise<Event> {
    const event = await this.findOne(id);
    const updated = await this.eventsRepository.publishExclusive(id, event.tenantId);
    if (!updated) throw new NotFoundException(`Kayıt bulunamadı: ${id}`);
    return updated;
  }
}