import { notFound } from 'next/navigation';
import { getPublicEventContext } from '@/lib/api/public';
import { ContactForm } from './contact-form';

// 24x24 currentColor ikonlar
const ICONS: Record<string, string> = {
  mail: 'M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z',
  globe: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.94-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
  pin: 'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z',
};

function Icon({ name }: { name: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default async function IletisimPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getPublicEventContext(slug);
  if (!ctx) notFound();
  const { tenant, event } = ctx;

  const website = (tenant as any).website as string | null;
  const addressText = event?.venueAddress || event?.venue || tenant.name;
  const mapsQuery = encodeURIComponent([event?.venue, event?.venueAddress, tenant.name].filter(Boolean).join(', '));
  const mapOpenUrl = (event as any)?.venueMapUrl || `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapsQuery}&z=15&output=embed`;

  const infoItems = [
    tenant.contactEmail && { icon: 'mail', label: 'E-posta', value: tenant.contactEmail, href: `mailto:${tenant.contactEmail}` },
    website && { icon: 'globe', label: 'Web Sitesi', value: website, href: /^https?:\/\//i.test(website) ? website : `https://${website}` },
    { icon: 'pin', label: 'Adres', value: addressText, href: mapOpenUrl },
  ].filter(Boolean) as { icon: string; label: string; value: string; href: string }[];

  return (
    <section style={{ padding: '88px 0' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>
        <div style={{ marginBottom: '48px' }}>
          <span className="eyebrow">Bize Ulaşın</span>
          <h2 style={{ fontSize: '2.8rem', marginTop: '14px' }}>İletişim</h2>
        </div>

        {/* İki eşit kare: sol bordo form, sağ açık gri bilgi + harita */}
        <div className="pub-grid-2col" style={{ alignItems: 'stretch', gap: '1.5rem' }}>

          {/* SOL — Bordo form paneli */}
          <div style={{ background: 'var(--wine)', color: 'var(--ivory)', borderRadius: '14px', padding: '2.25rem' }}>
            <div style={{ fontSize: '.72rem', fontWeight: 500, letterSpacing: '.28em', textTransform: 'uppercase', color: 'rgba(243,240,232,.75)' }}>Bize Yazın</div>
            <h3 style={{ fontSize: '1.9rem', margin: '10px 0 1.75rem', color: 'var(--ivory)' }}>Sorunuz mu var?</h3>
            <ContactForm tenantId={tenant.id} eventId={event?.id} onDark />
          </div>

          {/* SAĞ — Açık gri zeminde bordo mini kartlar + harita */}
          <div style={{ background: '#E9E5DD', borderRadius: '14px', padding: '2.25rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {event?.description && (
              <p style={{ color: 'var(--graphite)', fontSize: '.98rem', lineHeight: 1.7 }}>
                {event.description}
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {infoItems.map(item => (
                <a key={item.label} href={item.href} target="_blank" rel="noreferrer"
                  style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: 'var(--wine)', color: 'var(--ivory)', borderRadius: '12px', padding: '18px 20px', textDecoration: 'none' }}>
                  <span style={{ color: 'var(--ivory)' }}><Icon name={item.icon} /></span>
                  <div style={{ fontSize: '.64rem', letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(243,240,232,.7)' }}>{item.label}</div>
                  <div style={{ fontSize: '.92rem', color: 'var(--ivory)', wordBreak: 'break-word' }}>{item.value}</div>
                </a>
              ))}
            </div>

            {/* Harita */}
            <div style={{ border: '1px solid var(--stone-soft)', borderRadius: '12px', overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
              <iframe
                src={mapEmbedUrl}
                title="Harita"
                width="100%"
                height="240"
                style={{ border: 0, display: 'block', flex: 1, minHeight: '220px' }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <a href={mapOpenUrl} target="_blank" rel="noreferrer"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '12px 16px', background: 'var(--ink)', color: 'var(--ivory)', textDecoration: 'none', fontSize: '.8rem', letterSpacing: '.05em' }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{addressText}</span>
                <span style={{ letterSpacing: '.14em', textTransform: 'uppercase', fontSize: '.66rem', whiteSpace: 'nowrap' }}>Haritalar'da Aç →</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
