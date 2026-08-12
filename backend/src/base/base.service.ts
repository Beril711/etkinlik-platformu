import { NotFoundException } from '@nestjs/common';
import { FindOptionsWhere } from 'typeorm';
import { BaseEntity } from './base.entity';
import { BaseRepository } from './base.repository';

/**
 * Ortak CRUD iş mantığı. Artık bir Repository sınıfına (raw TypeORM
 * Repository'sine değil) bağımlı — böylece veri erişimi tek bir katmandan
 * geçiyor ve her modül kendi repository'sinde ek güvenlik/sorgu kuralları
 * tanımlayabiliyor.
 */
export class BaseService<T extends BaseEntity> {
  constructor(protected readonly repo: BaseRepository<T>) {}

  findAll(where?: FindOptionsWhere<T>): Promise<T[]> {
    return this.repo.findAll(where);
  }

  async findOne(id: string): Promise<T> {
    const entity = await this.repo.findById(id);
    if (!entity) throw new NotFoundException(`Kayıt bulunamadı: ${id}`);
    return entity;
  }

  create(data: Partial<T>): Promise<T> {
    return this.repo.create(data as any);
  }

  async update(id: string, data: Partial<T>): Promise<T> {
    const updated = await this.repo.updateById(id, data as any);
    if (!updated) throw new NotFoundException(`Kayıt bulunamadı: ${id}`);
    return updated;
  }

  async remove(id: string): Promise<{ deleted: boolean }> {
    const deleted = await this.repo.deleteById(id);
    if (!deleted) throw new NotFoundException(`Kayıt bulunamadı: ${id}`);
    return { deleted: true };
  }
}