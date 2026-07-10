import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Announcement } from './announcement.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class AnnouncementsService extends BaseService<Announcement> {
  constructor(
    @InjectRepository(Announcement)
    private announcementRepo: Repository<Announcement>,
  ) {
    super(announcementRepo);
  }

  findByEvent(eventId: string): Promise<Announcement[]> {
    return this.announcementRepo.find({
      where: { eventId, isPublished: true },
      order: { createdAt: 'DESC' },
    });
  }
}