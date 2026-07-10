import { notFound } from 'next/navigation';
import { getPublicEventContext } from '@/lib/api/public';

export default async function IletisimPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { tenant, event } = ctx;

  const rows = [
    { k: 'Düzenleyen Kurum', v: tenant.name },
    tenant.contactEmail ? { k: 'E-posta', v: tenant.contactEmail, href: `mailto:${tenant.contactEmail}` } : null,
    (tenant as any).website ? { k: 'Web Sitesi', v: (tenant as any).website, href: (tenant as any).website } : null,
    event?.venue ? { k: 'Mekân', v: event.venue } : null,
    event?.venueAddress ? { k: 'Adres', v: event.venueAddress } : null,
  ].filter(Boolean) as { k: string; v: string; href?: string }[];

  return (
    <section style={{ padding: '88px 0' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ marginBottom: '56px' }}>
          <span className="eyebrow">Bize Ulaşın</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>İletişim</h2>
        </div>

        <div className="pub-grid-2col" style={{ alignItems: 'stretch' }}>
          <div>
            {rows.map(row => (
              <div key={row.k} style={{ padding: '22px 0', borderBottom: '1px solid var(--stone-soft)' }}>
                <div style={{ fontSize: '.68rem', letterSpacing: '.22em', textTransform: 'uppercase', color: 'var(--wine)' }}>{row.k}</div>
                {row.href ? (
                  <a href={row.href} target="_blank" rel="noreferrer" style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.45rem', fontWeight: 600, marginTop: '4px', display: 'block' }}>{row.v}</a>
                ) : (
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.45rem', fontWeight: 600, marginTop: '4px' }}>{row.v}</div>
                )}
              </div>
            ))}
          </div>

          <div style={{ background: 'var(--paper)', border: '1px solid var(--stone-soft)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '16px', padding: '2rem' }}>
            <div style={{ fontSize: '2rem', color: 'var(--wine)' }}>✦</div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.4rem', fontWeight: 600, textAlign: 'center' }}>{event?.venue || tenant.name}</div>
            {event?.venueAddress && (
              <div style={{ color: 'var(--graphite)', fontSize: '.9rem', textAlign: 'center', maxWidth: '30ch' }}>{event.venueAddress}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}