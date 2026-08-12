import { notFound } from 'next/navigation';
import { getPublicEventContext, getEventSponsors } from '@/lib/api/public';
import type { Sponsor } from '@/lib/types/public';

function LogoGrid({ items, size }: { items: Sponsor[]; size: 'lg' | 'md' }) {
  const dims = size === 'lg'
    ? { width: 300, height: 160, fontSize: '1.4rem' }
    : { width: 220, height: 120, fontSize: '1.15rem' };
  return (
    <div className="sponsor-grid">
      {items.map(s => {
        const Tag = s.website ? 'a' : 'div';
        return (
          <Tag
            key={s.id}
            {...(s.website ? { href: s.website, target: '_blank', rel: 'noreferrer' } : {})}
            className="sponsor-tile"
            style={{ width: dims.width, height: dims.height }}
          >
            {s.logo ? (
              <img src={`http://localhost:3001${s.logo}`} alt={s.name} />
            ) : (
              <span style={{ fontSize: dims.fontSize, fontWeight: 500, color: 'var(--graphite)', letterSpacing: '.03em', textAlign: 'center' }}>
                {s.name}
              </span>
            )}
          </Tag>
        );
      })}
    </div>
  );
}

export default async function SponsorlarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { event } = ctx;

  const sponsors = event ? await getEventSponsors(event.id) : [];
  const main = sponsors.filter(s => s.level === 'main');
  const support = sponsors.filter(s => s.level === 'support');
  const media = sponsors.filter(s => s.level === 'media');

  return (
    <section style={{ padding: '88px 0' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ marginBottom: '64px' }}>
          <span className="eyebrow">Destekçiler</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Sponsorlar</h2>
        </div>

        {sponsors.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--graphite)' }}>
            <div style={{ fontSize: '2rem', marginBottom: '16px', color: 'var(--wine)', opacity: 0.3 }}>✦</div>
            <p>Sponsor bilgileri yakında eklenecek.</p>
          </div>
        ) : (
          <>
            {([
              { label: 'Ana Sponsor', items: main, size: 'lg' as const },
              { label: 'Destekçi Sponsorlar', items: support, size: 'md' as const },
              { label: 'Medya Sponsorları', items: media, size: 'md' as const },
            ].filter(g => g.items.length > 0)).map((g, i) => (
              <div key={g.label}
                style={{
                  padding: i === 0 ? '0 0 48px' : '48px 0',
                  borderTop: i === 0 ? 'none' : '1px solid var(--stone-soft)',
                }}>
                <div style={{ textAlign: 'center', marginBottom: '26px' }}>
                  <div style={{ fontSize: '.72rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'var(--graphite)' }}>{g.label}</div>
                </div>
                <LogoGrid items={g.items} size={g.size} />
              </div>
            ))}
          </>
        )}
      </div>
    </section>
  );
}