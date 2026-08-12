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

/** Kullanıcı protokolsüz girdiyse (ör. "instagram.com/kurum") başına https:// ekle. */
function normalizeUrl(value: string): string {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

// 24x24 viewBox, currentColor ile dolan marka ikonları
const ICONS: Record<string, string> = {
  instagram:
    'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
  twitter:
    'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  facebook:
    'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  linkedin:
    'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z',
  youtube:
    'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
};

export function PublicFooter({ tenant, event, slug }: PublicFooterProps) {
  const hasDescription = isValidDescription(event?.description, slug);

  const headingStyle = { marginBottom: '0.7rem', fontSize: '0.66rem', letterSpacing: '0.2em', textTransform: 'uppercase' as const, color: 'var(--stone)' };
  const lineStyle = { fontSize: '0.85rem', color: 'rgba(239,235,226,0.7)', lineHeight: 1.9 };

  const contactLines = [event?.venue, event?.venueAddress, tenant.contactEmail].filter(Boolean) as string[];

  const socials = [
    { key: 'instagram', label: 'Instagram', url: tenant.instagram },
    { key: 'twitter', label: 'X', url: tenant.twitter },
    { key: 'facebook', label: 'Facebook', url: tenant.facebook },
    { key: 'linkedin', label: 'LinkedIn', url: tenant.linkedin },
    { key: 'youtube', label: 'YouTube', url: tenant.youtube },
  ].filter((s) => s.url);

  return (
    <footer style={{ marginTop: '2.5rem', padding: '2.75rem 0 1.75rem', background: 'var(--ink)', color: 'var(--ivory)' }}>
      <div style={{ maxWidth: 'var(--maxw)', margin: '0 auto', padding: '0 32px' }}>

        {/* Üst satır — marka solda, iletişim & medya sağda */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '2rem 3.5rem',
          paddingBottom: '1.75rem',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          {/* Marka */}
          <div style={{ minWidth: '200px' }}>
            <div style={{ fontSize: '1.25rem', fontWeight: 600, letterSpacing: '.01em' }}>{tenant.name}</div>
            {hasDescription && (
              <p style={{ marginTop: '0.5rem', maxWidth: '38ch', fontSize: '0.82rem', color: 'rgba(239,235,226,0.5)', lineHeight: 1.6 }}>
                {event!.description}
              </p>
            )}
          </div>

          {/* İletişim & Medya */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem 3.5rem' }}>
            {contactLines.length > 0 && (
              <div>
                <div style={headingStyle}>İletişim</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {event?.venue && <span style={lineStyle}>{event.venue}</span>}
                  {event?.venueAddress && <span style={lineStyle}>{event.venueAddress}</span>}
                  {tenant.contactEmail && (
                    <a href={`mailto:${tenant.contactEmail}`} style={lineStyle}>{tenant.contactEmail}</a>
                  )}
                </div>
              </div>
            )}
            {tenant.website && (
              <div>
                <div style={headingStyle}>Medya</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <a href={normalizeUrl(tenant.website)} target="_blank" rel="noreferrer" style={lineStyle}>{tenant.website}</a>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sosyal medya ikonları — ortalı */}
        {socials.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', padding: '2.25rem 0 1.5rem' }}>
            {socials.map((s) => (
              <a
                key={s.key}
                href={normalizeUrl(s.url as string)}
                target="_blank"
                rel="noreferrer"
                aria-label={s.label}
                className="foot-social"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d={ICONS[s.key]} />
                </svg>
              </a>
            ))}
          </div>
        )}

        {/* Telif — ortalı */}
        <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'rgba(239,235,226,0.4)', letterSpacing: '.02em' }}>
          © {new Date().getFullYear()} {tenant.name} · Tüm hakları saklıdır · Etkinlik Platformu ile hazırlanmıştır
        </div>
      </div>
    </footer>
  );
}
