'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  getTenantEvents,
  getEventSessions,
  getEventSpeakers,
  getEventSponsors,
} from '@/lib/api/public';
import type { Event } from '@/lib/types/public';

interface EventsCarouselModalProps {
  tenantId: string;
  tenantName: string;
  isOpen: boolean;
  onClose: () => void;
}

interface EventStats {
  sessions: number;
  speakers: number;
  sponsors: number;
}

const AUTO_ROTATE_MS = 10000;
const TRANSITION_MS = 260;
const GOLD = '#C9A24B';

function truncate(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max).trim() + '…';
}

function getMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const letters = words.slice(0, 2).map((w) => w.charAt(0).toLocaleUpperCase('tr-TR'));
  return letters.join('') || '•';
}

export function EventsCarouselModal({ tenantId, tenantName, isOpen, onClose }: EventsCarouselModalProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [stats, setStats] = useState<EventStats | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const raf1 = requestAnimationFrame(() => {
        const raf2 = requestAnimationFrame(() => setVisible(true));
        return () => cancelAnimationFrame(raf2);
      });
      return () => cancelAnimationFrame(raf1);
    } else {
      setVisible(false);
      const t = setTimeout(() => setMounted(false), TRANSITION_MS);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    getTenantEvents(tenantId)
      .then((all) => {
        const usable = all
          .filter((e) => e.isActive)
          .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
        setEvents(usable);
        setIndex(0);
      })
      .finally(() => setLoading(false));
  }, [isOpen, tenantId]);

  useEffect(() => {
    if (!isOpen || events.length === 0) return;
    const current = events[index];
    if (!current) return;
    let cancelled = false;
    setStats(null);
    Promise.all([
      getEventSessions(current.id),
      getEventSpeakers(current.id),
      getEventSponsors(current.id),
    ]).then(([sessions, speakers, sponsors]) => {
      if (cancelled) return;
      setStats({ sessions: sessions.length, speakers: speakers.length, sponsors: sponsors.length });
    });
    return () => { cancelled = true; };
  }, [isOpen, events, index]);

  useEffect(() => {
    if (!isOpen || events.length < 2) return;
    startTimer();
    return stopTimer;
  }, [isOpen, events.length, index]);

  function startTimer() {
    stopTimer();
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % events.length);
    }, AUTO_ROTATE_MS);
  }

  function stopTimer() {
    if (timerRef.current) clearInterval(timerRef.current);
  }

  function goTo(newIndex: number) {
    setIndex(((newIndex % events.length) + events.length) % events.length);
    startTimer();
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') goTo(index + 1);
      if (e.key === 'ArrowLeft') goTo(index - 1);
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!mounted) return null;

  const current = events[index];
  const startDate = current ? new Date(current.startDate) : null;
  const endDate = current ? new Date(current.endDate) : null;
  const fmtShort = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' });

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: visible ? 'rgba(27,25,22,0.6)' : 'rgba(27,25,22,0)',
        transition: `background ${TRANSITION_MS}ms ease`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '820px', width: '100%' }}>
        {!loading && events.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); goTo(index - 1); }}
            aria-label="Önceki etkinlik"
            style={{ ...arrowStyle, opacity: visible ? 1 : 0, transition: `opacity ${TRANSITION_MS}ms ease` }}
          >
            ‹
          </button>
        )}

        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            flex: 1,
            background: 'var(--ivory)',
            borderRadius: '18px',
            border: current?.isPublished ? `2px solid ${GOLD}` : '1px solid var(--stone-soft)',
            boxShadow: '0 24px 64px rgba(27,25,22,0.32)',
            opacity: visible ? 1 : 0,
            transform: visible ? 'scale(1)' : 'scale(0.96)',
            transition: `opacity ${TRANSITION_MS}ms ease, transform ${TRANSITION_MS}ms ease`,
            overflow: 'hidden',
            maxHeight: '86vh',
          }}
        >
          {loading && (
            <div style={{ padding: '64px 32px', textAlign: 'center', color: 'var(--graphite)' }}>
              Yükleniyor…
            </div>
          )}

          {!loading && events.length === 0 && (
            <div style={{ padding: '64px 32px', textAlign: 'center', color: 'var(--graphite)' }}>
              Henüz kayıtlı etkinlik bulunmuyor.
            </div>
          )}

          {!loading && current && startDate && endDate && (
            <div>
              {current.isPublished && (
                <div style={{ padding: '9px 28px', background: 'rgba(201,162,75,0.16)', borderBottom: `1px solid ${GOLD}`, fontSize: '0.66rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: '#8A6D2F', fontWeight: 600 }}>
                  ★ Şu An Yayında
                </div>
              )}

              {/* İKİ PANELLİ KART: krem taban tam genişlikte, bordo blok üzerinde
                  kavisli bir katman olarak durur. Sadece bilgi amaçlı — tıklanabilir
                  değil, hiçbir yere yönlendirmiyor. */}
              <div
                style={{
                  position: 'relative', width: '100%', minHeight: '300px',
                }}
                className="carousel-card-panels"
              >
                {/* TABAN — krem panel, tam genişlik */}
                <div className="carousel-card-base" style={{
                  minHeight: '300px', background: 'var(--paper)',
                  padding: '28px 30px 28px calc(38% + 30px)',
                  display: 'flex', flexDirection: 'column', justifyContent: 'center',
                }}>
                  <div>
                    {current.venue && <InfoRow icon="📍" text={current.venue} />}
                    {stats && <InfoRow icon="📋" text={`${stats.sessions} oturumluk program`} />}
                    {stats && <InfoRow icon="🎙" text={`${stats.speakers} konuşmacı`} />}
                    {stats && <InfoRow icon="🤝" text={`${stats.sponsors} sponsor kurum`} />}

                    {current.description && (
                      <p style={{ marginTop: '16px', fontSize: '0.86rem', lineHeight: 1.6, color: 'var(--graphite)' }}>
                        {truncate(current.description, 150)}
                      </p>
                    )}
                  </div>
                </div>

                {/* ÜST KATMAN — bordo blok, sağ kenarı ortadan dışa kabaran kavis */}
                <div className="carousel-card-overlay" style={{
                  position: 'absolute', top: 0, left: 0, height: '100%',
                  width: '38%', minWidth: '220px', background: 'var(--wine)',
                  padding: '30px 30px 30px 26px', display: 'flex', flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderTopRightRadius: '80px 50%',
                  borderBottomRightRadius: '80px 50%',
                }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '50%',
                    background: 'var(--ivory)', color: 'var(--wine)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: "'Cormorant Garamond', serif", fontSize: '1.35rem', fontWeight: 700,
                  }}>
                    {getMonogram(tenantName)}
                  </div>

                  <div>
                    <div style={{ width: '30px', height: '2px', background: GOLD, marginBottom: '14px' }} />
                    <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '1.7rem', fontWeight: 600, lineHeight: 1.2, color: 'var(--ivory)' }}>
                      {current.title}
                    </div>
                    <div style={{ marginTop: '12px', fontSize: '0.68rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: GOLD }}>
                      {fmtShort.format(startDate)} – {fmtShort.format(endDate)} {startDate.getFullYear()}
                    </div>
                  </div>
                </div>
              </div>

              {events.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '18px 0' }}>
                  {events.map((e, i) => (
                    <button
                      key={e.id}
                      onClick={() => goTo(i)}
                      aria-label={`${i + 1}. etkinliğe git`}
                      style={{
                        width: i === index ? '22px' : '8px', height: '8px', borderRadius: '4px', padding: 0, border: 'none',
                        cursor: 'pointer', transition: 'width .25s ease',
                        background: i === index ? 'var(--wine)' : 'var(--stone-soft)',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {!loading && events.length > 1 && (
          <button
            onClick={(e) => { e.stopPropagation(); goTo(index + 1); }}
            aria-label="Sonraki etkinlik"
            style={{ ...arrowStyle, opacity: visible ? 1 : 0, transition: `opacity ${TRANSITION_MS}ms ease` }}
          >
            ›
          </button>
        )}
      </div>
    </div>
  );
}

function InfoRow({ icon, text }: { icon: string; text: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 0' }}>
      <span style={{
        width: '26px', height: '26px', borderRadius: '50%', background: 'var(--wine)',
        color: 'var(--ivory)', fontSize: '0.72rem', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexShrink: 0,
      }}>
        {icon}
      </span>
      <span style={{ fontSize: '0.85rem', color: 'var(--ink)' }}>{text}</span>
    </div>
  );
}

const arrowStyle: CSSProperties = {
  flexShrink: 0, width: '42px', height: '42px', borderRadius: '50%',
  border: '1px solid rgba(243,240,232,0.5)', background: 'rgba(27,25,22,0.35)',
  fontSize: '1.5rem', color: 'var(--ivory)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  lineHeight: 1,
};