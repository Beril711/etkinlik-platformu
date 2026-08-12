import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContactMessagesService } from './contact-messages.service';
import { ContactMessagesRepository } from './contact-messages.repository';
import { ContactMessagesController } from './contact-messages.controller';
import { ContactMessage } from './contact-message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ContactMessage])],
  providers: [ContactMessagesService, ContactMessagesRepository],
  controllers: [ContactMessagesController],
  exports: [ContactMessagesService],
})
export class ContactMessagesModule {}
