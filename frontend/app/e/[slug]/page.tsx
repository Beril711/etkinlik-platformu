import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getPublicEventContext,
  getEventSpeakers,
  getEventSessions,
  getEventSponsors,
} from '@/lib/api/public';
import { Countdown } from './components/countdown';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ etkinlik?: string }>;
}

function isValidDescription(desc: string | null | undefined, slug: string): boolean {
  if (!desc) return false;
  const cleaned = desc.trim().toLowerCase();
  if (cleaned.length < 15) return false;
  if (cleaned === slug.toLowerCase()) return false;
  if (cleaned.replace(/[^a-z]/g, '') === slug.replace(/[^a-z]/g, '')) return false;
  return true;
}

export default async function PublicHomePage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { etkinlik } = await searchParams;
  const context = await getPublicEventContext(slug, etkinlik);
  if (!context) notFound();

  const { tenant, event } = context;

  // Event yoksa güzel bir fallback göster
  if (!event) {
    return (
      <section style={{ padding: '120px 0', textAlign: 'center' }}>
        <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
          <div style={{ fontSize: '3rem', color: 'var(--wine)', opacity: 0.3, marginBottom: '24px' }}>✦</div>
          <h1 style={{ fontSize: '2.6rem', marginBottom: '16px' }}>{tenant.name}</h1>
          <p style={{ color: 'var(--graphite)', fontSize: '1.1rem', maxWidth: '40ch', margin: '0 auto' }}>
            Yakında yeni bir etkinlik duyurulacak. Takipte kalın!
          </p>
        </div>
      </section>
    );
  }

  const [speakers, sessions, sponsors] = await Promise.all([
    getEventSpeakers(event.id),
    getEventSessions(event.id),
    getEventSponsors(event.id),
  ]);

  const startDate = new Date(event.startDate);
  const endDate = new Date(event.endDate);
  const fmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });
  const dateRange = `${fmt.format(startDate)} – ${fmt.format(endDate)}`;

  const featuredSpeakers = speakers.slice(0, 4);
  const hasDescription = isValidDescription(event.description, slug);
  const hasSpeakers = speakers.length > 0;
  const hasSessions = sessions.length > 0;
  const hasSponsors = sponsors.length > 0;
  const hasStats = hasSpeakers || hasSessions || hasSponsors;

  function getInitials(name: string) {
    return name.split(' ').map((w) => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  }

  const avatarColors = ['#6B1622', '#57524B', '#1B1916', '#4E0F18', '#7C6F5E'];

  return (
    <>
      <section className="relative overflow-hidden" style={{ padding: '5rem 0' }}>
        <div className="pointer-events-none absolute select-none" style={{ right: '-2%', top: '-6%', fontFamily: "'Cormorant Garamond', serif", fontSize: '30rem', fontWeight: 500, lineHeight: 1, color: 'var(--wine)', opacity: 0.04 }} aria-hidden="true">II</div>
        <div className="mx-auto max-w-[1120px] px-8">
          <span className="eyebrow" style={{ marginBottom: '1.75rem', display: 'inline-flex' }}>{tenant.name} · {startDate.getFullYear()}</span>
          <h1 className="pub-hero-title" style={{ fontWeight: 600, lineHeight: 1.05, letterSpacing: '-0.01em' }}>{event.title}</h1>
          {hasDescription && <p style={{ marginTop: '1.5rem', maxWidth: '50ch', fontSize: '1.125rem', lineHeight: 1.7, color: 'var(--graphite)' }}>{event.description}</p>}
          <div style={{ marginTop: '2.5rem' }}><Countdown targetDate={event.startDate} /></div>
          <div className="pub-meta" style={{ marginTop: '2.5rem', borderTop: '1px solid var(--stone-soft)', borderBottom: '1px solid var(--stone-soft)' }}>
            <div className="pub-meta-item" style={{ paddingTop: '1.25rem', paddingBottom: '1.25rem' }}>
              <div style={{ fontSize: '0.66rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--stone)' }}>Tarih</div>
              <div style={{ marginTop: '0.25rem', fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem', fontWeight: 600 }}>{dateRange}</div>
            </div>
            {event.venue && (
              <div className="pub-meta-item" style={{ paddingTop: '1.25rem', paddingBottom: '1.25rem' }}>
                <div style={{ fontSize: '0.66rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--stone)' }}>Mekân</div>
                <div style={{ marginTop: '0.25rem', fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem', fontWeight: 600 }}>{event.venue}</div>
              </div>
            )}
            <div style={{ padding: '1.25rem 0' }}>
              <div style={{ fontSize: '0.66rem', letterSpacing: '0.24em', textTransform: 'uppercase', color: 'var(--stone)' }}>Katılım</div>
              <div style={{ marginTop: '0.25rem', fontFamily: "'Cormorant Garamond', serif", fontSize: '1.5rem', fontWeight: 600 }}>Ücretsiz</div>
            </div>
          </div>
          <div className="flex flex-wrap gap-4" style={{ marginTop: '2.5rem' }}>
            <Link href={`/e/${slug}/program`} className="btn btn-primary">Programı Gör</Link>
            <Link href={`/e/${slug}/konusmacilar`} className="btn btn-ghost">Konuşmacılar</Link>
          </div>
        </div>
      </section>

      {featuredSpeakers.length > 0 && (
        <div style={{ background: 'var(--paper)', borderTop: '1px solid var(--stone-soft)', borderBottom: '1px solid var(--stone-soft)' }}>
          <div className="mx-auto max-w-[1120px]">
            <div className="pub-grid-speakers">
              {featuredSpeakers.map((spk, i) => (
                <div key={spk.id} className={i < featuredSpeakers.length - 1 ? 'pub-spk-border' : ''} style={{ padding: '2.25rem 1.5rem', textAlign: 'center' }}>
                  {spk.photo ? (
                    <img src={`http://localhost:3001${spk.photo}`} alt={spk.fullName}
                      style={{ width: 78, height: 78, borderRadius: '50%', objectFit: 'cover', margin: '0 auto 1rem', display: 'block' }} />
                  ) : (
                    <div style={{ width: 78, height: 78, borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.7rem', fontWeight: 600, color: 'var(--ivory)', background: avatarColors[i % avatarColors.length] }}>{getInitials(spk.fullName)}</div>
                  )}
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem', fontWeight: 600 }}>{spk.fullName}</div>
                  {spk.title && <div style={{ marginTop: '0.125rem', fontSize: '0.72rem', color: 'var(--graphite)' }}>{spk.title}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <section style={{ padding: '4rem 0' }}>
        <div className="mx-auto max-w-[1120px] px-8">
          <div className="pub-grid-about" style={{ alignItems: 'start' }}>
            <div>
              <span className="eyebrow">Etkinlik Hakkında</span>
              <h2 style={{ marginTop: '0.875rem', marginBottom: '1.25rem', fontSize: '2.6rem' }}>Fikirlerin<br />buluştuğu iki gün</h2>
              <div style={{ color: 'var(--graphite)', fontSize: '1.04rem', lineHeight: 1.7 }}>
                {hasDescription ? <p>{event.description}</p> : <p>Teknolojiye ilgi duyan öğrencileri, araştırmacıları ve uygulayıcıları bir araya getirmek amacıyla düzenlenen akademik bir etkinliktir.</p>}
                <p style={{ marginTop: '1rem' }}>Program; öğrenci topluluklarının, akademik danışmanların ve gönüllü ekiplerin ortak emeğiyle hazırlanıyor.</p>
              </div>
              <Link href={`/e/${slug}/hakkinda`} className="btn btn-ghost" style={{ marginTop: '1.5rem' }}>Devamını Oku</Link>
            </div>
            {hasStats ? (
              <div style={{ borderTop: '1px solid var(--stone-soft)' }}>
                {hasSpeakers && <div className="flex items-center justify-between" style={{ padding: '1rem 0', borderBottom: '1px solid var(--stone-soft)' }}><span style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--graphite)' }}>Konuşmacı</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem', fontWeight: 600 }}>{speakers.length}+</span></div>}
                {hasSessions && <div className="flex items-center justify-between" style={{ padding: '1rem 0', borderBottom: '1px solid var(--stone-soft)' }}><span style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--graphite)' }}>Oturum</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem', fontWeight: 600 }}>{sessions.length}</span></div>}
                {hasSponsors && <div className="flex items-center justify-between" style={{ padding: '1rem 0', borderBottom: '1px solid var(--stone-soft)' }}><span style={{ fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--graphite)' }}>Sponsor Kurum</span><span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.25rem', fontWeight: 600 }}>{sponsors.length}</span></div>}
              </div>
            ) : (
              <div className="flex items-center justify-center text-center" style={{ border: '1px solid var(--stone-soft)', background: 'var(--paper)', padding: '4rem 2rem' }}>
                <div>
                  <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '3rem', fontWeight: 600, color: 'var(--wine)', opacity: 0.2 }}>✦</div>
                  <p style={{ marginTop: '1rem', fontSize: '0.875rem', color: 'var(--graphite)' }}>Program detayları yakında açıklanacak.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}