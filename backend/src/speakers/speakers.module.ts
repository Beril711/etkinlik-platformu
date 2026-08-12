import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpeakersService } from './speakers.service';
import { SpeakersRepository } from './speakers.repository';
import { SpeakersController } from './speakers.controller';
import { Speaker } from './speaker.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Speaker])],
  providers: [SpeakersService, SpeakersRepository],
  controllers: [SpeakersController],
  exports: [SpeakersService],
})
export class SpeakersModule {}