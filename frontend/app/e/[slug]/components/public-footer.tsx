import Link from 'next/link';
import type { Event, Tenant } from '@/lib/types/public';

interface PublicFooterProps {
  tenant: Tenant;
  event: Event | null;
  slug: string;
}

function isValidDescription(desc: string | null | undefined, slug: string): boolean {
  if (!desc) return false;
  const cleaned = desc.trim().toLowerCase();
  if (cleaned.length < 15) return false;
  if (cleaned === slug.toLowerCase()) return false;
  if (cleaned.replace(/[^a-z]/g, '') === slug.replace(/[^a-z]/g, '')) return false;
  return true;
}

export function PublicFooter({ tenant, event, slug }: PublicFooterProps) {
  const base = `/e/${slug}`;
  const hasDescription = isValidDescription(event?.description, slug);

  return (
    <footer style={{ marginTop: '2.5rem', padding: '4rem 0 2rem', background: 'var(--ink)', color: 'var(--ivory)' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
        
        {/* Grid — masaüstü 3 sütun, mobil 1 sütun */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '2.5rem',
          paddingBottom: '2.5rem',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          {/* Kurum */}
          <div>
            <h4 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.875rem', color: 'var(--ivory)' }}>
              {tenant.name}
            </h4>
            {hasDescription && (
              <p style={{ marginTop: '0.75rem', maxWidth: '40ch', fontSize: '0.875rem', color: 'rgba(239,235,226,0.6)', lineHeight: 1.6 }}>
                {event!.description}
              </p>
            )}
          </div>

          {/* Menü */}
          <div>
            <h5 style={{ marginBottom: '1rem', fontSize: '0.68rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--stone)' }}>
              Menü
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {[
                { href: `${base}/program`, label: 'Program' },
                { href: `${base}/konusmacilar`, label: 'Konuşmacılar' },
                { href: `${base}/sponsorlar`, label: 'Sponsorlar' },
                { href: `${base}/hakkinda`, label: 'Hakkında' },
                { href: `${base}/duyurular`, label: 'Duyurular' },
                { href: `${base}/iletisim`, label: 'İletişim' },
              ].map(item => (
                <Link key={item.href} href={item.href} style={{ padding: '4px 0', fontSize: '0.875rem', color: 'rgba(239,235,226,0.7)' }}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* İletişim */}
          <div>
            <h5 style={{ marginBottom: '1rem', fontSize: '0.68rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--stone)' }}>
              İletişim
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {event?.venue && (
                <span style={{ padding: '4px 0', fontSize: '0.875rem', color: 'rgba(239,235,226,0.7)' }}>{event.venue}</span>
              )}
              {event?.venueAddress && (
                <span style={{ padding: '4px 0', fontSize: '0.875rem', color: 'rgba(239,235,226,0.7)' }}>{event.venueAddress}</span>
              )}
              {tenant.contactEmail && (
                <a href={`mailto:${tenant.contactEmail}`} style={{ padding: '4px 0', fontSize: '0.875rem', color: 'rgba(239,235,226,0.7)' }}>
                  {tenant.contactEmail}
                </a>
              )}
              {tenant.website && (
                <a href={`https://${tenant.website}`} target="_blank" rel="noreferrer" style={{ padding: '4px 0', fontSize: '0.875rem', color: 'rgba(239,235,226,0.7)' }}>
                  {tenant.website}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Alt bar */}
        <div style={{ paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.78rem', color: 'rgba(239,235,226,0.45)' }}>
          <span>© {new Date().getFullYear()} {tenant.name} · Tüm hakları saklıdır.</span>
          <span>Etkinlik Platformu ile hazırlanmıştır</span>
        </div>
      </div>
    </footer>
  );
}