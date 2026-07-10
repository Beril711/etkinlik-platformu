import { notFound } from 'next/navigation';
import { getPublicEventContext, getEventAnnouncements } from '@/lib/api/public';

export default async function DuyurularPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { event } = ctx;

  const announcements = event ? await getEventAnnouncements(event.id) : [];

  return (
    <div style={{ background: 'var(--ivory)', minHeight: '60vh' }}>
      <section style={{ padding: '88px 0' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ marginBottom: '48px' }}>
            <span className="eyebrow">Haberler</span>
            <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Duyurular</h2>
          </div>

          {announcements.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--graphite)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>✦</div>
              <p>Henüz duyuru yok.</p>
            </div>
          ) : (
            <div>
              {announcements.map(a => {
                const d = new Date(a.publishedAt || a.createdAt);
                return (
                  <div key={a.id} style={{ display: 'grid', gridTemplateColumns: '120px 1fr auto', gap: '32px', padding: '30px 0', borderBottom: '1px solid var(--stone-soft)', alignItems: 'start' }}>
                    <div>
                      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontWeight: 600, fontSize: '2.4rem', lineHeight: '.9', color: 'var(--wine)' }}>{d.getDate()}</div>
                      <div style={{ fontSize: '.72rem', letterSpacing: '.2em', textTransform: 'uppercase', fontFamily: 'Jost', color: 'var(--graphite)', marginTop: '4px' }}>
                        {d.toLocaleDateString('tr-TR', { month: 'long' })}
                      </div>
                    </div>
                    <div>
                      <h3 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.55rem', fontWeight: 600 }}>{a.title}</h3>
                      <p style={{ color: 'var(--graphite)', fontSize: '.95rem', marginTop: '6px', maxWidth: '60ch', lineHeight: 1.6 }}>{a.content}</p>
                    </div>
                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.6rem', color: 'var(--stone)', alignSelf: 'center' }}>→</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}