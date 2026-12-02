'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import MediaUploadInput from '@/components/MediaUploadInput';
import WorldVisitsMap, { type VisitLocation } from '@/components/WorldVisitsMap';
import type { SiteContentSettings } from '@/lib/content';

interface ShowRow {
  id: number;
  slug: string;
  title: string;
  status: string;
  format: string;
  audience: string;
  pitch: string;
  note: string;
  credits: { role: string; name: string }[];
  heroImage: string;
  gallery: string[];
  pressPdf: string;
  teaserYoutubeId: string;
  history: { date: string; place: string; detail: string }[];
  sortOrder: number;
}

interface WorkshopRow {
  id: number;
  slug: string;
  city: string;
  dept: string;
  region: string;
  title: string;
  level: string;
  venue: string;
  schedule: string;
  price: string;
  dates: string[];
  registrationLinks: { label: string; url: string }[];
  summary: string;
  image: string;
  status: string;
  maxSpots: number;
  sortOrder: number;
}

interface TeamRow {
  id: number;
  name: string;
  role: string;
  image: string;
  bio: string;
  quote: string;
  training: string;
  sortOrder: number;
}

interface TourDateRow {
  id: number;
  showSlug: string;
  showTitle: string;
  eventDateLabel: string;
  eventDateIso: string | null;
  city: string;
  venue: string;
  details: string;
  bookingUrl: string;
  isUpcoming: boolean;
}

interface RegistrationRow {
  id: number;
  workshopId: number;
  fullName: string;
  email: string;
  phone: string;
  selectedDates: string;
  notes: string;
  status: string;
  workshopCity: string | null;
  workshopTitle: string | null;
  createdAt: string;
}

interface ReviewRow {
  id: number;
  authorName: string;
  authorEmail: string;
  showTitle: string;
  rating: number;
  quote: string;
  status: string;
  createdAt: string;
}

interface InquiryRow {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  newsletterOptIn: boolean;
  status: string;
  createdAt: string;
}

interface SiteStats {
  visitsToday: number;
  visits7d: number;
  visits30d: number;
  visitsTotal: number;
  mobileCount: number;
  desktopCount: number;
  bookingClicks: number;
  pdfClicks: number;
  videoClicks: number;
  dailySeries: { date: string; count: number }[];
  topReferrers: { source: string; count: number }[];
  locations: VisitLocation[];
  topCountries: { country: string; count: number }[];
}

interface AdminPayload {
  settings: SiteContentSettings;
  shows: ShowRow[];
  team: TeamRow[];
  tourDates: TourDateRow[];
  workshops: WorkshopRow[];
  registrations: RegistrationRow[];
  reviews: ReviewRow[];
  inquiries: InquiryRow[];
  stats: SiteStats;
}

type AdminTab =
  | 'stats'
  | 'workshops'
  | 'shows'
  | 'interventions'
  | 'registrations'
  | 'reviews'
  | 'inquiries'
  | 'content';

function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const esc = (v: string) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const csv = [headers.map(esc).join(';'), ...rows.map((r) => r.map(esc).join(';'))].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const EMPTY_WORKSHOP: Omit<WorkshopRow, 'id'> = {
  slug: '',
  city: '',
  dept: '31',
  region: 'Haute-Garonne',
  title: 'Stage · ',
  level: 'Adultes · Tous niveaux',
  venue: '',
  schedule: '',
  price: '',
  dates: [],
  registrationLinks: [],
  summary: '',
  image: '/assets/img/stage-jeu-masque.jpg',
  status: 'Ouvert 2026–2027',
  maxSpots: 12,
  sortOrder: 0,
};

const SHOW_STATUSES = ['En création', 'En tournée', 'Terminé'] as const;

function normalizeShowStatus(status: string): (typeof SHOW_STATUSES)[number] {
  const norm = status
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (norm.includes('creation')) return 'En création';
  if (norm.includes('termine')) return 'Terminé';
  return 'En tournée';
}

const EMPTY_SHOW: Omit<ShowRow, 'id'> = {
  slug: '',
  title: '',
  status: 'En tournée',
  format: 'Création Théâtre Clown',
  audience: 'Tout public',
  pitch: '',
  note: '',
  credits: [],
  heroImage: '/assets/img/une-ombre-spotlight.webp',
  gallery: [],
  pressPdf: '',
  teaserYoutubeId: '',
  history: [],
  sortOrder: 0,
};

const EMPTY_TEAM: Omit<TeamRow, 'id'> = {
  name: '',
  role: '',
  image: '',
  bio: '',
  quote: '',
  training: '',
  sortOrder: 0,
};

const EMPTY_TOUR_DATE: Omit<TourDateRow, 'id'> = {
  showSlug: 'une-ombre-qui-marche',
  showTitle: 'Une Ombre Qui Marche',
  eventDateLabel: '',
  eventDateIso: '',
  city: '',
  venue: '',
  details: '',
  bookingUrl: '',
  isUpcoming: true,
};

export default function AdminPage() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'forgot' | 'reset'>('login');
  const [resetToken, setResetToken] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [forgotId, setForgotId] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>('workshops');

  // Editors
  const [editingWorkshop, setEditingWorkshop] = useState<(Omit<WorkshopRow, 'id'> & { id?: number }) | null>(null);
  const [editingShow, setEditingShow] = useState<(Omit<ShowRow, 'id'> & { id?: number }) | null>(null);
  const [editingTeam, setEditingTeam] = useState<(Omit<TeamRow, 'id'> & { id?: number }) | null>(null);
  const [editingTourDate, setEditingTourDate] = useState<(Omit<TourDateRow, 'id'> & { id?: number }) | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<SiteContentSettings | null>(null);
  const [regFilter, setRegFilter] = useState('Tous');

  async function loadData() {
    setLoading(true);
    const res = await fetch('/api/admin/data');
    if (res.status === 401) {
      setAuthRequired(true);
      setData(null);
    } else if (res.ok) {
      const payload: AdminPayload = await res.json();
      setAuthRequired(false);
      setData(payload);
      setSettingsDraft(payload.settings);
    }
    setLoading(false);
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset');
    if (token) {
      setResetToken(token);
      setAuthView('reset');
      setAuthRequired(true);
      setLoading(false);
      return;
    }
    loadData();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  async function runAction(payload: Record<string, unknown>, successMsg?: string) {
    const res = await fetch('/api/admin/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j.error || 'Erreur lors de la sauvegarde.');
      return false;
    }
    if (successMsg) notify(successMsg);
    await loadData();
    return true;
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      setError('Identifiant ou mot de passe incorrect.');
      return;
    }
    setPassword('');
    await loadData();
  }

  async function handleForgotSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setAuthInfo('');
    const res = await fetch('/api/admin/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: forgotId }),
    });
    const j = await res.json();
    if (!res.ok) {
      setError(j.error || 'Erreur lors de la demande.');
      return;
    }
    setAuthInfo(j.message);
  }

  async function handleResetSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setAuthInfo('');
    if (newPassword !== confirmPassword) {
      setError('Les deux mots de passe ne correspondent pas.');
      return;
    }
    const res = await fetch('/api/admin/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: resetToken, newPassword }),
    });
    const j = await res.json();
    if (!res.ok) {
      setError(j.error || 'Lien invalide ou expiré.');
      return;
    }
    window.history.replaceState({}, '', '/admin');
    setNewPassword('');
    setConfirmPassword('');
    setAuthView('login');
    await loadData();
    notify('Nouveau mot de passe enregistré !');
  }

  async function handleLogout() {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthRequired(true);
    setData(null);
  }

  async function handleSaveWorkshop(e: React.FormEvent) {
    e.preventDefault();
    if (!editingWorkshop) return;
    const slug =
      editingWorkshop.slug.trim() ||
      `${editingWorkshop.city}-${editingWorkshop.title}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const cleanDates = editingWorkshop.dates.map((s) => s.trim()).filter(Boolean);
    const cleanLinks = editingWorkshop.registrationLinks
      .map((l) => ({ label: l.label.trim() || 'S’inscrire ↗', url: l.url.trim() }))
      .filter((l) => Boolean(l.url));
    const ok = await runAction(
      {
        action: 'upsert_workshop',
        ...editingWorkshop,
        slug,
        dates: cleanDates,
        registrationLinks: cleanLinks,
      },
      'Atelier / Stage enregistré !'
    );
    if (ok) setEditingWorkshop(null);
  }

  async function handleSaveShow(e: React.FormEvent) {
    e.preventDefault();
    if (!editingShow) return;
    const slug =
      editingShow.slug.trim() ||
      editingShow.title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const cleanCredits = editingShow.credits
      .map((c) => ({ role: c.role.trim(), name: c.name.trim() }))
      .filter((c) => c.role && c.name);
    const cleanGallery = editingShow.gallery.map((s) => s.trim()).filter(Boolean);
    const ok = await runAction(
      {
        action: 'upsert_show',
        ...editingShow,
        slug,
        credits: cleanCredits,
        gallery: cleanGallery,
      },
      'Spectacle enregistré !'
    );
    if (ok) setEditingShow(null);
  }

  async function handleSaveTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTeam) return;
    const ok = await runAction({ action: 'upsert_team', ...editingTeam }, 'Membre enregistré !');
    if (ok) setEditingTeam(null);
  }

  async function handleSaveTourDate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingTourDate) return;
    const matchedShow = data?.shows.find((s) => s.slug === editingTourDate.showSlug);
    const ok = await runAction(
      {
        action: 'upsert_tour_date',
        id: editingTourDate.id,
        showSlug: editingTourDate.showSlug,
        showTitle: matchedShow?.title || editingTourDate.showTitle || editingTourDate.showSlug,
        eventDateLabel: editingTourDate.eventDateLabel,
        eventDateIso: editingTourDate.eventDateIso || '',
        city: editingTourDate.city,
        venue: editingTourDate.venue,
        details: editingTourDate.details,
        bookingUrl: editingTourDate.bookingUrl,
        isUpcoming: editingTourDate.isUpcoming,
      },
      editingTourDate.id ? 'Date de tournée modifiée !' : 'Date de tournée ajoutée !'
    );
    if (ok) setEditingTourDate(null);
  }

  async function handleAddReview(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const ok = await runAction(
      {
        action: 'upsert_review',
        authorName: String(fd.get('authorName') || ''),
        showTitle: String(fd.get('showTitle') || 'Une Ombre Qui Marche'),
        rating: Number(fd.get('rating') || 5),
        quote: String(fd.get('quote') || ''),
        status: 'approved',
      },
      'Avis publié !'
    );
    if (ok) form.reset();
  }

  const pendingReviewsCount = data?.reviews.filter((r) => r.status === 'pending').length ?? 0;
  const newInquiriesCount = data?.inquiries.filter((i) => i.status === 'new').length ?? 0;

  return (
    <main className="panel-page">
      <div className="container">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <span className="eyebrow">Back-office CMS · Neon Postgres &amp; Vercel Blob</span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.6rem)', margin: 0 }}>
              Administration — Colpo Di Scena
            </h1>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link href="/" className="btn btn-ghost btn-sm">
              ← Voir le site public
            </Link>
            {!authRequired && data && (
              <button type="button" className="btn btn-gold btn-sm" onClick={handleLogout}>
                Déconnexion
              </button>
            )}
          </div>
        </div>

        {toast && (
          <div
            style={{
              background: 'rgba(56, 201, 138, 0.16)',
              border: '1px solid rgba(56, 201, 138, 0.4)',
              color: 'var(--green)',
              padding: '0.8rem 1.2rem',
              borderRadius: '12px',
              marginBottom: '1.25rem',
              fontWeight: 600,
            }}
          >
            ✓ {toast}
          </div>
        )}

        {loading && <p style={{ color: 'var(--text-muted)' }}>Chargement des données…</p>}

        {!loading && authRequired && (
          <div className="panel-card" style={{ maxWidth: '460px' }}>
            {authView === 'login' && (
              <>
                <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Connexion Administrateur</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Connectez-vous pour modifier les spectacles, ateliers, stages, textes, images, inscriptions et avis.
                </p>
                <form onSubmit={handleLogin} className="contact-form">
                  <label>
                    Identifiant ou Email
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      autoComplete="username"
                      placeholder="Colpodiscena ou colpodiscena.pro@gmail.com"
                    />
                  </label>
                  <label>
                    Mot de passe
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                    />
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                    <button type="submit" className="btn btn-primary">
                      Se connecter
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setAuthInfo('');
                        setAuthView('forgot');
                      }}
                      style={{ background: 'none', border: 0, color: 'var(--gold)', fontSize: '0.86rem', textDecoration: 'underline' }}
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>
                  {error && <div className="form-status error">{error}</div>}
                </form>
              </>
            )}

            {authView === 'forgot' && (
              <>
                <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Mot de passe oublié</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Saisissez votre identifiant ou adresse e-mail : un lien sécurisé (valable 1h) sera envoyé dans votre boîte aux lettres pour créer un nouveau mot de passe.
                </p>
                <form onSubmit={handleForgotSubmit} className="contact-form">
                  <label>
                    Identifiant ou Email
                    <input
                      type="text"
                      value={forgotId}
                      onChange={(e) => setForgotId(e.target.value)}
                      required
                      placeholder="colpodiscena.pro@gmail.com"
                    />
                  </label>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button type="submit" className="btn btn-primary">
                      Envoyer le lien par e-mail
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setError('');
                        setAuthInfo('');
                        setAuthView('login');
                      }}
                    >
                      Retour
                    </button>
                  </div>
                  {error && <div className="form-status error">{error}</div>}
                  {authInfo && <div className="form-status success">{authInfo}</div>}
                </form>
              </>
            )}

            {authView === 'reset' && (
              <>
                <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>Créer un nouveau mot de passe</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Choisissez un nouveau mot de passe (8 caractères minimum).
                </p>
                <form onSubmit={handleResetSubmit} className="contact-form">
                  <label>
                    Nouveau mot de passe
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="8 caractères minimum"
                    />
                  </label>
                  <label>
                    Confirmer le mot de passe
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      placeholder="Répétez le mot de passe"
                    />
                  </label>
                  <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                    Enregistrer &amp; me connecter
                  </button>
                  {error && <div className="form-status error">{error}</div>}
                </form>
              </>
            )}
          </div>
        )}

        {!loading && data && (
          <>
            {/* Navigation Tabs */}
            <div className="filter-pills" style={{ marginBottom: '1.75rem' }}>
              <button
                type="button"
                className={`pill ${tab === 'stats' ? 'active' : ''}`}
                onClick={() => setTab('stats')}
              >
                📊 Statistiques ({data.stats.visits30d} / 30j)
              </button>
              <button
                type="button"
                className={`pill ${tab === 'workshops' ? 'active' : ''}`}
                onClick={() => setTab('workshops')}
              >
                🎭 Ateliers &amp; Stages ({data.workshops.length})
              </button>
              <button
                type="button"
                className={`pill ${tab === 'shows' ? 'active' : ''}`}
                onClick={() => setTab('shows')}
              >
                🎬 Spectacles &amp; Dates ({data.shows.length})
              </button>
              <button
                type="button"
                className={`pill ${tab === 'interventions' ? 'active' : ''}`}
                onClick={() => setTab('interventions')}
              >
                🤝 Interventions sur-mesure (3)
              </button>
              <button
                type="button"
                className={`pill ${tab === 'registrations' ? 'active' : ''}`}
                onClick={() => setTab('registrations')}
              >
                📋 Inscriptions ({data.registrations.length})
              </button>
              <button
                type="button"
                className={`pill ${tab === 'reviews' ? 'active' : ''}`}
                onClick={() => setTab('reviews')}
              >
                ★ Avis ({data.reviews.length}
                {pendingReviewsCount > 0 ? ` · ${pendingReviewsCount} à valider` : ''})
              </button>
              <button
                type="button"
                className={`pill ${tab === 'inquiries' ? 'active' : ''}`}
                onClick={() => setTab('inquiries')}
              >
                ✉ Messages &amp; Newsletter ({data.inquiries.length}
                {newInquiriesCount > 0 ? ` · ${newInquiriesCount} nouv.` : ''})
              </button>
              <button
                type="button"
                className={`pill ${tab === 'content' ? 'active' : ''}`}
                onClick={() => setTab('content')}
              >
                ⚙️ Textes, Images &amp; Équipe
              </button>
            </div>

            {/* TAB 0: STATISTIQUES */}
            {tab === 'stats' && (() => {
              const s = data.stats;
              const maxDay = Math.max(1, ...s.dailySeries.map((d) => d.count));
              const totalDevices = s.mobileCount + s.desktopCount;
              const mobilePct = totalDevices ? Math.round((s.mobileCount / totalDevices) * 100) : 0;
              const desktopPct = totalDevices ? 100 - mobilePct : 0;
              return (
                <>
                  <section className="panel-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                      <div>
                        <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                          Fréquentation du site (sans cookies · RGPD)
                        </h2>
                        <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                          Mesure en temps réel stockée dans votre base Neon Postgres (hors robots).
                        </p>
                      </div>
                      <a
                        href="https://analytics.google.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-gold btn-sm"
                      >
                        Ouvrir Google Analytics (G-TGH7YCCMT6) ↗
                      </a>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                      {[
                        { label: 'Aujourd’hui', value: s.visitsToday, accent: 'var(--gold)' },
                        { label: '7 derniers jours', value: s.visits7d, accent: 'var(--text)' },
                        { label: '30 derniers jours', value: s.visits30d, accent: 'var(--text)' },
                        { label: 'Total visites', value: s.visitsTotal, accent: 'var(--green)' },
                        { label: 'Clics Réserver HelloAsso', value: s.bookingClicks, accent: '#ff8a93' },
                        { label: 'Téléchargements PDF', value: s.pdfClicks, accent: 'var(--gold)' },
                        { label: 'Lectures Teaser vidéo', value: s.videoClicks, accent: 'var(--gold)' },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          style={{
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--border)',
                            borderRadius: '12px',
                            padding: '1.1rem 1.25rem',
                          }}
                        >
                          <div style={{ fontSize: '0.74rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)' }}>
                            {kpi.label}
                          </div>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: kpi.accent, lineHeight: 1.2, marginTop: '0.3rem' }}>
                            {kpi.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 1rem', fontSize: '1.25rem' }}>
                      Visites par jour (14 derniers jours)
                    </h3>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(14, 1fr)',
                        gap: '0.45rem',
                        alignItems: 'end',
                        height: '180px',
                        padding: '1rem 0.5rem 0.25rem',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      {s.dailySeries.map((day) => {
                        const pct = Math.max(4, Math.round((day.count / maxDay) * 100));
                        return (
                          <div key={day.date} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: '0.35rem' }}>
                            <span style={{ fontSize: '0.72rem', color: 'var(--gold)', fontWeight: 600 }}>
                              {day.count > 0 ? day.count : ''}
                            </span>
                            <div
                              title={`${day.date} : ${day.count} visite(s)`}
                              style={{
                                width: '100%',
                                maxWidth: '34px',
                                height: `${pct}%`,
                                borderRadius: '6px 6px 2px 2px',
                                background: day.count > 0
                                  ? 'linear-gradient(180deg, var(--crimson) 0%, rgba(214,40,57,0.45) 100%)'
                                  : 'rgba(255,255,255,0.06)',
                              }}
                            />
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                              {day.date.slice(8, 10)}/{day.date.slice(5, 7)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </section>

                  <WorldVisitsMap
                    locations={s.locations ?? []}
                    topCountries={s.topCountries ?? []}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                    <section className="panel-card">
                      <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                        Sources de trafic (30 jours)
                      </h3>
                      {s.topReferrers.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          Les sources apparaîtront dès les prochaines visites sur colpodiscena.fr.
                        </p>
                      ) : (
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Origine</th>
                              <th>Visites</th>
                            </tr>
                          </thead>
                          <tbody>
                            {s.topReferrers.map((r) => (
                              <tr key={r.source}>
                                <td><strong>{r.source}</strong></td>
                                <td>{r.count}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </section>

                    <section className="panel-card">
                      <h3 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                        Appareils (30 jours)
                      </h3>
                      {totalDevices === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                          Aucune donnée d’appareil enregistrée pour le moment.
                        </p>
                      ) : (
                        <div style={{ display: 'grid', gap: '1rem' }}>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                              <span>📱 Mobile</span>
                              <strong>{mobilePct} % ({s.mobileCount})</strong>
                            </div>
                            <div style={{ height: '10px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                              <div style={{ width: `${mobilePct}%`, height: '100%', background: 'var(--crimson)' }} />
                            </div>
                          </div>
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                              <span>💻 Ordinateur</span>
                              <strong>{desktopPct} % ({s.desktopCount})</strong>
                            </div>
                            <div style={{ height: '10px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                              <div style={{ width: `${desktopPct}%`, height: '100%', background: 'var(--gold)' }} />
                            </div>
                          </div>
                        </div>
                      )}
                    </section>
                  </div>
                </>
              );
            })()}

            {/* TAB 1: WORKSHOPS & STAGES */}
            {tab === 'workshops' && (
              <section className="panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                    Gestion des cartes Ateliers &amp; Stages
                  </h2>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setEditingWorkshop({ ...EMPTY_WORKSHOP })}
                  >
                    + Ajouter un Atelier / Stage
                  </button>
                </div>

                {editingWorkshop && (
                  <form
                    onSubmit={handleSaveWorkshop}
                    className="contact-form"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--border-gold)',
                      borderRadius: '14px',
                      padding: '1.5rem',
                      marginBottom: '1.75rem',
                    }}
                  >
                    <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>
                      {editingWorkshop.id ? `Modifier : ${editingWorkshop.title}` : 'Nouvelle carte Atelier / Stage'}
                    </h3>
                    <div className="form-row">
                      <label>
                        Titre (commencer par « Stage » pour le style Stage)
                        <input
                          required
                          value={editingWorkshop.title}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, title: e.target.value })}
                        />
                      </label>
                      <label>
                        Statut affiché (badge)
                        <input
                          value={editingWorkshop.status}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, status: e.target.value })}
                          placeholder="Ouvert 2026–2027 / Stage Mars 2027 / En pause"
                        />
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Ville
                        <input
                          required
                          value={editingWorkshop.city}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, city: e.target.value })}
                        />
                      </label>
                      <label>
                        Département &amp; Région
                        <div style={{ display: 'grid', gridTemplateColumns: '90px 1fr', gap: '0.5rem' }}>
                          <input
                            value={editingWorkshop.dept}
                            onChange={(e) => setEditingWorkshop({ ...editingWorkshop, dept: e.target.value })}
                            placeholder="31"
                          />
                          <input
                            value={editingWorkshop.region}
                            onChange={(e) => setEditingWorkshop({ ...editingWorkshop, region: e.target.value })}
                            placeholder="Haute-Garonne"
                          />
                        </div>
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Lieu / Salle
                        <input
                          value={editingWorkshop.venue}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, venue: e.target.value })}
                        />
                      </label>
                      <label>
                        Horaires
                        <input
                          value={editingWorkshop.schedule}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, schedule: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Tarif
                        <input
                          value={editingWorkshop.price}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, price: e.target.value })}
                        />
                      </label>
                      <label>
                        Niveau / Public
                        <input
                          value={editingWorkshop.level}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, level: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Places max
                        <input
                          type="number"
                          value={editingWorkshop.maxSpots}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, maxSpots: Number(e.target.value) })}
                        />
                      </label>
                      <label>
                        Ordre d’affichage (0 = premier)
                        <input
                          type="number"
                          value={editingWorkshop.sortOrder}
                          onChange={(e) => setEditingWorkshop({ ...editingWorkshop, sortOrder: Number(e.target.value) })}
                        />
                      </label>
                    </div>
                    <MediaUploadInput
                      label="Image de la carte"
                      value={editingWorkshop.image}
                      onChange={(url) => setEditingWorkshop({ ...editingWorkshop, image: url })}
                    />
                    <label>
                      Description
                      <textarea
                        rows={3}
                        value={editingWorkshop.summary}
                        onChange={(e) => setEditingWorkshop({ ...editingWorkshop, summary: e.target.value })}
                      />
                    </label>
                    <div className="form-row">
                      <label>
                        Dates (une date par ligne)
                        <textarea
                          rows={5}
                          value={editingWorkshop.dates.join('\n')}
                          onChange={(e) =>
                            setEditingWorkshop({
                              ...editingWorkshop,
                              dates: e.target.value.split('\n'),
                            })
                          }
                        />
                      </label>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                          <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                            Liens d’inscription externes (optionnel — laisser vide pour inscription sur le site)
                          </span>
                          <button
                            type="button"
                            className="btn btn-gold btn-sm"
                            onClick={() =>
                              setEditingWorkshop({
                                ...editingWorkshop,
                                registrationLinks: [
                                  ...editingWorkshop.registrationLinks,
                                  { label: 'S’inscrire ↗', url: '' },
                                ],
                              })
                            }
                          >
                            + Ajouter un lien
                          </button>
                        </div>
                        {editingWorkshop.registrationLinks.length === 0 ? (
                          <div
                            style={{
                              padding: '0.85rem 1rem',
                              borderRadius: '10px',
                              border: '1px dashed var(--border)',
                              color: 'var(--text-muted)',
                              fontSize: '0.84rem',
                            }}
                          >
                            Aucun lien externe — le bouton « S’inscrire » ouvrira le formulaire du site.
                          </div>
                        ) : (
                          editingWorkshop.registrationLinks.map((lnk, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1.3fr auto',
                                gap: '0.45rem',
                                alignItems: 'center',
                              }}
                            >
                              <input
                                type="text"
                                placeholder="Texte du bouton (ex. S’inscrire ↗)"
                                value={lnk.label}
                                onChange={(e) => {
                                  const next = [...editingWorkshop.registrationLinks];
                                  next[idx] = { ...next[idx], label: e.target.value };
                                  setEditingWorkshop({ ...editingWorkshop, registrationLinks: next });
                                }}
                              />
                              <input
                                type="url"
                                placeholder="https://..."
                                value={lnk.url}
                                onChange={(e) => {
                                  const next = [...editingWorkshop.registrationLinks];
                                  next[idx] = { ...next[idx], url: e.target.value };
                                  setEditingWorkshop({ ...editingWorkshop, registrationLinks: next });
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                aria-label="Supprimer ce lien"
                                onClick={() => {
                                  const next = editingWorkshop.registrationLinks.filter((_, i) => i !== idx);
                                  setEditingWorkshop({ ...editingWorkshop, registrationLinks: next });
                                }}
                              >
                                ✕
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.7rem' }}>
                      <button type="submit" className="btn btn-primary btn-sm">
                        Enregistrer la carte
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingWorkshop(null)}>
                        Annuler
                      </button>
                    </div>
                  </form>
                )}

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Visuel</th>
                        <th>Ville &amp; Titre</th>
                        <th>Tarif &amp; Statut</th>
                        <th>Ordre</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.workshops.map((w) => (
                        <tr key={w.id}>
                          <td>
                            {w.image && (
                              <img
                                src={w.image}
                                alt={w.title}
                                style={{ width: '76px', height: '46px', objectFit: 'cover', borderRadius: '6px' }}
                              />
                            )}
                          </td>
                          <td>
                            <strong>{w.city} ({w.dept})</strong> — {w.title}
                            <br />
                            <small style={{ color: 'var(--text-muted)' }}>{w.venue}</small>
                          </td>
                          <td>
                            {w.price}
                            <br />
                            <span className="status-chip">{w.status}</span>
                          </td>
                          <td>{w.sortOrder}</td>
                          <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-gold btn-sm"
                              onClick={() => setEditingWorkshop({ ...w })}
                            >
                              Modifier
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                if (confirm(`Supprimer la carte « ${w.title} » ?`)) {
                                  runAction({ action: 'delete_workshop', id: w.id }, 'Carte supprimée.');
                                }
                              }}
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
            )}

            {/* TAB 2: SHOWS & TOUR DATES */}
            {tab === 'shows' && (
              <>
                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                      Nos Spectacles ({data.shows.length})
                    </h2>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setEditingShow({ ...EMPTY_SHOW })}
                    >
                      + Ajouter un Spectacle
                    </button>
                  </div>

                  {editingShow && (
                    <form
                      onSubmit={handleSaveShow}
                      className="contact-form"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--border-gold)',
                        borderRadius: '14px',
                        padding: '1.5rem',
                        marginBottom: '1.75rem',
                      }}
                    >
                      <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>
                        {editingShow.id ? `Modifier : ${editingShow.title}` : 'Nouveau spectacle'}
                      </h3>
                      {editingShow.slug && (
                        <div
                          style={{
                            padding: '0.85rem 1rem',
                            borderRadius: '10px',
                            background: 'rgba(214, 40, 57, 0.08)',
                            border: '1px solid var(--border-gold)',
                            fontSize: '0.88rem',
                          }}
                        >
                          <div style={{ color: 'var(--gold)', fontWeight: 700, marginBottom: '0.45rem' }}>
                            Dates, lieux et billetterie de ce spectacle (affichés sur l’accueil) :
                          </div>
                          {data.tourDates.filter((d) => d.showSlug === editingShow.slug).length === 0 ? (
                            <span style={{ color: 'var(--text-muted)' }}>
                              Aucune date enregistrée. Utilisez le bloc « Dates de tournée &amp; Réservations » ci-dessous.
                            </span>
                          ) : (
                            <div style={{ display: 'grid', gap: '0.45rem' }}>
                              {data.tourDates
                                .filter((d) => d.showSlug === editingShow.slug)
                                .map((d) => (
                                  <div
                                    key={d.id}
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '0.75rem',
                                      flexWrap: 'wrap',
                                    }}
                                  >
                                    <span>
                                      <strong>{d.eventDateLabel}</strong> — {d.venue ? `${d.venue} — ` : ''}
                                      {d.city}
                                    </span>
                                    <button
                                      type="button"
                                      className="btn btn-gold btn-sm"
                                      onClick={() => {
                                        setEditingShow(null);
                                        setEditingTourDate({ ...d, eventDateIso: d.eventDateIso || '' });
                                        requestAnimationFrame(() => {
                                          document.getElementById('tour-date-editor')?.scrollIntoView({
                                            behavior: 'smooth',
                                            block: 'center',
                                          });
                                        });
                                      }}
                                    >
                                      Modifier date / lieu
                                    </button>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      )}
                      <div className="form-row">
                        <label>
                          Titre du spectacle
                          <input
                            required
                            value={editingShow.title}
                            onChange={(e) => setEditingShow({ ...editingShow, title: e.target.value })}
                          />
                        </label>
                        <label>
                          Statut du spectacle
                          <select
                            value={normalizeShowStatus(editingShow.status)}
                            onChange={(e) => setEditingShow({ ...editingShow, status: e.target.value })}
                          >
                            <option value="En création">En création</option>
                            <option value="En tournée">En tournée</option>
                            <option value="Terminé">Terminé (masqué du site)</option>
                          </select>
                        </label>
                      </div>
                      <div className="form-row">
                        <label>
                          Format / Sous-titre
                          <input
                            value={editingShow.format}
                            onChange={(e) => setEditingShow({ ...editingShow, format: e.target.value })}
                          />
                        </label>
                        <label>
                          ID Vidéo YouTube (ex. 3hCh3oIrPfQ)
                          <input
                            value={editingShow.teaserYoutubeId}
                            onChange={(e) => setEditingShow({ ...editingShow, teaserYoutubeId: e.target.value })}
                          />
                        </label>
                      </div>
                      <MediaUploadInput
                        label="Photo principale du spectacle"
                        value={editingShow.heroImage}
                        onChange={(url) => setEditingShow({ ...editingShow, heroImage: url })}
                      />
                      <MediaUploadInput
                        label="Dossier de presse / artistique (PDF)"
                        value={editingShow.pressPdf}
                        onChange={(url) => setEditingShow({ ...editingShow, pressPdf: url })}
                        accept="application/pdf"
                        placeholder="/assets/docs/..."
                      />
                      <label>
                        Synopsis / Pitch
                        <textarea
                          rows={3}
                          value={editingShow.pitch}
                          onChange={(e) => setEditingShow({ ...editingShow, pitch: e.target.value })}
                        />
                      </label>
                      <label>
                        Note d’intention (optionnel)
                        <textarea
                          rows={2}
                          value={editingShow.note}
                          onChange={(e) => setEditingShow({ ...editingShow, note: e.target.value })}
                        />
                      </label>
                      <div className="form-row">
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Crédits du spectacle</span>
                            <button
                              type="button"
                              className="btn btn-gold btn-sm"
                              onClick={() =>
                                setEditingShow({
                                  ...editingShow,
                                  credits: [...editingShow.credits, { role: '', name: '' }],
                                })
                              }
                            >
                              + Ajouter un crédit
                            </button>
                          </div>
                          {editingShow.credits.map((c, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr auto',
                                gap: '0.45rem',
                                alignItems: 'center',
                              }}
                            >
                              <input
                                type="text"
                                placeholder="Rôle (ex. Mise en scène)"
                                value={c.role}
                                onChange={(e) => {
                                  const next = [...editingShow.credits];
                                  next[idx] = { ...next[idx], role: e.target.value };
                                  setEditingShow({ ...editingShow, credits: next });
                                }}
                              />
                              <input
                                type="text"
                                placeholder="Nom"
                                value={c.name}
                                onChange={(e) => {
                                  const next = [...editingShow.credits];
                                  next[idx] = { ...next[idx], name: e.target.value };
                                  setEditingShow({ ...editingShow, credits: next });
                                }}
                              />
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                aria-label="Supprimer ce crédit"
                                onClick={() =>
                                  setEditingShow({
                                    ...editingShow,
                                    credits: editingShow.credits.filter((_, i) => i !== idx),
                                  })
                                }
                              >
                                ✕
                              </button>
                            </div>
                          ))}
                        </div>
                        <label>
                          Photos galerie (1 URL par ligne)
                          <textarea
                            rows={4}
                            value={editingShow.gallery.join('\n')}
                            onChange={(e) =>
                              setEditingShow({
                                ...editingShow,
                                gallery: e.target.value.split('\n'),
                              })
                            }
                          />
                        </label>
                      </div>
                      <div style={{ display: 'flex', gap: '0.7rem' }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          Enregistrer le spectacle
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingShow(null)}>
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Photo</th>
                          <th>Spectacle</th>
                          <th>Statut</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.shows.map((s) => (
                          <tr key={s.id}>
                            <td>
                              {s.heroImage && (
                                <img
                                  src={s.heroImage}
                                  alt={s.title}
                                  style={{ width: '76px', height: '46px', objectFit: 'cover', borderRadius: '6px' }}
                                />
                              )}
                            </td>
                            <td>
                              <strong>{s.title}</strong>
                              <br />
                              <small style={{ color: 'var(--text-muted)' }}>{s.format}</small>
                            </td>
                            <td>
                              <select
                                aria-label={`Statut de ${s.title}`}
                                value={normalizeShowStatus(s.status)}
                                onChange={(e) => {
                                  const nextStatus = e.target.value;
                                  runAction(
                                    { action: 'upsert_show', ...s, status: nextStatus },
                                    nextStatus === 'Terminé'
                                      ? `« ${s.title} » marqué Terminé et retiré du site public.`
                                      : `Statut de « ${s.title} » mis à jour (${nextStatus}).`
                                  );
                                }}
                                style={{
                                  padding: '0.35rem 0.65rem',
                                  borderRadius: '999px',
                                  border: '1px solid var(--border-gold)',
                                  background:
                                    normalizeShowStatus(s.status) === 'Terminé'
                                      ? 'rgba(255,255,255,0.06)'
                                      : 'rgba(214, 40, 57, 0.14)',
                                  color:
                                    normalizeShowStatus(s.status) === 'Terminé'
                                      ? 'var(--text-muted)'
                                      : 'var(--cream)',
                                  fontSize: '0.82rem',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                <option value="En création">En création</option>
                                <option value="En tournée">En tournée</option>
                                <option value="Terminé">Terminé (masqué du site)</option>
                              </select>
                            </td>
                            <td style={{ display: 'flex', gap: '0.4rem' }}>
                              <button
                                type="button"
                                className="btn btn-gold btn-sm"
                                onClick={() => setEditingShow({ ...s, status: normalizeShowStatus(s.status) })}
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  if (confirm(`Supprimer le spectacle « ${s.title} » ?`)) {
                                    runAction({ action: 'delete_show', id: s.id }, 'Spectacle supprimé.');
                                  }
                                }}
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

                {/* Tour Dates */}
                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                      Dates de tournée &amp; Réservations ({data.tourDates.length})
                    </h2>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setEditingTourDate({
                          ...EMPTY_TOUR_DATE,
                          showSlug: data.shows[0]?.slug || 'une-ombre-qui-marche',
                          showTitle: data.shows[0]?.title || 'Une Ombre Qui Marche',
                        })
                      }
                    >
                      + Ajouter une date
                    </button>
                  </div>

                  {editingTourDate && (
                    <form
                      id="tour-date-editor"
                      onSubmit={handleSaveTourDate}
                      className="contact-form"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--border-gold)',
                        borderRadius: '14px',
                        padding: '1.5rem',
                        marginBottom: '1.75rem',
                      }}
                    >
                      <h3 style={{ fontFamily: 'var(--font-display)', margin: '0 0 0.5rem' }}>
                        {editingTourDate.id
                          ? `Modifier la date : ${editingTourDate.eventDateLabel}`
                          : 'Nouvelle date de tournée'}
                      </h3>
                      <div className="form-row">
                        <label>
                          Spectacle
                          <select
                            value={editingTourDate.showSlug}
                            onChange={(e) => {
                              const slug = e.target.value;
                              const show = data.shows.find((s) => s.slug === slug);
                              setEditingTourDate({
                                ...editingTourDate,
                                showSlug: slug,
                                showTitle: show?.title || slug,
                              });
                            }}
                          >
                            {data.shows.map((s) => (
                              <option key={s.slug} value={s.slug}>
                                {s.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Date affichée
                          <input
                            type="text"
                            required
                            value={editingTourDate.eventDateLabel}
                            onChange={(e) =>
                              setEditingTourDate({ ...editingTourDate, eventDateLabel: e.target.value })
                            }
                            placeholder="Ex. Sam. 16 Janvier 2027 · 20h30"
                          />
                        </label>
                      </div>
                      <div className="form-row">
                        <label>
                          Lieu / Salle (affiché sur la première page)
                          <input
                            type="text"
                            value={editingTourDate.venue}
                            onChange={(e) =>
                              setEditingTourDate({ ...editingTourDate, venue: e.target.value })
                            }
                            placeholder="Ex. Théâtre Le Petit Plateau"
                          />
                        </label>
                        <label>
                          Ville (affichée sur la première page)
                          <input
                            type="text"
                            required
                            value={editingTourDate.city}
                            onChange={(e) =>
                              setEditingTourDate({ ...editingTourDate, city: e.target.value })
                            }
                            placeholder="Ex. Bordeaux"
                          />
                        </label>
                      </div>
                      {(editingTourDate.venue || editingTourDate.city) && (
                        <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '-0.35rem' }}>
                          Aperçu sur l’accueil :{' '}
                          <strong style={{ color: 'var(--gold)' }}>
                            {editingTourDate.venue &&
                            editingTourDate.city &&
                            !editingTourDate.venue.toLowerCase().includes(editingTourDate.city.toLowerCase())
                              ? `${editingTourDate.venue} — ${editingTourDate.city}`
                              : editingTourDate.venue || editingTourDate.city}
                          </strong>
                        </div>
                      )}
                      <div className="form-row">
                        <label>
                          Lien de réservation (HelloAsso, etc.)
                          <input
                            type="url"
                            value={editingTourDate.bookingUrl}
                            onChange={(e) =>
                              setEditingTourDate({ ...editingTourDate, bookingUrl: e.target.value })
                            }
                            placeholder="https://www.helloasso.com/..."
                          />
                        </label>
                        <label>
                          Date de tri (optionnel, AAAA-MM-JJ)
                          <input
                            type="date"
                            value={editingTourDate.eventDateIso || ''}
                            onChange={(e) =>
                              setEditingTourDate({ ...editingTourDate, eventDateIso: e.target.value })
                            }
                          />
                        </label>
                      </div>
                      <label>
                        Précisions (optionnel)
                        <input
                          type="text"
                          value={editingTourDate.details}
                          onChange={(e) =>
                            setEditingTourDate({ ...editingTourDate, details: e.target.value })
                          }
                          placeholder="Ex. Tout public · Ouverture des portes 30 min avant"
                        />
                      </label>
                      <label className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={editingTourDate.isUpcoming}
                          onChange={(e) =>
                            setEditingTourDate({ ...editingTourDate, isUpcoming: e.target.checked })
                          }
                        />
                        <span>Date à venir (affichée sur la première page)</span>
                      </label>
                      <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          {editingTourDate.id ? 'Enregistrer les modifications' : 'Ajouter la date'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setEditingTourDate(null)}
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Spectacle</th>
                          <th>Date</th>
                          <th>Lieu &amp; Billetterie</th>
                          <th>Visibilité</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.tourDates.map((d) => (
                          <tr key={d.id}>
                            <td><strong>{d.showTitle}</strong></td>
                            <td>{d.eventDateLabel}</td>
                            <td>
                              {d.venue ? `${d.venue} — ` : ''}{d.city}
                              {d.bookingUrl && (
                                <>
                                  <br />
                                  <a href={d.bookingUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--gold)', fontSize: '0.8rem' }}>
                                    Lien billetterie ↗
                                  </a>
                                </>
                              )}
                            </td>
                            <td>
                              <span className={`status-chip ${d.isUpcoming ? 'approved' : 'pending'}`}>
                                {d.isUpcoming ? 'À venir (affichée)' : 'Archivée'}
                              </span>
                            </td>
                            <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn btn-gold btn-sm"
                                onClick={() => {
                                  setEditingTourDate({ ...d, eventDateIso: d.eventDateIso || '' });
                                  requestAnimationFrame(() => {
                                    document.getElementById('tour-date-editor')?.scrollIntoView({
                                      behavior: 'smooth',
                                      block: 'center',
                                    });
                                  });
                                }}
                              >
                                Modifier date / lieu
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() =>
                                  runAction(
                                    {
                                      action: 'upsert_tour_date',
                                      id: d.id,
                                      showSlug: d.showSlug,
                                      showTitle: d.showTitle,
                                      eventDateLabel: d.eventDateLabel,
                                      eventDateIso: d.eventDateIso || '',
                                      city: d.city,
                                      venue: d.venue,
                                      details: d.details,
                                      bookingUrl: d.bookingUrl,
                                      isUpcoming: !d.isUpcoming,
                                    },
                                    'Visibilité mise à jour.'
                                  )
                                }
                              >
                                {d.isUpcoming ? 'Archiver' : 'Afficher'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  if (confirm(`Supprimer la date « ${d.eventDateLabel} » ?`)) {
                                    runAction({ action: 'delete_tour_date', id: d.id }, 'Date supprimée.');
                                  }
                                }}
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
              </>
            )}

            {/* TAB: INTERVENTIONS SUR-MESURE */}
            {tab === 'interventions' && settingsDraft && (
              <form
                className="contact-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  const cleaned = {
                    ...settingsDraft,
                    entreprisePoints: (settingsDraft.entreprisePoints ?? []).map((s) => s.trim()).filter(Boolean),
                    soinsPoints: (settingsDraft.soinsPoints ?? []).map((s) => s.trim()).filter(Boolean),
                    scolairePoints: (settingsDraft.scolairePoints ?? []).map((s) => s.trim()).filter(Boolean),
                  };
                  setSettingsDraft(cleaned);
                  runAction(
                    { action: 'save_settings', settings: cleaned },
                    'Interventions sur-mesure mises à jour !'
                  );
                }}
              >
                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                        1. Intervention en Entreprise
                      </h2>
                      <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
                        Team Building · Éloquence · Jeux de rôle
                      </p>
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Enregistrer
                    </button>
                  </div>
                  <div className="contact-form">
                    <div className="form-row">
                      <label>
                        Titre
                        <input
                          value={settingsDraft.entrepriseTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, entrepriseTitle: e.target.value })
                          }
                        />
                      </label>
                      <MediaUploadInput
                        label="Photo Entreprise"
                        value={settingsDraft.entrepriseImage}
                        onChange={(url) =>
                          setSettingsDraft({ ...settingsDraft, entrepriseImage: url })
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label>
                        Description
                        <textarea
                          rows={4}
                          value={settingsDraft.entrepriseLead}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, entrepriseLead: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Points clés / Modules (1 par ligne)
                        <textarea
                          rows={4}
                          value={(settingsDraft.entreprisePoints ?? []).join('\n')}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              entreprisePoints: e.target.value.split('\n'),
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                </section>

                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                        2. Intervention en Milieu de Soins
                      </h2>
                      <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
                        Hôpital · EHPAD · Maison Senior
                      </p>
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Enregistrer
                    </button>
                  </div>
                  <div className="contact-form">
                    <div className="form-row">
                      <label>
                        Titre
                        <input
                          value={settingsDraft.soinsTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, soinsTitle: e.target.value })
                          }
                        />
                      </label>
                      <MediaUploadInput
                        label="Photo Milieu de Soins"
                        value={settingsDraft.soinsImage}
                        onChange={(url) =>
                          setSettingsDraft({ ...settingsDraft, soinsImage: url })
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label>
                        Description
                        <textarea
                          rows={4}
                          value={settingsDraft.soinsLead}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, soinsLead: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Points clés / Engagements (1 par ligne)
                        <textarea
                          rows={4}
                          value={(settingsDraft.soinsPoints ?? []).join('\n')}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              soinsPoints: e.target.value.split('\n'),
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                </section>

                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
                    <div>
                      <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                        3. Associations &amp; Établissements Scolaires
                      </h2>
                      <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0', fontSize: '0.88rem' }}>
                        Oraux d’examen · Entretiens d’embauche · Prise de parole en public · Confiance en soi
                      </p>
                    </div>
                    <button type="submit" className="btn btn-primary btn-sm">
                      Enregistrer
                    </button>
                  </div>
                  <div className="contact-form">
                    <div className="form-row">
                      <label>
                        Titre
                        <input
                          value={settingsDraft.scolaireTitle}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, scolaireTitle: e.target.value })
                          }
                        />
                      </label>
                      <MediaUploadInput
                        label="Photo Art Oratoire / Scolaire"
                        value={settingsDraft.scolaireImage}
                        onChange={(url) =>
                          setSettingsDraft({ ...settingsDraft, scolaireImage: url })
                        }
                      />
                    </div>
                    <div className="form-row">
                      <label>
                        Description
                        <textarea
                          rows={4}
                          value={settingsDraft.scolaireLead}
                          onChange={(e) =>
                            setSettingsDraft({ ...settingsDraft, scolaireLead: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        Ateliers proposés (1 par ligne)
                        <textarea
                          rows={5}
                          value={(settingsDraft.scolairePoints ?? []).join('\n')}
                          onChange={(e) =>
                            setSettingsDraft({
                              ...settingsDraft,
                              scolairePoints: e.target.value.split('\n'),
                            })
                          }
                        />
                      </label>
                    </div>
                  </div>
                </section>

                <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                  Enregistrer toutes les interventions sur-mesure
                </button>
              </form>
            )}

            {/* TAB 3: SUBSCRIPTIONS / REGISTRATIONS */}
            {tab === 'registrations' && (
              <section className="panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                    Inscriptions Ateliers &amp; Stages ({data.registrations.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() =>
                      downloadCsv(
                        'colpodiscena-inscriptions.csv',
                        ['Nom', 'Email', 'Téléphone', 'Atelier', 'Dates', 'Statut', 'Remarques'],
                        data.registrations.map((r) => [
                          r.fullName,
                          r.email,
                          r.phone,
                          `${r.workshopCity || ''} - ${r.workshopTitle || ''}`,
                          r.selectedDates,
                          r.status,
                          r.notes,
                        ])
                      )
                    }
                  >
                    ↓ Exporter CSV (Excel)
                  </button>
                </div>

                <div className="filter-pills" style={{ marginBottom: '1.25rem' }}>
                  {['Tous', ...Array.from(new Set(data.registrations.map((r) => r.workshopCity || 'Autre')))].map(
                    (c) => (
                      <button
                        key={c}
                        type="button"
                        className={`pill ${regFilter === c ? 'active' : ''}`}
                        onClick={() => setRegFilter(c)}
                      >
                        {c}
                      </button>
                    )
                  )}
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Participant</th>
                        <th>Atelier / Stage</th>
                        <th>Dates &amp; Notes</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.registrations
                        .filter((r) => regFilter === 'Tous' || (r.workshopCity || 'Autre') === regFilter)
                        .map((reg) => (
                          <tr key={reg.id}>
                            <td>
                              <strong>{reg.fullName}</strong>
                              <br />
                              <a href={`mailto:${reg.email}`} style={{ color: 'var(--gold)' }}>
                                {reg.email}
                              </a>
                              {reg.phone && (
                                <>
                                  <br />
                                  {reg.phone}
                                </>
                              )}
                            </td>
                            <td>
                              <strong>{reg.workshopCity}</strong>
                              <br />
                              <small style={{ color: 'var(--text-muted)' }}>{reg.workshopTitle}</small>
                            </td>
                            <td style={{ maxWidth: '300px' }}>
                              {reg.selectedDates}
                              {reg.notes && (
                                <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.25rem' }}>
                                  {reg.notes}
                                </div>
                              )}
                            </td>
                            <td>
                              <span
                                className={`status-chip ${
                                  reg.status === 'confirmed'
                                    ? 'approved'
                                    : reg.status === 'cancelled'
                                    ? 'rejected'
                                    : 'pending'
                                }`}
                              >
                                {reg.status}
                              </span>
                            </td>
                            <td style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              {reg.status !== 'confirmed' && (
                                <button
                                  type="button"
                                  className="btn btn-gold btn-sm"
                                  onClick={() =>
                                    runAction({ action: 'registration_status', id: reg.id, status: 'confirmed' }, 'Inscription confirmée.')
                                  }
                                >
                                  Confirmer
                                </button>
                              )}
                              {reg.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() =>
                                    runAction({ action: 'registration_status', id: reg.id, status: 'cancelled' }, 'Inscription annulée.')
                                  }
                                >
                                  Annuler
                                </button>
                              )}
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  if (confirm(`Supprimer l’inscription de ${reg.fullName} ?`)) {
                                    runAction({ action: 'delete_registration', id: reg.id }, 'Inscription supprimée.');
                                  }
                                }}
                              >
                                ✕
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* TAB 4: FEEDBACK / REVIEWS */}
            {tab === 'reviews' && (
              <section className="panel-card">
                <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                  Modération des avis spectateurs ({data.reviews.length})
                </h2>

                <form onSubmit={handleAddReview} className="contact-form" style={{ marginBottom: '1.75rem' }}>
                  <div className="form-row">
                    <label>
                      Prénom / Auteur
                      <input name="authorName" required placeholder="Ex. Marc" />
                    </label>
                    <label>
                      Spectacle
                      <input name="showTitle" defaultValue="Une Ombre Qui Marche" required />
                    </label>
                  </div>
                  <div className="form-row">
                    <label>
                      Note (1 à 5)
                      <select name="rating" defaultValue="5">
                        <option value="5">★★★★★ (5/5)</option>
                        <option value="4">★★★★☆ (4/5)</option>
                      </select>
                    </label>
                    <label>
                      Témoignage
                      <input name="quote" required placeholder="Ajouter un avis reçu par mail ou livre d’or…" />
                    </label>
                  </div>
                  <button type="submit" className="btn btn-primary btn-sm" style={{ justifySelf: 'start' }}>
                    + Publier cet avis directement
                  </button>
                </form>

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
                          <td>
                            <strong>{r.authorName}</strong>
                            <br />
                            <small>{r.authorEmail}</small>
                          </td>
                          <td>
                            {r.showTitle} ({r.rating}★)
                          </td>
                          <td style={{ maxWidth: '380px' }}>{r.quote}</td>
                          <td>
                            <span className={`status-chip ${r.status}`}>{r.status}</span>
                          </td>
                          <td style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            {r.status !== 'approved' && (
                              <button
                                type="button"
                                className="btn btn-gold btn-sm"
                                onClick={() =>
                                  runAction({ action: 'review_status', id: r.id, status: 'approved' }, 'Avis approuvé et publié !')
                                }
                              >
                                Approuver
                              </button>
                            )}
                            {r.status === 'approved' && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() =>
                                  runAction({ action: 'review_status', id: r.id, status: 'pending' }, 'Avis masqué.')
                                }
                              >
                                Masquer
                              </button>
                            )}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => runAction({ action: 'delete_review', id: r.id }, 'Avis supprimé.')}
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
            )}

            {/* TAB 5: INQUIRIES & NEWSLETTER */}
            {tab === 'inquiries' && (
              <section className="panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                    Messages, Devis &amp; Newsletter ({data.inquiries.length})
                  </h2>
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={() => {
                      const subs = data.inquiries.filter((i) => i.newsletterOptIn);
                      downloadCsv(
                        'colpodiscena-newsletter.csv',
                        ['Nom', 'Email', 'Structure'],
                        subs.map((s) => [s.fullName, s.email, s.organization])
                      );
                    }}
                  >
                    ↓ Exporter inscrits Newsletter (CSV)
                  </button>
                </div>

                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Contact</th>
                        <th>Objet &amp; Message</th>
                        <th>Newsletter</th>
                        <th>Statut</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td>
                            <strong>{inq.fullName}</strong>
                            <br />
                            <a href={`mailto:${inq.email}`} style={{ color: 'var(--gold)' }}>
                              {inq.email}
                            </a>
                            {inq.phone ? ` · ${inq.phone}` : ''}
                            {inq.organization && (
                              <>
                                <br />
                                <small>{inq.organization}</small>
                              </>
                            )}
                          </td>
                          <td style={{ maxWidth: '380px' }}>
                            <strong>{inq.subject}</strong>
                            <div style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>{inq.message}</div>
                          </td>
                          <td>{inq.newsletterOptIn ? '✓ Oui' : 'Non'}</td>
                          <td><span className={`status-chip ${inq.status === 'replied' ? 'approved' : 'pending'}`}>{inq.status}</span></td>
                          <td style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-gold btn-sm"
                              onClick={() =>
                                runAction({ action: 'inquiry_status', id: inq.id, status: 'replied' }, 'Marqué comme répondu.')
                              }
                            >
                              Répondu
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => runAction({ action: 'delete_inquiry', id: inq.id }, 'Message supprimé.')}
                            >
                              ✕
                            </button>
                          </td>
                        </tr>
                      ))}
                      {data.inquiries.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ color: 'var(--text-muted)' }}>
                            Aucun message reçu pour le moment.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* TAB 6: SITE TEXTS, IMAGES & TEAM */}
            {tab === 'content' && settingsDraft && (
              <>
                <section className="panel-card">
                  <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                    Textes, Images &amp; Coordonnées du site
                  </h2>
                  <form
                    className="contact-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      runAction({ action: 'save_settings', settings: settingsDraft }, 'Contenu du site mis à jour !');
                    }}
                  >
                    <h3 style={{ color: 'var(--gold)', margin: '0.5rem 0 0' }}>Page d’accueil (Hero)</h3>
                    <div className="form-row">
                      <label>
                        Sur-titre (Eyebrow)
                        <input
                          value={settingsDraft.heroEyebrow}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, heroEyebrow: e.target.value })}
                        />
                      </label>
                      <label>
                        Sous-titre sous le logo
                        <input
                          value={settingsDraft.brandSubtitle}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, brandSubtitle: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Titre principal
                        <input
                          value={settingsDraft.heroTitle}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitle: e.target.value })}
                        />
                      </label>
                      <label>
                        Suite du titre (en italique doré)
                        <input
                          value={settingsDraft.heroTitleAccent}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, heroTitleAccent: e.target.value })}
                        />
                      </label>
                    </div>
                    <label>
                      Texte d’introduction
                      <textarea
                        rows={3}
                        value={settingsDraft.heroLead}
                        onChange={(e) => setSettingsDraft({ ...settingsDraft, heroLead: e.target.value })}
                      />
                    </label>
                    <div className="form-row">
                      <MediaUploadInput
                        label="Photo principale du Hero"
                        value={settingsDraft.heroImage}
                        onChange={(url) => setSettingsDraft({ ...settingsDraft, heroImage: url })}
                      />
                      <label>
                        ID Vidéo YouTube du bouton Teaser
                        <input
                          value={settingsDraft.heroYoutubeId}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, heroYoutubeId: e.target.value })}
                        />
                      </label>
                    </div>

                    <h3 style={{ color: 'var(--gold)', margin: '1rem 0 0' }}>Coordonnées &amp; Réseaux</h3>
                    <div className="form-row">
                      <label>
                        Téléphone
                        <input
                          value={settingsDraft.phone}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                        />
                      </label>
                      <label>
                        Email public
                        <input
                          value={settingsDraft.email}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="form-row">
                      <label>
                        Adresse pied de page
                        <input
                          value={settingsDraft.address}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                        />
                      </label>
                      <label>
                        Zones d’intervention
                        <input
                          value={settingsDraft.regions}
                          onChange={(e) => setSettingsDraft({ ...settingsDraft, regions: e.target.value })}
                        />
                      </label>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ justifySelf: 'start' }}>
                      Enregistrer tous les textes &amp; images
                    </button>
                  </form>
                </section>

                {/* Change Admin Password */}
                <section className="panel-card">
                  <h2 style={{ fontFamily: 'var(--font-display)', marginTop: 0 }}>
                    Sécurité — Changer mon mot de passe
                  </h2>
                  <form
                    className="contact-form"
                    style={{ maxWidth: '460px' }}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const form = e.currentTarget;
                      const fd = new FormData(form);
                      const p1 = String(fd.get('p1') || '');
                      const p2 = String(fd.get('p2') || '');
                      if (p1 !== p2) {
                        alert('Les deux mots de passe ne correspondent pas.');
                        return;
                      }
                      const ok = await runAction(
                        { action: 'update_admin_password', newPassword: p1 },
                        'Mot de passe administrateur mis à jour !'
                      );
                      if (ok) form.reset();
                    }}
                  >
                    <label>
                      Nouveau mot de passe (8 caractères min.)
                      <input type="password" name="p1" required minLength={8} autoComplete="new-password" />
                    </label>
                    <label>
                      Confirmer le nouveau mot de passe
                      <input type="password" name="p2" required minLength={8} autoComplete="new-password" />
                    </label>
                    <button type="submit" className="btn btn-gold btn-sm" style={{ justifySelf: 'start' }}>
                      Mettre à jour mon mot de passe
                    </button>
                  </form>
                </section>

                {/* Team Members */}
                <section className="panel-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>
                      L’Équipe Artistique ({data.team.length})
                    </h2>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => setEditingTeam({ ...EMPTY_TEAM })}
                    >
                      + Ajouter un membre
                    </button>
                  </div>

                  {editingTeam && (
                    <form
                      onSubmit={handleSaveTeam}
                      className="contact-form"
                      style={{
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--border-gold)',
                        borderRadius: '14px',
                        padding: '1.5rem',
                        marginBottom: '1.5rem',
                      }}
                    >
                      <div className="form-row">
                        <label>
                          Nom complet
                          <input
                            required
                            value={editingTeam.name}
                            onChange={(e) => setEditingTeam({ ...editingTeam, name: e.target.value })}
                          />
                        </label>
                        <label>
                          Rôle
                          <input
                            required
                            value={editingTeam.role}
                            onChange={(e) => setEditingTeam({ ...editingTeam, role: e.target.value })}
                          />
                        </label>
                      </div>
                      <MediaUploadInput
                        label="Portrait"
                        value={editingTeam.image}
                        onChange={(url) => setEditingTeam({ ...editingTeam, image: url })}
                      />
                      <label>
                        Biographie
                        <textarea
                          rows={3}
                          value={editingTeam.bio}
                          onChange={(e) => setEditingTeam({ ...editingTeam, bio: e.target.value })}
                        />
                      </label>
                      <div className="form-row">
                        <label>
                          Formations
                          <input
                            value={editingTeam.training}
                            onChange={(e) => setEditingTeam({ ...editingTeam, training: e.target.value })}
                          />
                        </label>
                        <label>
                          Citation
                          <input
                            value={editingTeam.quote}
                            onChange={(e) => setEditingTeam({ ...editingTeam, quote: e.target.value })}
                          />
                        </label>
                      </div>
                      <div style={{ display: 'flex', gap: '0.7rem' }}>
                        <button type="submit" className="btn btn-primary btn-sm">
                          Enregistrer
                        </button>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingTeam(null)}>
                          Annuler
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Photo</th>
                          <th>Nom &amp; Rôle</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.team.map((t) => (
                          <tr key={t.id}>
                            <td>
                              {t.image && (
                                <img
                                  src={t.image}
                                  alt={t.name}
                                  style={{ width: '60px', height: '45px', objectFit: 'cover', borderRadius: '6px' }}
                                />
                              )}
                            </td>
                            <td>
                              <strong>{t.name}</strong>
                              <br />
                              <small style={{ color: 'var(--text-muted)' }}>{t.role}</small>
                            </td>
                            <td style={{ display: 'flex', gap: '0.4rem' }}>
                              <button type="button" className="btn btn-gold btn-sm" onClick={() => setEditingTeam({ ...t })}>
                                Modifier
                              </button>
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() => {
                                  if (confirm(`Supprimer ${t.name} ?`)) {
                                    runAction({ action: 'delete_team', id: t.id }, 'Membre supprimé.');
                                  }
                                }}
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
              </>
            )}
          </>
        )}
      </div>
    </main>
  );
}
