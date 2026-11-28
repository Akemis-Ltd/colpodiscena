'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AdminPayload {
  reviews: {
    id: number;
    authorName: string;
    authorEmail: string;
    showTitle: string;
    rating: number;
    quote: string;
    status: string;
    createdAt: string;
  }[];
  registrations: {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    selectedDates: string;
    notes: string;
    status: string;
    workshopCity: string | null;
    workshopTitle: string | null;
    createdAt: string;
  }[];
  inquiries: {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    organization: string;
    subject: string;
    message: string;
    newsletterOptIn: boolean;
    createdAt: string;
  }[];
  tourDates: {
    id: number;
    showTitle: string;
    eventDateLabel: string;
    city: string;
    venue: string;
    details: string;
  }[];
}

export default function AdminPage() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const res = await fetch('/api/admin/data');
    if (res.status === 401) {
      setAuthRequired(true);
      setData(null);
    } else if (res.ok) {
      setAuthRequired(false);
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setError('Mot de passe administrateur incorrect.');
      return;
    }
    setPassword('');
    await loadData();
  }

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthRequired(true);
    setData(null);
  }

  async function runAction(payload: Record<string, unknown>) {
    await fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    await loadData();
  }

  async function handleAddTourDate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const showSlug = String(fd.get('showSlug') || 'une-ombre-qui-marche');
    const showTitle = showSlug === 'richard-3' ? 'Richard 3' : 'Une Ombre Qui Marche';
    await runAction({
      action: 'add_tour_date',
      showSlug,
      showTitle,
      eventDateLabel: String(fd.get('eventDateLabel') || ''),
      city: String(fd.get('city') || ''),
      venue: String(fd.get('venue') || ''),
      details: String(fd.get('details') || ''),
      bookingUrl: String(fd.get('bookingUrl') || ''),
    });
    form.reset();
  }

  return (
    <main className="panel-page">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
          <div>
            <span className="eyebrow">Back-office · Neon Postgres</span>
            <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', margin: 0 }}>Administration Colpo Di Scena</h1>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link href="/" className="btn btn-ghost btn-sm">← Retour au site</Link>
            {!authRequired && data && (
              <button type="button" className="btn btn-gold btn-sm" onClick={handleLogout}>
                Déconnexion
              </button>
            )}
          </div>
        </div>

        {loading && <p style={{ color: 'var(--text-muted)' }}>Chargement…</p>}

        {!loading && authRequired && (
          <div className="panel-card" style={{ maxWidth: '460px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Connexion Administrateur</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Saisissez le mot de passe défini dans la variable d’environnement <code>ADMIN_PASSWORD</code> sur Vercel.
            </p>
            <form onSubmit={handleLogin} className="contact-form">
              <label>
                Mot de passe
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                />
              </label>
              <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                Se connecter
              </button>
              {error && <div className="form-status error">{error}</div>}
            </form>
          </div>
        )}

        {!loading && data && (
          <>
            {/* Tour Dates */}
            <section className="panel-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Dates de tournée ({data.tourDates.length})
              </h2>
              <form onSubmit={handleAddTourDate} className="contact-form" style={{ marginBottom: '1.5rem' }}>
                <div className="form-row">
                  <label>
                    Spectacle
                    <select name="showSlug" defaultValue="une-ombre-qui-marche">
                      <option value="une-ombre-qui-marche">Une Ombre Qui Marche</option>
                      <option value="richard-3">Richard 3</option>
                    </select>
                  </label>
                  <label>
                    Date affichée
                    <input type="text" name="eventDateLabel" required placeholder="Ex. 15 Juin 2026" />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Ville
                    <input type="text" name="city" required placeholder="Ex. Bayonne" />
                  </label>
                  <label>
                    Lieu / Salle
                    <input type="text" name="venue" placeholder="Ex. Théâtre Michel Portal" />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Détails
                    <input type="text" name="details" placeholder="Tout public · 20h30" />
                  </label>
                  <label>
                    Lien de réservation (HelloAsso, etc.)
                    <input type="url" name="bookingUrl" placeholder="https://www.helloasso.com/..." />
                  </label>
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
                  + Ajouter une date
                </button>
              </form>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Spectacle</th>
                      <th>Date</th>
                      <th>Ville / Lieu</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tourDates.map((d) => (
                      <tr key={d.id}>
                        <td><strong>{d.showTitle}</strong></td>
                        <td>{d.eventDateLabel}</td>
                        <td>{d.city}{d.venue ? ` — ${d.venue}` : ''}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => runAction({ action: 'delete_tour_date', id: d.id })}
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Reviews Moderation */}
            <section className="panel-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Avis spectateurs ({data.reviews.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Auteur</th>
                      <th>Spectacle</th>
                      <th>Avis</th>
                      <th>Statut</th>
                      <th>Modération</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.reviews.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.authorName}</strong><br /><small>{r.authorEmail}</small></td>
                        <td>{r.showTitle} ({r.rating}★)</td>
                        <td style={{ maxWidth: '380px' }}>{r.quote}</td>
                        <td><span className={`status-chip ${r.status}`}>{r.status}</span></td>
                        <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          {r.status !== 'approved' && (
                            <button
                              type="button"
                              className="btn btn-gold btn-sm"
                              onClick={() => runAction({ action: 'review_status', id: r.id, status: 'approved' })}
                            >
                              Approuver
                            </button>
                          )}
                          {r.status === 'approved' && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => runAction({ action: 'review_status', id: r.id, status: 'pending' })}
                            >
                              Masquer
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => runAction({ action: 'delete_review', id: r.id })}
                          >
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Workshop Registrations */}
            <section className="panel-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Pré-inscriptions Ateliers ({data.registrations.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Participant</th>
                      <th>Atelier</th>
                      <th>Dates</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.registrations.map((reg) => (
                      <tr key={reg.id}>
                        <td><strong>{reg.fullName}</strong><br />{reg.email}<br />{reg.phone}</td>
                        <td>{reg.workshopCity} — {reg.workshopTitle}</td>
                        <td>{reg.selectedDates}</td>
                        <td>{reg.notes}</td>
                      </tr>
                    ))}
                    {data.registrations.length === 0 && (
                      <tr><td colSpan={4} style={{ color: 'var(--text-muted)' }}>Aucune pré-inscription enregistrée pour le moment.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Inquiries & Newsletter */}
            <section className="panel-card" style={{ padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                Messages, Devis &amp; Newsletter ({data.inquiries.length})
              </h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Contact</th>
                      <th>Objet</th>
                      <th>Message</th>
                      <th>Newsletter</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.inquiries.map((inq) => (
                      <tr key={inq.id}>
                        <td>
                          <strong>{inq.fullName}</strong><br />
                          {inq.email}{inq.phone ? ` · ${inq.phone}` : ''}
                          {inq.organization ? <><br /><small>{inq.organization}</small></> : null}
                        </td>
                        <td>{inq.subject}</td>
                        <td style={{ maxWidth: '380px' }}>{inq.message}</td>
                        <td>{inq.newsletterOptIn ? '✓ Oui' : 'Non'}</td>
                      </tr>
                    ))}
                    {data.inquiries.length === 0 && (
                      <tr><td colSpan={4} style={{ color: 'var(--text-muted)' }}>Aucun message reçu pour le moment.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
