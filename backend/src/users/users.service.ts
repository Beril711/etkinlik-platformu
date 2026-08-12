import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';
import { UsersRepository } from './users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findByEmail(email);
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }

  findAll(tenantId?: string): Promise<User[]> {
    return this.usersRepository.findAllByTenant(tenantId);
  }

  async create(data: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(data.email);
    if (existing) throw new ConflictException('Bu e-posta zaten kayıtlı');

    const hashed = await bcrypt.hash(data.password, 10);
    return this.usersRepository.create({ ...data, password: hashed } as any);
  }

  async update(id: string, data: UpdateUserDto): Promise<User> {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    const payload: any = { ...data };
    if (payload.password) payload.password = await bcrypt.hash(payload.password, 10);

    const updated = await this.usersRepository.updateById(id, payload);
    if (!updated) throw new NotFoundException('Kullanıcı bulunamadı');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.usersRepository.deleteById(id);
  }
}