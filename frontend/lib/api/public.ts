import type {
  Announcement,
  Event,
  Session,
  Speaker,
  Sponsor,
  Tenant,
} from '@/lib/types/public';

// Backend'in gerçek adresini .env.local içinde NEXT_PUBLIC_API_URL olarak tanımla.
// Örn: NEXT_PUBLIC_API_URL=http://localhost:4000/api
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

class PublicApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'PublicApiError';
  }
}

async function apiGet<T>(path: string, revalidateSeconds = 0): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    // Public sayfalar sık değişmeyen veri gösteriyor; 60 sn'de bir yeniden doğrulanır.
    next: { revalidate: revalidateSeconds },
  });

  if (!res.ok) {
    throw new PublicApiError(res.status, `${path} isteği başarısız oldu (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  try {
    return await apiGet<Tenant>(`/tenants/slug/${slug}`);
  } catch (err) {
    if (err instanceof PublicApiError && err.status === 404) return null;
    throw err;
  }
}

export async function getTenantEvents(tenantId: string): Promise<Event[]> {
  return apiGet<Event[]>(`/events/tenant/${tenantId}`);
}

/**
 * Public sitede tek bir "aktif" etkinlik gösteriyoruz: yayınlanmış etkinlikler
 * arasından tarihi en yakın olanı seçiyoruz. Backend'de "aktif etkinlik" alanı
 * eklenirse bu fonksiyon o alana göre güncellenmeli.
 */
export async function getPublishedEvent(tenantId: string): Promise<Event | null> {
  const events = await getTenantEvents(tenantId);
  const published = events.filter((e) => e.isActive);
  if (published.length === 0) return null;

  published.sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
  );
  return published[0];
}

export async function getEventSessions(eventId: string): Promise<Session[]> {
  return apiGet<Session[]>(`/sessions/event/${eventId}`);
}

export async function getEventSpeakers(eventId: string): Promise<Speaker[]> {
  return apiGet<Speaker[]>(`/speakers/event/${eventId}`);
}

export async function getEventSponsors(eventId: string): Promise<Sponsor[]> {
  return apiGet<Sponsor[]>(`/sponsors/event/${eventId}`);
}

export async function getEventAnnouncements(eventId: string): Promise<Announcement[]> {
  const announcements = await apiGet<Announcement[]>(`/announcements/event/${eventId}`);
  return announcements.filter((a) => a.isPublished);
}

/**
 * layout.tsx ve page.tsx'in ortak ihtiyacı: tenant + o tenant'ın aktif etkinliği.
 * Tenant bulunamazsa null döner (çağıran taraf notFound() tetikler).
 */
export async function getPublicEventContext(
  slug: string,
): Promise<{ tenant: Tenant; event: Event | null } | null> {
  const tenant = await getTenantBySlug(slug);
  if (!tenant) return null;

  const event = await getPublishedEvent(tenant.id);
  return { tenant, event };
}