import { Repository, FindOptionsWhere } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { BaseEntity } from './base.entity';

export class BaseService<T extends BaseEntity> {
  constructor(protected readonly repo: Repository<T>) {}

  findAll(where?: FindOptionsWhere<T>): Promise<T[]> {
    return this.repo.find({ where });
  }

  async findOne(id: string): Promise<T> {
    const entity = await this.repo.findOne({ where: { id } as any });
    if (!entity) throw new NotFoundException(`Kayıt bulunamadı: ${id}`);
    return entity;
  }

  create(data: Partial<T>): Promise<T> {
    const entity = this.repo.create(data as any);
    return this.repo.save(entity as any);
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    const entity = await this.findOne(id);
    Object.assign(entity, data);
    return this.repo.save(entity as any);
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    await this.findOne(id);
    await this.repo.delete(id);
    return { deleted: true };
  }
}