'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

const navItems = [
  { label: 'Etkinlikler', href: '/dashboard/events' },
  { label: 'Kayıtlar', href: '/dashboard/registrations' },
  { label: 'Program', href: '/dashboard/sessions' },
  { label: 'Konuşmacılar', href: '/dashboard/speakers' },
  { label: 'Sponsorlar', href: '/dashboard/sponsors' },
  { label: 'Duyurular', href: '/dashboard/announcements' },
  { label: 'Şikayetler', href: '/dashboard/complaints' },
  { label: 'Kullanıcılar', href: '/dashboard/users' },
  { label: 'Site Ayarları', href: '/dashboard/settings' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const u = localStorage.getItem('user');
    if (!u) { router.push('/login'); return; }
    setUser(JSON.parse(u));
  }, [router]);

  if (pathname === '/dashboard') return <>{children}</>;

  return (
    <div className="dash" style={{ minHeight: '100vh', background: 'var(--ivory)', display: 'grid', gridTemplateColumns: '220px 1fr', gridTemplateRows: 'auto 1fr' }}>
      {/* Sidebar */}
      <aside style={{ background: 'var(--ink)', gridRow: '1 / 3', borderRight: '1px solid rgba(255,255,255,.08)' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,.1)', cursor: 'pointer' }} onClick={() => router.push('/dashboard')}>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, fontSize: '1.3rem', color: 'var(--ivory)' }}>Etkinlik Platformu</div>
          <div style={{ fontFamily: 'Jost', fontSize: '.55rem', letterSpacing: '.24em', textTransform: 'uppercase', color: 'var(--stone)', marginTop: '3px' }}>Yönetim Paneli</div>
        </div>
        <nav style={{ marginTop: '14px' }}>
          {navItems.map((item) => (
            <div key={item.href} onClick={() => router.push(item.href)}
              style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 24px',
                fontSize: '.82rem', letterSpacing: '.04em', cursor: 'pointer', transition: '.2s',
                color: pathname === item.href ? 'var(--ivory)' : 'rgba(239,235,226,.6)',
                borderLeft: pathname === item.href ? '2px solid var(--wine)' : '2px solid transparent',
                background: pathname === item.href ? 'rgba(255,255,255,.05)' : 'transparent',
              }}
              onMouseEnter={e => { if (pathname !== item.href) { (e.currentTarget as HTMLElement).style.color = 'var(--ivory)'; (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,.03)'; } }}
              onMouseLeave={e => { if (pathname !== item.href) { (e.currentTarget as HTMLElement).style.color = 'rgba(239,235,226,.6)'; (e.currentTarget as HTMLElement).style.background = 'transparent'; } }}
            >
              {item.label}
            </div>
          ))}
        </nav>
        {user && (
          <div style={{ position: 'absolute', bottom: '24px', left: 0, width: '220px', padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,.08)' }}>
            <div style={{ fontSize: '.78rem', color: 'var(--ivory)' }}>{user.fullName}</div>
            <div style={{ fontSize: '.6rem', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--stone)', marginTop: '2px' }}>{user.role}</div>
            <button onClick={() => { localStorage.clear(); router.push('/login'); }}
              style={{ marginTop: '12px', background: 'none', border: '1px solid rgba(255,255,255,.15)', color: 'var(--stone)', padding: '6px 14px', fontSize: '.65rem', letterSpacing: '.14em', textTransform: 'uppercase', cursor: 'pointer', width: '100%' }}>
              Çıkış
            </button>
          </div>
        )}
      </aside>

      {/* İçerik */}
      <main style={{ gridColumn: 2, padding: '32px 40px', overflowY: 'auto' }}>
        {children}
      </main>
    </div>
  );
}