import { Injectable } from '@nestjs/common';
import { Announcement } from './announcement.entity';
import { BaseService } from '../base/base.service';
import { AnnouncementsRepository } from './announcements.repository';

@Injectable()
export class AnnouncementsService extends BaseService<Announcement> {
  constructor(private readonly announcementsRepository: AnnouncementsRepository) {
    super(announcementsRepository);
  }

  findByEvent(eventId: string): Promise<Announcement[]> {
    return this.announcementsRepository.findByEvent(eventId);
  }
}