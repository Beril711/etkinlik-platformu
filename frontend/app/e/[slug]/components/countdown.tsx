'use client';

import { useEffect, useState } from 'react';

interface CountdownProps {
  targetDate: string;
}

function calcRemaining(target: Date) {
  const diff = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
  return {
    total: diff,
    days: String(Math.floor(diff / 86400)).padStart(2, '0'),
    hours: String(Math.floor((diff % 86400) / 3600)).padStart(2, '0'),
    minutes: String(Math.floor((diff % 3600) / 60)).padStart(2, '0'),
    seconds: String(diff % 60).padStart(2, '0'),
  };
}

const LABELS: Record<string, string> = {
  days: 'Gün',
  hours: 'Saat',
  minutes: 'Dakika',
  seconds: 'Saniye',
};

export function Countdown({ targetDate }: CountdownProps) {
  const target = new Date(targetDate);
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState({ total: 0, days: '00', hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    setMounted(true);
    setTime(calcRemaining(target));
    const id = setInterval(() => setTime(calcRemaining(target)), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (!mounted) {
    return (
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        {['Gün', 'Saat', 'Dakika', 'Saniye'].map((label) => (
          <div key={label} style={{ minWidth: '80px', padding: '16px', textAlign: 'center', background: 'var(--paper)', border: '1px solid var(--stone-soft)' }}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.25rem', fontWeight: 600, lineHeight: 1, color: 'var(--wine)' }}>00</div>
            <div style={{ marginTop: '8px', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--graphite)' }}>{label}</div>
          </div>
        ))}
      </div>
    );
  }

  if (time.total <= 0) {
    return (
      <div style={{ display: 'inline-block', padding: '12px 24px', background: 'var(--wine-tint)', border: '1px solid var(--wine-tint)' }}>
        <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '1.25rem', fontWeight: 600, color: 'var(--wine)' }}>
          Etkinlik sona erdi
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
      {(['days', 'hours', 'minutes', 'seconds'] as const).map((key) => (
        <div key={key} style={{ minWidth: '80px', padding: '16px', textAlign: 'center', background: 'var(--paper)', border: '1px solid var(--stone-soft)' }}>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.25rem', fontWeight: 600, lineHeight: 1, color: 'var(--wine)' }}>
            {time[key]}
          </div>
          <div style={{ marginTop: '8px', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.2em', color: 'var(--graphite)' }}>
            {LABELS[key]}
          </div>
        </div>
      ))}
    </div>
  );
}