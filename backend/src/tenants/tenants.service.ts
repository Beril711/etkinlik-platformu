import { Injectable } from '@nestjs/common';
import { Tenant } from './tenant.entity';
import { BaseService } from '../base/base.service';
import { TenantsRepository } from './tenants.repository';

@Injectable()
export class TenantsService extends BaseService<Tenant> {
  constructor(private readonly tenantsRepository: TenantsRepository) {
    super(tenantsRepository);
  }

  findBySlug(slug: string): Promise<Tenant | null> {
    return this.tenantsRepository.findBySlug(slug);
  }
}