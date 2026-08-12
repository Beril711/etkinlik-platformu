'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Tenant } from '@/lib/types/public';
import { EventsCarouselModal } from './events-carousel-modal';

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

const HINT_STORAGE_KEY = 'etkinlikler-ipucu-gorundu';

export function PublicNav({ tenant, slug, registrationUrl }: PublicNavProps) {
  const pathname = usePathname();
  const base = `/e/${slug}`;
  const [open, setOpen] = useState(false);
  const [carouselOpen, setCarouselOpen] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // registrationUrl varsa harici linke, yoksa kendi kayıt formuna
  const regHref = registrationUrl || `${base}/kayit`;
  const isExternal = !!registrationUrl;

  // İlk ziyarette, kurum adının altında "diğer etkinlikler" ipucunu bir kez göster
  useEffect(() => {
    const seen = localStorage.getItem(HINT_STORAGE_KEY);
    if (!seen) {
      setShowHint(true);
      const timeout = setTimeout(dismissHint, 6000);
      return () => clearTimeout(timeout);
    }
  }, []);

  function dismissHint() {
    setShowHint(false);
    localStorage.setItem(HINT_STORAGE_KEY, '1');
  }

  function handleTenantNameClick() {
    dismissHint();
    setCarouselOpen(true);
  }

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-sm"
      style={{ background: 'rgba(243,240,232,0.92)', borderBottom: '1px solid var(--stone-soft)' }}
    >
      <div className="mx-auto flex max-w-[1120px] items-center justify-between px-8 py-3">
        <div style={{ position: 'relative' }}>
          <button
            onClick={handleTenantNameClick}
            className="shrink-0 text-xl font-semibold leading-tight"
            style={{ fontFamily: "'Cormorant Garamond', serif", background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--ink)' }}
          >
            {tenant.name}
          </button>

          {showHint && (
            <div
              style={{
                position: 'absolute', top: '100%', left: 0, marginTop: '8px',
                whiteSpace: 'nowrap', background: 'var(--wine)', color: 'var(--ivory)',
                fontSize: '0.68rem', letterSpacing: '0.04em', padding: '7px 12px',
                borderRadius: '3px', boxShadow: '0 8px 20px rgba(27,25,22,0.25)', zIndex: 10,
              }}
            >
              ↑ Tüm etkinlikleri görmek için tıklayın
            </div>
          )}
        </div>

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

      <EventsCarouselModal
        tenantId={tenant.id}
        tenantName={tenant.name}
        isOpen={carouselOpen}
        onClose={() => setCarouselOpen(false)}
      />
    </header>
  );
}