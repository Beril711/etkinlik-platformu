import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant } from './tenant.entity';
import { BaseService } from '../base/base.service';

@Injectable()
export class TenantsService extends BaseService<Tenant> {
  constructor(
    @InjectRepository(Tenant)
    private tenantRepo: Repository<Tenant>,
  ) {
    super(tenantRepo);
  }

  findBySlug(slug: string): Promise<Tenant> {
    return this.tenantRepo.findOne({ where: { slug } });
  }
}