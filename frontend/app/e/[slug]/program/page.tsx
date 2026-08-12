import { notFound } from 'next/navigation';
import { getPublicEventContext, getEventSessions, getEventSpeakers } from '@/lib/api/public';
import type { Session, Speaker } from '@/lib/types/public';

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { event } = ctx;

  let sessions: Session[] = [];
  let speakers: Speaker[] = [];

  if (event) {
    [sessions, speakers] = await Promise.all([
      getEventSessions(event.id),
      getEventSpeakers(event.id),
    ]);
  }

  const byDay: Record<string, Session[]> = {};
  sessions.forEach(s => {
    const day = new Date(s.startTime).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    if (!byDay[day]) byDay[day] = [];
    byDay[day].push(s);
  });
  const days = Object.keys(byDay);
  const getSpeaker = (id?: string | null) => speakers.find(sp => sp.id === id);
  const fmtTime = (d: string) => new Date(d).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div style={{ background: 'var(--ivory)', minHeight: '60vh' }}>
      <section style={{ padding: '88px 0' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ marginBottom: '48px' }}>
            <span className="eyebrow">Akış</span>
            <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>Program</h2>
            <p style={{ color: 'var(--graphite)', maxWidth: '52ch', marginTop: '10px', fontSize: '1.02rem' }}>
              Gün bazlı oturum listesi — saat, salon ve konuşmacı bilgisiyle.
            </p>
          </div>

          {days.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--graphite)' }}>
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>✦</div>
              <p>Program detayları yakında açıklanacak.</p>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '34px', flexWrap: 'wrap' }}>
                {days.map((day, i) => (
                  <a key={day} href={`#day-${i}`}
                    style={{ fontFamily: 'Jost', fontSize: '.78rem', letterSpacing: '.16em', textTransform: 'uppercase', padding: '11px 22px', border: '1px solid var(--stone)', background: 'transparent', cursor: 'pointer', color: 'var(--graphite)', textDecoration: 'none' }}>
                    Gün {i + 1} · {day}
                  </a>
                ))}
              </div>

              {days.map((day, di) => (
                <div key={day} id={`day-${di}`} style={{ marginBottom: '56px' }}>
                  <h3 style={{ fontSize: '1.4rem', color: 'var(--wine)', marginBottom: '24px', paddingBottom: '12px', borderBottom: '1px solid var(--stone-soft)' }}>{day}</h3>
                  {byDay[day]
                    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    .map((session) => {
                      // Çoklu konuşmacı: speakerIds öncelikli, yoksa eski tekli speakerId.
                      const ids = (Array.isArray(session.speakerIds) && session.speakerIds.length)
                        ? session.speakerIds
                        : (session.speakerId ? [session.speakerId] : []);
                      const sessionSpeakers = ids.map(getSpeaker).filter(Boolean) as Speaker[];
                      return (
                        <div key={session.id} className="prog-card">
                          {/* Saat / salon — her kartta bordo */}
                          <div className="prog-cell" style={{ background: 'var(--wine)' }}>
                            <div style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--ivory)' }}>{fmtTime(session.startTime)}</div>
                            <div style={{ fontSize: '.64rem', letterSpacing: '.14em', textTransform: 'uppercase', marginTop: '4px', color: 'rgba(243,240,232,.7)' }}>{session.hall || ''}</div>
                          </div>
                          {/* Başlık / açıklama */}
                          <div className="prog-cell" style={{ background: 'var(--paper)' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 600 }}>{session.title}</div>
                            {session.description && <div style={{ color: 'var(--graphite)', fontSize: '.92rem', marginTop: '4px' }}>{session.description}</div>}
                          </div>
                          {/* Konuşmacı */}
                          <div className="prog-cell prog-cell-speaker" style={{ background: 'var(--ivory)', textAlign: 'left', alignItems: 'flex-start' }}>
                            {sessionSpeakers.map((sp, i) => (
                              <div key={sp.id} style={{ marginTop: i ? '12px' : 0, display: 'flex', gap: '8px' }}>
                                <span style={{ color: 'var(--wine)', fontSize: '1.15rem', lineHeight: 1.2 }}>•</span>
                                <div>
                                  <div style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--ink)' }}>{sp.fullName}</div>
                                  <div style={{ fontSize: '.86rem', color: 'var(--graphite)' }}>{sp.title || ''}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              ))}
            </>
          )}
        </div>
      </section>
    </div>
  );
}