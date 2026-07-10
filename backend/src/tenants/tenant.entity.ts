import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../base/base.entity';
import { Event } from '../events/event.entity';
import { User } from '../users/user.entity';

@Entity('tenants')
export class Tenant extends BaseEntity {
  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  logo: string;

  @Column({ nullable: true })
  primaryColor: string;

  @Column({ nullable: true })
  website: string;

  @Column({ nullable: true })
  contactEmail: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Event, (event) => event.tenant)
  events: Event[];

  @OneToMany(() => User, (user) => user.tenant)
  users: User[];
}