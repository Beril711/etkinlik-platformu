import { Injectable } from '@nestjs/common';
import { ContactMessage } from './contact-message.entity';
import { BaseService } from '../base/base.service';
import { ContactMessagesRepository } from './contact-messages.repository';

@Injectable()
export class ContactMessagesService extends BaseService<ContactMessage> {
  constructor(private readonly contactMessagesRepository: ContactMessagesRepository) {
    super(contactMessagesRepository);
  }

  findByTenant(tenantId: string): Promise<ContactMessage[]> {
    return this.contactMessagesRepository.findByTenant(tenantId);
  }

  markRead(id: string): Promise<ContactMessage> {
    return this.update(id, { isRead: true });
  }
}
