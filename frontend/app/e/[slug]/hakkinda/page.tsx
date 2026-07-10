import { notFound } from 'next/navigation';
import { getPublicEventContext } from '@/lib/api/public';

export default async function HakkindaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { tenant, event } = ctx;

  const infoRows = event ? [
    { k: 'Etkinlik Adı', v: event.title },
    { k: 'Düzenleyen', v: tenant.name },
    { k: 'Tarih', v: `${new Date(event.startDate).toLocaleDateString('tr-TR')} – ${new Date(event.endDate).toLocaleDateString('tr-TR')}` },
    event.venue ? { k: 'Mekân', v: event.venue } : null,
    event.venueAddress ? { k: 'Adres', v: event.venueAddress } : null,
    { k: 'Katılım', v: 'Ücretsiz' },
  ].filter(Boolean) as { k: string; v: string }[] : [];

  return (
    <section style={{ padding: '88px 0' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ marginBottom: '56px' }}>
          <span className="eyebrow">Etkinlik Hakkında</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Fikirlerin buluştuğu gün</h2>
        </div>

        <div className="pub-grid-2col" style={{ alignItems: 'start' }}>
          <div>
            <p style={{ color: 'var(--graphite)', fontSize: '1.04rem', lineHeight: 1.8, marginBottom: '18px' }}>
              {event?.description || 'Teknolojiye ilgi duyan öğrencileri, araştırmacıları ve uygulayıcıları bir araya getirmek amacıyla düzenlenen akademik bir etkinliktir.'}
            </p>
            <p style={{ color: 'var(--graphite)', fontSize: '1.04rem', lineHeight: 1.8 }}>
              {tenant.name} tarafından düzenlenen bu etkinlik; öğrenci topluluklarının, akademik danışmanların ve gönüllü ekiplerin ortak emeğiyle hazırlanıyor.
            </p>
          </div>

          {infoRows.length > 0 && (
            <div style={{ borderTop: '1px solid var(--stone-soft)' }}>
              {infoRows.map(row => (
                <div key={row.k} style={{ display: 'flex', justifyContent: 'space-between', padding: '18px 0', borderBottom: '1px solid var(--stone-soft)' }}>
                  <span style={{ color: 'var(--graphite)', fontSize: '.82rem', letterSpacing: '.06em', textTransform: 'uppercase' }}>{row.k}</span>
                  <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.3rem', fontWeight: 600, textAlign: 'right' }}>{row.v}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}