import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { BaseRepository } from '../base/base.repository';

@Injectable()
export class UsersRepository extends BaseRepository<User> {
  constructor(@InjectRepository(User) repo: Repository<User>) {
    super(repo);
  }

  findByEmail(email: string): Promise<User | null> {
    return this.repository.findOne({ where: { email } });
  }

  findAllByTenant(tenantId?: string): Promise<User[]> {
    const where = tenantId ? { tenantId } : {};
    return this.repository.find({
      where,
      select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true, tenantId: true } as any,
    });
  }
}