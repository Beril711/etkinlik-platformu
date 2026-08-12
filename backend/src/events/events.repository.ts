import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Event } from './event.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class EventsRepository extends BaseRepository<Event> {
  constructor(@InjectRepository(Event) repo: Repository<Event>) {
    super(repo);
  }

  findByTenant(tenantId: string): Promise<Event[]> {
    return this.repository.find({ where: { tenantId }, order: { startDate: 'DESC' } });
  }

  findPublished(tenantId: string): Promise<Event[]> {
    return this.repository.find({
      where: { tenantId, isPublished: true },
      order: { startDate: 'DESC' },
    });
  }

  /**
   * Verilen etkinliği yayına alır ve aynı tenant'taki diğer tüm etkinlikleri
   * yayından kaldırır — böylece her zaman tek bir "aktif" etkinlik olur ve
   * public sitenin hangi etkinliği göstereceği belirsizlikten kurtulur.
   */
  async publishExclusive(eventId: string, tenantId: string): Promise<Event | null> {
    await this.repository.update({ tenantId, id: Not(eventId) }, { isPublished: false });
    await this.repository.update(eventId, { isPublished: true });
    return this.findById(eventId);
  }
}