import { notFound } from 'next/navigation';
import { getPublicEventContext, getEventSpeakers } from '@/lib/api/public';

export default async function KonusmacilarPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { event } = ctx;

  const speakers = event ? await getEventSpeakers(event.id) : [];

  return (
    <div style={{ background: 'var(--ivory)', minHeight: '60vh' }}>
      <style>{`
        .speakers-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
        }
        @media (max-width: 1024px) {
          .speakers-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }
        @media (max-width: 640px) {
          .speakers-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <section style={{ padding: '88px 0' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ marginBottom: '48px' }}>
            <span className="eyebrow">Davetliler</span>
            <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Konuşmacılar</h2>
            <p style={{ color: 'var(--graphite)', maxWidth: '52ch', marginTop: '10px', fontSize: '1.02rem' }}>
              Etkinliğimize katılan konuşmacılar ve atölye liderleri.
            </p>
          </div>

          {speakers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--graphite)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>✦</div>
              <p>Konuşmacılar yakında açıklanacak.</p>
            </div>
          ) : (
            <div className="speakers-grid">
              {speakers.map(sp => (
                <div key={sp.id} style={{
                  background: 'var(--paper)',
                  border: '1px solid var(--stone-soft)',
                  padding: '28px',
                  transition: '.3s',
                  position: 'relative',
                }}>
                  {sp.photo ? (
                    <img
                      src={`http://localhost:3001${sp.photo}`}
                      alt={sp.fullName}
                      style={{
                        width: '78px', height: '78px',
                        borderRadius: '50%', objectFit: 'cover',
                        marginBottom: '20px', display: 'block',
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '78px', height: '78px', borderRadius: '50%',
                      background: 'var(--wine)', color: 'var(--ivory)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Cormorant Garamond, serif', fontSize: '1.7rem', fontWeight: 600,
                      marginBottom: '20px',
                    }}>
                      {sp.fullName.split(' ').map((n: string) => n[0]).slice(0, 2).join('')}
                    </div>
                  )}

                  <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.7rem', fontWeight: 600 }}>
                    {sp.fullName}
                  </h3>

                  {sp.title && (
                    <div style={{ color: 'var(--wine)', fontSize: '.82rem', letterSpacing: '.06em', marginTop: '2px' }}>
                      {sp.title}
                    </div>
                  )}

                  {sp.bio && (
                    <div style={{
                      color: 'var(--graphite)', fontSize: '.92rem',
                      marginTop: '14px', borderTop: '1px solid var(--stone-soft)',
                      paddingTop: '14px', lineHeight: 1.6,
                    }}>
                      {sp.bio.slice(0, 120)}{sp.bio.length > 120 ? '...' : ''}
                    </div>
                  )}

                  {(sp.linkedin || sp.twitter || sp.website) && (
                    <div style={{ marginTop: '16px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                      {sp.linkedin && (
                        <a href={sp.linkedin} target="_blank" rel="noreferrer"
                          style={{ fontSize: '.7rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--graphite)', textDecoration: 'none' }}>
                          LinkedIn
                        </a>
                      )}
                      {sp.twitter && (
                        <a href={sp.twitter} target="_blank" rel="noreferrer"
                          style={{ fontSize: '.7rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--graphite)', textDecoration: 'none' }}>
                          Twitter
                        </a>
                      )}
                      {sp.website && (
                        <a href={sp.website} target="_blank" rel="noreferrer"
                          style={{ fontSize: '.7rem', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--graphite)', textDecoration: 'none' }}>
                          Web
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}