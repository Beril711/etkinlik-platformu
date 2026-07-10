'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Tenant } from '@/lib/types/public';

interface PublicNavProps {
  tenant: Tenant;
  slug: string;
  registrationUrl?: string | null;
}

const NAV_ITEMS = [
  { href: '', label: 'Ana Sayfa' },
  { href: '/program', label: 'Program' },
  { href: '/konusmacilar', label: 'Konuşmacılar' },
  { href: '/sponsorlar', label: 'Sponsorlar' },
  { href: '/duyurular', label: 'Duyurular' },
  { href: '/hakkinda', label: 'Hakkında' },
  { href: '/iletisim', label: 'İletişim' },
];

export function PublicNav({ tenant, slug, registrationUrl }: PublicNavProps) {
  const pathname = usePathname();
  const base = `/e/${slug}`;
  const [open, setOpen] = useState(false);

  // registrationUrl varsa harici linke, yoksa kendi kayıt formuna
  const regHref = registrationUrl || `${base}/kayit`;
  const isExternal = !!registrationUrl;

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-sm"
      style={{ background: 'rgba(243,240,232,0.92)', borderBottom: '1px solid var(--stone-soft)' }}
    >
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-8 py-3">
        <Link href={base} className="shrink-0 text-xl font-semibold leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          {tenant.name}
        </Link>

        <nav className="pub-nav-links ml-8 items-center gap-5">
          {NAV_ITEMS.map((item) => {
            const href = `${base}${item.href}`;
            const isActive = pathname === href;
            return (
              <Link key={item.href || 'home'} href={href} className="whitespace-nowrap py-1 text-[0.7rem] uppercase tracking-[0.12em] transition-colors" style={{ color: isActive ? 'var(--wine)' : 'var(--graphite)' }}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {isExternal ? (
          <a href={regHref} target="_blank" rel="noreferrer" className="pub-nav-cta btn btn-primary ml-4 shrink-0 text-[0.68rem]">
            Kayıt Ol
          </a>
        ) : (
          <Link href={regHref} className="pub-nav-cta btn btn-primary ml-4 shrink-0 text-[0.68rem]">
            Kayıt Ol
          </Link>
        )}

        <button onClick={() => setOpen(!open)} className="pub-hamburger flex-col gap-1.5" aria-label="Menüyü aç">
          <span className={`block h-[2px] w-6 transition-transform ${open ? 'translate-y-[5px] rotate-45' : ''}`} style={{ background: 'var(--ink)' }} />
          <span className={`block h-[2px] w-6 transition-opacity ${open ? 'opacity-0' : ''}`} style={{ background: 'var(--ink)' }} />
          <span className={`block h-[2px] w-6 transition-transform ${open ? '-translate-y-[5px] -rotate-45' : ''}`} style={{ background: 'var(--ink)' }} />
        </button>
      </div>

      {open && (
        <nav className="pub-mobile-menu px-8 pb-6 pt-4" style={{ background: 'var(--ivory)', borderTop: '1px solid var(--stone-soft)' }}>
          {NAV_ITEMS.map((item) => {
            const href = `${base}${item.href}`;
            const isActive = pathname === href;
            return (
              <Link key={item.href || 'home'} href={href} onClick={() => setOpen(false)} className="block py-3 text-[0.78rem] uppercase tracking-[0.14em]" style={{ color: isActive ? 'var(--wine)' : 'var(--graphite)', borderBottom: '1px solid var(--stone-soft)' }}>
                {item.label}
              </Link>
            );
          })}
          {isExternal ? (
            <a href={regHref} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className="btn btn-primary mt-4">Kayıt Ol</a>
          ) : (
            <Link href={regHref} onClick={() => setOpen(false)} className="btn btn-primary mt-4">Kayıt Ol</Link>
          )}
        </nav>
      )}
    </header>
  );
}