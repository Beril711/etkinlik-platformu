import { notFound } from 'next/navigation';
import { getPublicEventContext, getEventSponsors } from '@/lib/api/public';
import type { Sponsor } from '@/lib/types/public';

function LogoGrid({ items, cols }: { items: Sponsor[]; cols: number }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(cols, items.length)}, 1fr)`, border: '1px solid var(--stone-soft)' }}>
      {items.map(s => (
        <a
          key={s.id}
          href={(s as any).website || '#'}
          target="_blank"
          rel="noreferrer"
          style={{
            aspectRatio: '16/7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRight: '1px solid var(--stone-soft)',
            borderBottom: '1px solid var(--stone-soft)',
            fontFamily: "'Cormorant Garamond', serif",
            fontSize: '1.25rem',
            color: 'var(--graphite)',
            letterSpacing: '.04em',
            background: 'var(--paper)',
            transition: '.25s',
            textDecoration: 'none',
          }}
        >
          {s.name}
        </a>
      ))}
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
            {main.length > 0 && (
              <div style={{ marginBottom: '52px' }}>
                <div style={{ textAlign: 'center', marginBottom: '26px' }}>
                  <div style={{ fontSize: '.72rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'var(--graphite)' }}>Ana Sponsor</div>
                </div>
                <LogoGrid items={main} cols={2} />
              </div>
            )}
            {support.length > 0 && (
              <div style={{ marginBottom: '52px' }}>
                <div style={{ textAlign: 'center', marginBottom: '26px' }}>
                  <div style={{ fontSize: '.72rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'var(--graphite)' }}>Destekçi Sponsorlar</div>
                </div>
                <LogoGrid items={support} cols={3} />
              </div>
            )}
            {media.length > 0 && (
              <div style={{ marginBottom: '52px' }}>
                <div style={{ textAlign: 'center', marginBottom: '26px' }}>
                  <div style={{ fontSize: '.72rem', letterSpacing: '.3em', textTransform: 'uppercase', color: 'var(--graphite)' }}>Medya Sponsorları</div>
                </div>
                <LogoGrid items={media} cols={4} />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}