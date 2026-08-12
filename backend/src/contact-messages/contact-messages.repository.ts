import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContactMessage } from './contact-message.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class ContactMessagesRepository extends BaseRepository<ContactMessage> {
  constructor(@InjectRepository(ContactMessage) repo: Repository<ContactMessage>) {
    super(repo);
  }

  findByTenant(tenantId: string): Promise<ContactMessage[]> {
    return this.repository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });
  }
}
