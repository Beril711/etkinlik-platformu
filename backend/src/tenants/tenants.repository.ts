import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './tenant.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class TenantsRepository extends BaseRepository<Tenant> {
  constructor(@InjectRepository(Tenant) repo: Repository<Tenant>) {
    super(repo);
  }

  findBySlug(slug: string): Promise<Tenant | null> {
    return this.repository.findOne({ where: { slug } });
  }
}