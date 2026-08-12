import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Announcement } from './announcement.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class AnnouncementsRepository extends BaseRepository<Announcement> {
  constructor(@InjectRepository(Announcement) repo: Repository<Announcement>) {
    super(repo);
  }

  // NOT: Mevcut davranış korunuyor — sadece yayınlanmış duyurular dönüyor.
  // Admin panelin taslak duyuruları da görebilmesi ayrı bir iyileştirme konusu.
  findByEvent(eventId: string): Promise<Announcement[]> {
    return this.repository.find({
      where: { eventId, isPublished: true },
      order: { createdAt: 'DESC' },
    });
  }
}