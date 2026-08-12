import { Repository, DeepPartial, FindOptionsWhere } from 'typeorm';
import { BaseEntity } from './base.entity';

/**
 * Veri erişim katmanı. Servisler artık ham TypeORM Repository'sine değil,
 * bu sınıftan türeyen modül-özel repository'lere bağımlı. Her modül kendi
 * repository dosyasında (ör. events.repository.ts) entity'ye özel sorgu
 * metodlarını (findByTenant, findByEvent, vb.) tanımlar; ortak CRUD işlemleri
 * burada tek yerde durur.
 */
export class BaseRepository<T extends BaseEntity> {
  constructor(protected readonly repository: Repository<T>) {}

  findAll(where?: FindOptionsWhere<T>): Promise<T[]> {
    return this.repository.find({ where });
  }

  findById(id: string): Promise<T | null> {
    return this.repository.findOne({ where: { id } as FindOptionsWhere<T> });
  }

  create(data: DeepPartial<T>): Promise<T> {
    const entity = this.repository.create(data);
    return this.repository.save(entity);
  }

  async updateById(id: string, data: DeepPartial<T>): Promise<T | null> {
    const entity = await this.findById(id);
    if (!entity) return null;
    Object.assign(entity, data);
    return this.repository.save(entity);
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return (result.affected ?? 0) > 0;
  }
}