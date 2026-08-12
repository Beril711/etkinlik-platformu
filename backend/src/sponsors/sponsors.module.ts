import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SponsorsService } from './sponsors.service';
import { SponsorsRepository } from './sponsors.repository';
import { SponsorsController } from './sponsors.controller';
import { Sponsor } from './sponsor.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Sponsor])],
  providers: [SponsorsService, SponsorsRepository],
  controllers: [SponsorsController],
  exports: [SponsorsService, SponsorsRepository],
})
export class SponsorsModule {}