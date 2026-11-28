import Link from 'next/link';
import { getDb, isDbConfigured } from '@/db';
import { intranetResources } from '@/db/schema';
import { isAuthenticated } from '@/lib/auth';
import { INITIAL_INTRANET_RESOURCES } from '@/lib/content';
import IntranetLoginForm from '@/components/IntranetLoginForm';

export const dynamic = 'force-dynamic';

export default async function IntranetPage() {
  const authed = await isAuthenticated('intranet');

  let resources = INITIAL_INTRANET_RESOURCES.map((r, i) => ({ id: i + 1, ...r }));
  if (authed && isDbConfigured()) {
    try {
      const rows = await getDb().select().from(intranetResources);
      if (rows.length > 0) resources = rows;
    } catch {
      // keep fallback
    }
  }

  return (
    <main className="panel-page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span className="eyebrow">Espace privé · Compagnie Colpo Di Scena</span>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', margin: 0 }}>Intranet</h1>
          </div>
          <Link href="/" className="btn btn-ghost btn-sm">← Retour au site</Link>
        </div>

        {!authed ? (
          <IntranetLoginForm />
        ) : (
          <div className="workshops-grid">
            {resources.map((res) => (
              <article key={res.id} className="workshop-card">
                <span className="dept-badge" style={{ alignSelf: 'start' }}>{res.category}</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', margin: 0 }}>
                  {res.title}
                </h2>
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {res.content}
                </p>
                {res.url && (
                  <a
                    href={res.url}
                    target={res.url.startsWith('/admin') ? undefined : '_blank'}
                    rel={res.url.startsWith('/admin') ? undefined : 'noopener noreferrer'}
                    className="btn btn-gold btn-sm"
                    style={{ marginTop: 'auto', alignSelf: 'start' }}
                  >
                    Ouvrir →
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
