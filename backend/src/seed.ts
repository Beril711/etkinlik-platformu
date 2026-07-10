import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './users/user.entity';
import { Tenant } from './tenants/tenant.entity';
import { Event } from './events/event.entity';
import { Session } from './sessions/session.entity';
import { Speaker } from './speakers/speaker.entity';
import { Sponsor } from './sponsors/sponsor.entity';
import { Announcement } from './announcements/announcement.entity';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'etkinlik_user',
  password: 'etkinlik_pass',
  database: 'etkinlik_db',
  entities: [User, Tenant, Event, Session, Speaker, Sponsor, Announcement],
  synchronize: false,
});

async function seed() {
  await AppDataSource.initialize();

  // Tenant oluştur
  const tenantRepo = AppDataSource.getRepository(Tenant);
  let tenant = await tenantRepo.findOne({ where: { slug: 'ahievran' } });
  if (!tenant) {
    tenant = tenantRepo.create({
      slug: 'ahievran',
      name: 'Ahi Evran Üniversitesi',
      primaryColor: '#1F3A5F',
      contactEmail: 'bilgisislem@ahievran.edu.tr',
    });
    await tenantRepo.save(tenant);
    console.log('✅ Tenant oluşturuldu:', tenant.slug);
  }

  // Superuser oluştur
  const userRepo = AppDataSource.getRepository(User);
  const existing = await userRepo.findOne({ where: { email: 'admin@ahievran.edu.tr' } });
  if (!existing) {
    const hashed = await bcrypt.hash('Admin123!', 10);
    const user = userRepo.create({
      fullName: 'Sistem Yöneticisi',
      email: 'admin@ahievran.edu.tr',
      password: hashed,
      role: UserRole.SUPERUSER,
      tenantId: tenant.id,
    });
    await userRepo.save(user);
    console.log('✅ Superuser oluşturuldu');
    console.log('   E-posta: admin@ahievran.edu.tr');
    console.log('   Şifre:   Admin123!');
  } else {
    console.log('ℹ️  Superuser zaten mevcut');
  }

  await AppDataSource.destroy();
}

seed().catch((err) => {
  console.error('Seed hatası:', err);
  process.exit(1);
});