'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const menuItems = [
  { title: 'Etkinlikler', desc: 'Etkinlik ekle, düzenle, yönet', href: '/dashboard/events' },
  { title: 'Program', desc: 'Oturum ve konuşmaları yönet', href: '/dashboard/sessions' },
  { title: 'Konuşmacılar', desc: 'Konuşmacı bilgilerini yönet', href: '/dashboard/speakers' },
  { title: 'Sponsorlar', desc: 'Sponsor ve logolarını yönet', href: '/dashboard/sponsors' },
  { title: 'Duyurular', desc: 'Duyuruları yönet ve yayınla', href: '/dashboard/announcements' },
  { title: 'Kullanıcılar', desc: 'Yetkili kullanıcıları yönet', href: '/dashboard/users' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token || !userData) { router.push('/login'); return; }
    setUser(JSON.parse(userData));
  }, [router]);

  if (!user) return null;

  return (
    <div className="dash" style={{ minHeight: '100vh', background: 'var(--ivory)' }}>
      {/* Header */}
      <header style={{ background: 'var(--ink)', borderBottom: '1px solid rgba(255,255,255,.1)', padding: '16px 32px', display: 'flex', alignItems: 'center', gap: '32px' }}>
        <div>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, fontSize: '1.5rem', color: 'var(--ivory)', letterSpacing: '.01em' }}>Etkinlik Platformu</div>
          <div style={{ fontFamily: 'Jost, sans-serif', fontSize: '.58rem', fontWeight: 400, letterSpacing: '.28em', textTransform: 'uppercase', color: 'var(--stone)', marginTop: '3px' }}>Yönetim Paneli</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '.85rem', color: 'var(--ivory)' }}>{user.fullName}</div>
            <div style={{ fontSize: '.62rem', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--stone)' }}>{user.role}</div>
          </div>
          <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'var(--wine)', color: 'var(--ivory)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, fontSize: '1rem' }}>
            {user.fullName?.charAt(0)}
          </div>
          <button onClick={() => { localStorage.clear(); router.push('/login'); }}
            className="btn btn-ghost"
            style={{ padding: '8px 16px', fontSize: '.68rem', color: 'var(--stone)', borderColor: 'rgba(255,255,255,.2)' }}>
            Çıkış
          </button>
        </div>
      </header>

      {/* İçerik */}
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '64px 32px' }}>
        <div style={{ marginBottom: '56px' }}>
          <span className="eyebrow">Panel</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Hoş geldin, <span style={{ fontStyle: 'italic', color: 'var(--wine)' }}>{user.fullName}</span></h2>
          <p style={{ color: 'var(--graphite)', marginTop: '10px' }}>Etkinlik içeriklerinizi aşağıdaki modüllerden yönetebilirsiniz.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1px', background: 'var(--stone-soft)', border: '1px solid var(--stone-soft)' }}>
          {menuItems.map((item, i) => (
            <div key={i} onClick={() => router.push(item.href)}
              style={{ background: 'var(--paper)', padding: '36px', cursor: 'pointer', borderLeft: '2px solid transparent', transition: 'all .2s' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'var(--wine)'; (e.currentTarget as HTMLElement).style.background = 'var(--ivory)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderLeftColor = 'transparent'; (e.currentTarget as HTMLElement).style.background = 'var(--paper)'; }}
            >
              <div style={{ width: '26px', height: '1px', background: 'var(--wine)', marginBottom: '20px' }} />
              <h3 style={{ fontSize: '1.5rem', color: 'var(--ink)' }}>{item.title}</h3>
              <p style={{ fontSize: '.85rem', color: 'var(--graphite)', marginTop: '6px', lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}