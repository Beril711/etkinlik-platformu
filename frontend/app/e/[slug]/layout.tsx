import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getPublicEventContext } from '@/lib/api/public';
import { PublicNav } from './components/public-nav';
import { PublicFooter } from './components/public-footer';

interface PublicLayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export default async function PublicLayout({ children, params }: PublicLayoutProps) {
  const { slug } = await params;
  const context = await getPublicEventContext(slug);

  if (!context) notFound();

  const { tenant, event } = context;

  return (
    <div className="min-h-screen" style={{ background: 'var(--ivory)', fontFamily: "'Jost', sans-serif", color: 'var(--ink)' }}>
      <PublicNav
        tenant={tenant}
        slug={slug}
        registrationUrl={(event as any)?.registrationUrl || null}
      />
      <main className="min-h-[70vh]">{children}</main>
      <PublicFooter tenant={tenant} event={event} slug={slug} />
    </div>
  );
}