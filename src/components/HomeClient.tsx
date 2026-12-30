'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { type ShowItem, type SiteContentSettings } from '@/lib/content';
import { hasWorkshopDetail } from '@/lib/workshop-details';

export interface PublicTeamMember {
  id: number;
  name: string;
  role: string;
  image: string;
  bio: string;
  quote: string;
  training: string;
}

export interface PublicTourDate {
  id: number;
  showSlug: string;
  showTitle: string;
  eventDateLabel: string;
  city: string;
  venue: string;
  details: string;
  bookingUrl: string;
}

export interface PublicReview {
  id: number;
  authorName: string;
  showTitle: string;
  rating: number;
  quote: string;
}

export interface PublicWorkshop {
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
  registrationLinks?: { label: string; url: string }[];
  image?: string;
  summary: string;
  status: string;
  maxSpots: number;
  registeredCount: number;
}

interface HomeClientProps {
  settings: SiteContentSettings;
  shows: ShowItem[];
  team: PublicTeamMember[];
  upcomingDates: PublicTourDate[];
  approvedReviews: PublicReview[];
  workshops: PublicWorkshop[];
}

function trackEvent(eventType: 'pageview' | 'booking' | 'pdf' | 'video', label = '') {
  try {
    const payload = JSON.stringify({
      eventType,
      path: window.location.pathname,
      label,
      referrer: document.referrer || '',
    });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // ignore tracking failures
  }
}

function attachLightDismissFallback(dialog: HTMLDialogElement | null) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  const handler = (event: MouseEvent) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside =
      rect.top <= event.clientY &&
      event.clientY <= rect.top + rect.height &&
      rect.left <= event.clientX &&
      event.clientX <= rect.left + rect.width;
    if (!inside) dialog.close();
  };
  dialog.addEventListener('click', handler);
  return () => dialog.removeEventListener('click', handler);
}

export default function HomeClient({
  settings,
  shows,
  team,
  upcomingDates,
  approvedReviews,
  workshops,
}: HomeClientProps) {
  const [navOpen, setNavOpen] = useState(false);
  const [activeCity, setActiveCity] = useState('Tous');
  const [activeTab, setActiveTab] = useState<'entreprise' | 'soins' | 'scolaire'>('entreprise');
  const [activeShow, setActiveShow] = useState<ShowItem | null>(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [selectedWorkshop, setSelectedWorkshop] = useState<PublicWorkshop | null>(null);

  // Contact form state
  const [contactSubject, setContactSubject] = useState('Programmation / Diffusion spectacle');
  const [contactState, setContactState] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; msg: string }>({
    type: 'idle',
    msg: '',
  });

  // Review form state
  const [reviewState, setReviewState] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; msg: string }>({
    type: 'idle',
    msg: '',
  });

  // Registration form state
  const [regState, setRegState] = useState<{ type: 'idle' | 'loading' | 'success' | 'error'; msg: string }>({
    type: 'idle',
    msg: '',
  });

  const showDialogRef = useRef<HTMLDialogElement>(null);
  const videoDialogRef = useRef<HTMLDialogElement>(null);
  const reviewDialogRef = useRef<HTMLDialogElement>(null);
  const regDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    trackEvent('pageview');
    const cleanups = [
      attachLightDismissFallback(showDialogRef.current),
      attachLightDismissFallback(videoDialogRef.current),
      attachLightDismissFallback(reviewDialogRef.current),
      attachLightDismissFallback(regDialogRef.current),
    ];
    return () => cleanups.forEach((fn) => fn?.());
  }, []);

  const nextDate = upcomingDates[0] ?? {
    id: 0,
    showSlug: 'une-ombre-qui-marche',
    showTitle: 'Une Ombre Qui Marche',
    eventDateLabel: 'Sam. 16 Janvier 2027 · 20h30',
    city: 'Bordeaux',
    venue: 'Théâtre Le Petit Plateau',
    details: 'Spectacle Clown — Solo d’après Macbeth de William Shakespeare. Tout public.',
    bookingUrl: 'https://www.helloasso.com/associations/foenix/evenements/une-ombre-qui-marche-1',
  };

  const cities = ['Tous', ...Array.from(new Set(workshops.map((w) => w.city)))];
  const filteredWorkshops =
    activeCity === 'Tous' ? workshops : workshops.filter((w) => w.city === activeCity);

  function openShowModal(showId: string) {
    const found = shows.find((s) => s.id === showId) ?? null;
    if (!found) return;
    setActiveShow(found);
    showDialogRef.current?.showModal();
  }

  function openVideoModal() {
    trackEvent('video', 'Teaser Hero');
    setVideoOpen(true);
    videoDialogRef.current?.showModal();
  }

  function openReviewModal() {
    setReviewState({ type: 'idle', msg: '' });
    reviewDialogRef.current?.showModal();
  }

  function openRegistrationModal(workshop: PublicWorkshop) {
    setSelectedWorkshop(workshop);
    setRegState({ type: 'idle', msg: '' });
    regDialogRef.current?.showModal();
  }

  async function handleContactSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setContactState({ type: 'loading', msg: 'Envoi en cours…' });
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          organization: fd.get('organization'),
          subject: fd.get('subject'),
          message: fd.get('message'),
          newsletterOptIn: fd.get('newsletter') === 'on',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Erreur');
      setContactState({ type: 'success', msg: json.message });
      form.reset();
    } catch (err) {
      setContactState({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Impossible d’envoyer le message.',
      });
    }
  }

  async function handleReviewSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setReviewState({ type: 'loading', msg: 'Enregistrement…' });
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: fd.get('authorName'),
          authorEmail: fd.get('authorEmail'),
          showTitle: fd.get('showTitle'),
          rating: Number(fd.get('rating') || 5),
          quote: fd.get('quote'),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Erreur');
      setReviewState({ type: 'success', msg: json.message });
      form.reset();
    } catch (err) {
      setReviewState({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Erreur lors de l’envoi.',
      });
    }
  }

  async function handleRegSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedWorkshop) return;
    const form = e.currentTarget;
    const fd = new FormData(form);
    setRegState({ type: 'loading', msg: 'Enregistrement de votre pré-inscription…' });
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopId: selectedWorkshop.id,
          fullName: fd.get('fullName'),
          email: fd.get('email'),
          phone: fd.get('phone'),
          selectedDates: fd.get('selectedDates'),
          notes: fd.get('notes'),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Erreur');
      setRegState({ type: 'success', msg: json.message });
      form.reset();
    } catch (err) {
      setRegState({
        type: 'error',
        msg: err instanceof Error ? err.message : 'Erreur lors de la pré-inscription.',
      });
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="container nav-bar">
          <a href="#top" className="brand">
            <span className="brand-nose" aria-hidden="true" />
            <span>
              <span className="brand-name">Colpo Di Scena</span>
              <span className="brand-sub">{settings.brandSubtitle}</span>
            </span>
          </a>
          <nav className={`nav-links ${navOpen ? 'open' : ''}`} aria-label="Navigation principale">
            <a href="#spectacles" onClick={() => setNavOpen(false)}>Spectacles</a>
            <a href="#ateliers" onClick={() => setNavOpen(false)}>Ateliers &amp; Stages</a>
            <a href="#interventions" onClick={() => setNavOpen(false)}>Interventions sur-mesure</a>
            <a href="#equipe" onClick={() => setNavOpen(false)}>La Compagnie</a>
            <a
              href="#contact"
              className="btn btn-primary"
              style={{ padding: '0.55rem 1.15rem' }}
              onClick={() => setNavOpen(false)}
            >
              Contact
            </a>
          </nav>
          <button
            type="button"
            className="mobile-toggle"
            aria-label="Ouvrir le menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            ☰
          </button>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="hero-media">
            <img
              src={settings.heroImage}
              alt="Compagnie Colpo Di Scena sur scène"
              fetchPriority="high"
              width={1920}
              height={1280}
            />
          </div>
          <div className="container hero-content">
            <div>
              <span className="eyebrow">{settings.heroEyebrow}</span>
              <h1>
                {settings.heroTitle} <em>{settings.heroTitleAccent}</em>
              </h1>
              <p className="hero-lead">{settings.heroLead}</p>
              <div className="hero-actions">
                <a href="#spectacles" className="btn btn-primary">
                  Découvrir nos spectacles
                </a>
                <button type="button" className="btn btn-gold" onClick={openVideoModal}>
                  ▶ Voir le teaser vidéo
                </button>
                <a href="#ateliers" className="btn btn-ghost">
                  Calendrier des ateliers
                </a>
              </div>
            </div>
            {upcomingDates.length > 0 && (
              <aside className="spotlight-card" aria-label="Prochaines dates et réservations">
              <span className="spotlight-badge">
                {upcomingDates.length > 1 ? 'Prochaines dates · Réservations' : 'Prochaine date'}
              </span>
              <h2>{nextDate.showTitle}</h2>
              <p style={{ marginBottom: '0.9rem' }}>
                Spectacle Clown — Solo d’après <em>Macbeth</em> de William Shakespeare.
              </p>
              <div style={{ display: 'grid', gap: '0.6rem', marginBottom: '1.15rem' }}>
                {upcomingDates.map((d) => {
                  const venueText = d.venue?.trim() || '';
                  const cityText = d.city?.trim() || '';
                  const locationText =
                    venueText && cityText && !venueText.toLowerCase().includes(cityText.toLowerCase())
                      ? `${venueText} — ${cityText}`
                      : venueText || cityText;

                  return (
                    <div
                      key={d.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        padding: '0.65rem 0.85rem',
                        borderRadius: '10px',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid var(--border)',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '0.92rem' }}>
                          {d.eventDateLabel}
                        </div>
                        {locationText && (
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.12rem' }}>
                            {locationText}
                          </div>
                        )}
                      </div>
                      {d.bookingUrl && (
                        <a
                          href={d.bookingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary btn-sm"
                          onClick={() => trackEvent('booking', `${d.showTitle} — ${d.eventDateLabel}`)}
                        >
                          Réserver ↗
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={() => openShowModal(nextDate.showSlug)}
                >
                  Fiche spectacle
                </button>
                <a
                  href="/assets/docs/dossier-presse-une-ombre-qui-marche.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-sm"
                >
                  Dossier de presse (PDF)
                </a>
              </div>
              </aside>
            )}
          </div>
        </section>

        {/* Spectacles */}
        <section id="spectacles">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">Sur scène</span>
                <h2 className="section-title">Nos Spectacles</h2>
              </div>
              <p className="section-desc">
                Deux créations clownesques inspirées des chefs-d’œuvre de William Shakespeare, entre poésie, vertige du pouvoir et rires francs.
              </p>
            </div>
            <div className="shows-grid">
              {shows.map((s) => (
                <article key={s.id} className="show-card reveal">
                  <div className="show-poster">
                    <img src={s.heroImage} alt={s.title} loading="lazy" width={900} height={560} />
                    <span className={`show-status ${s.status === 'En tournée' ? 'tour' : ''}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="show-body">
                    <div className="show-format">{s.format}</div>
                    <h3>{s.title}</h3>
                    <p>{s.pitch}</p>
                    <div className="credits-inline">
                      {s.credits.map((c) => (
                        <span key={c.role}>
                          <strong>{c.role} :</strong> {c.name}
                        </span>
                      ))}
                    </div>
                    <div className="show-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => openShowModal(s.id)}
                      >
                        Découvrir &amp; Galerie
                      </button>
                      <a
                        href={s.pressPdf}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-gold"
                        onClick={() => trackEvent('pdf', s.title)}
                      >
                        Dossier PDF ↗
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Témoignages */}
        <section className="reviews-section" id="avis">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">Paroles de spectateurs</span>
                <h2 className="section-title">Ils ont ri, pleuré de rire, applaudi</h2>
              </div>
              <button type="button" className="btn btn-gold" onClick={openReviewModal}>
                Laisser votre avis →
              </button>
            </div>
            <div className="reviews-grid">
              {approvedReviews.map((r) => (
                <article key={r.id} className="review-card reveal">
                  <div className="stars" aria-label={`${r.rating} étoiles sur 5`}>
                    {'★'.repeat(r.rating)}
                  </div>
                  <p className="review-quote">« {r.quote} »</p>
                  <div className="review-author">
                    <strong>{r.authorName}</strong>
                    <span>{r.showTitle}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Ateliers */}
        <section id="ateliers">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">Saison 2026–2027</span>
                <h2 className="section-title">Ateliers &amp; Stages Clown</h2>
              </div>
              <p className="section-desc">
                Révéler son clown intérieur, apprivoiser le lâcher-prise et explorer le duo dans un cadre bienveillant et exigeant.
              </p>
            </div>
            <div className="filter-pills" role="tablist" aria-label="Filtrer par ville">
              {cities.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`pill ${c === activeCity ? 'active' : ''}`}
                  onClick={() => setActiveCity(c)}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="workshops-grid">
              {filteredWorkshops.map((w) => {
                const isStage =
                  w.title.toLowerCase().startsWith('stage') ||
                  w.status.toLowerCase().startsWith('stage');
                const hasDetail = hasWorkshopDetail(w.slug);
                return (
                <article key={w.id} className={`workshop-card reveal${isStage ? ' is-stage' : ''}`}>
                  {w.image && (
                    <div className="workshop-media">
                      {hasDetail ? (
                        <Link
                          href={`/ateliers/${w.slug}`}
                          className="workshop-media-link"
                          aria-label={`Voir le programme détaillé — ${w.city} : ${w.title}`}
                        >
                          <img
                            src={w.image}
                            alt={w.title}
                            loading="lazy"
                            width={800}
                            height={450}
                          />
                          <span className="workshop-detail-trigger">
                            <svg
                              width="15"
                              height="15"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx="12" cy="12" r="10" />
                              <line x1="12" y1="16" x2="12" y2="12" />
                              <line x1="12" y1="8" x2="12.01" y2="8" />
                            </svg>
                            <span>Détails</span>
                            <svg
                              width="13"
                              height="13"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                            >
                              <line x1="7" y1="17" x2="17" y2="7" />
                              <polyline points="7 7 17 7 17 17" />
                            </svg>
                          </span>
                        </Link>
                      ) : (
                        <img
                          src={w.image}
                          alt={w.title}
                          loading="lazy"
                          width={800}
                          height={450}
                        />
                      )}
                      <span className={`kind-pill ${isStage ? 'stage' : 'atelier'}`}>
                        {isStage ? (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
                          </svg>
                        ) : (
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="18" rx="3" />
                            <line x1="16" y1="2" x2="16" y2="6" />
                            <line x1="8" y1="2" x2="8" y2="6" />
                            <line x1="3" y1="10" x2="21" y2="10" />
                          </svg>
                        )}
                        {isStage ? 'Stage' : 'Atelier'}
                      </span>
                    </div>
                  )}
                  <div className="workshop-top">
                    <span className="city-tag">{w.city}</span>
                    <span className="dept-badge">
                      {w.dept} · {w.status}
                    </span>
                  </div>
                  <div style={{ fontWeight: 600, color: '#efe8df' }}>{w.title}</div>
                  <div className="workshop-meta">
                    <span>📍 {w.venue}</span>
                    <span>🕒 {w.schedule}</span>
                    <span>🎭 {w.level}</span>
                    {w.registeredCount > 0 && (
                      <span style={{ color: 'var(--gold)' }}>
                        ✓ {w.registeredCount} pré-inscrit(s) / {w.maxSpots} places
                      </span>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                    {w.summary}
                  </p>
                  <div className="workshop-dates">
                    <strong>Dates :</strong>
                    <ul>
                      {w.dates.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="workshop-footer" style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
                    <span className="price-tag">{w.price}</span>
                    {w.registrationLinks && w.registrationLinks.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {w.registrationLinks.map((lnk) => (
                          <a
                            key={lnk.url}
                            href={lnk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-gold btn-sm"
                          >
                            {lnk.label}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-gold btn-sm"
                        onClick={() => openRegistrationModal(w)}
                      >
                        S’inscrire
                      </button>
                    )}
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Interventions */}
        <section id="interventions">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">Hors les murs</span>
                <h2 className="section-title">Interventions sur-mesure</h2>
              </div>
              <p className="section-desc">
                Le jeu théâtral et clownesque au service des entreprises, du milieu de soins, des associations et des établissements scolaires.
              </p>
            </div>

            <div className="interventions-shell reveal">
              <div className="tab-bar" role="tablist">
                <button
                  type="button"
                  className={`tab-btn ${activeTab === 'entreprise' ? 'active' : ''}`}
                  role="tab"
                  aria-selected={activeTab === 'entreprise'}
                  onClick={() => setActiveTab('entreprise')}
                >
                  Entreprise
                </button>
                <button
                  type="button"
                  className={`tab-btn ${activeTab === 'soins' ? 'active' : ''}`}
                  role="tab"
                  aria-selected={activeTab === 'soins'}
                  onClick={() => setActiveTab('soins')}
                >
                  Milieu de Soins
                </button>
                <button
                  type="button"
                  className={`tab-btn ${activeTab === 'scolaire' ? 'active' : ''}`}
                  role="tab"
                  aria-selected={activeTab === 'scolaire'}
                  onClick={() => setActiveTab('scolaire')}
                >
                  Associations &amp; Établissements Scolaires
                </button>
              </div>

              {activeTab === 'entreprise' && (
                <div className="tab-panel" role="tabpanel">
                  <img
                    src={settings.entrepriseImage}
                    alt="Duo de clowns en intervention entreprise"
                    loading="lazy"
                    width={1000}
                    height={750}
                  />
                  <div>
                    <span className="eyebrow">Team Building · Éloquence · Jeux de rôle</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0 0 0.8rem' }}>
                      {settings.entrepriseTitle}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>{settings.entrepriseLead}</p>
                    <ul className="feature-list">
                      {settings.entreprisePoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <a
                      href="#contact"
                      className="btn btn-primary"
                      onClick={() => setContactSubject('Devis Intervention Entreprise')}
                    >
                      Demander un devis entreprise
                    </a>
                  </div>
                </div>
              )}

              {activeTab === 'soins' && (
                <div className="tab-panel" role="tabpanel">
                  <img
                    src={settings.soinsImage}
                    alt="Duo de clowns en milieu de soins"
                    loading="lazy"
                    width={1000}
                    height={750}
                  />
                  <div>
                    <span className="eyebrow">Hôpital · EHPAD · Maison Senior</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0 0 0.8rem' }}>
                      {settings.soinsTitle}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>{settings.soinsLead}</p>
                    <ul className="feature-list">
                      {settings.soinsPoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <a
                      href="#contact"
                      className="btn btn-primary"
                      onClick={() => setContactSubject('Projet Intervention Milieu de Soins')}
                    >
                      Établir un projet d’intervention
                    </a>
                  </div>
                </div>
              )}

              {activeTab === 'scolaire' && (
                <div className="tab-panel" role="tabpanel">
                  <img
                    src={settings.scolaireImage}
                    alt="Atelier théâtre et prise de parole en association et établissement scolaire"
                    loading="lazy"
                    width={1000}
                    height={750}
                  />
                  <div>
                    <span className="eyebrow">Associations · Collèges · Lycées · Enseignement supérieur</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', margin: '0 0 0.8rem' }}>
                      {settings.scolaireTitle}
                    </h3>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>{settings.scolaireLead}</p>
                    <ul className="feature-list">
                      {settings.scolairePoints.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                    <a
                      href="#contact"
                      className="btn btn-primary"
                      onClick={() => setContactSubject('Intervention Association / Établissement scolaire')}
                    >
                      Construire un projet d’atelier
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Équipe */}
        <section id="equipe">
          <div className="container">
            <div className="section-head reveal">
              <div>
                <span className="eyebrow">Qui sommes-nous ?</span>
                <h2 className="section-title">L’Équipe Artistique</h2>
              </div>
              <p className="section-desc">
                Plus de vingt ans de scène, de pédagogie et d’accompagnement humain au service d’un clown sensible, drôle et profondément vivant.
              </p>
            </div>
            <div className="team-grid">
              {team.map((t) => (
                <article key={t.id} className="team-card reveal">
                  <div className="team-photo">
                    <img src={t.image} alt={t.name} loading="lazy" width={600} height={450} />
                  </div>
                  <div className="team-body">
                    <span className="team-role">{t.role}</span>
                    <h3>{t.name}</h3>
                    <p>{t.bio}</p>
                    <p style={{ fontSize: '0.8rem' }}>
                      <strong>Formations :</strong> {t.training}
                    </p>
                    <div className="team-quote">{t.quote}</div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Contact */}
        <section id="contact">
          <div className="container">
            <div className="contact-grid reveal">
              <div>
                <span className="eyebrow">Échangeons</span>
                <h2 className="section-title" style={{ marginBottom: '1rem' }}>
                  Nous Contacter
                </h2>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                  Programmation de spectacle, inscription à un atelier, demande de devis entreprise ou milieu de soins : écrivez-nous directement via ce formulaire.
                </p>
                <div className="contact-info-list">
                  <div className="contact-item">
                    <span>Téléphone</span>
                    <a href={`tel:${settings.phone.replace(/\s+/g, '')}`}>
                      <strong>{settings.phone}</strong>
                    </a>
                  </div>
                  <div className="contact-item">
                    <span>Courriel</span>
                    <a href={`mailto:${settings.email}`}>
                      <strong>{settings.email}</strong>
                    </a>
                  </div>
                  <div className="contact-item">
                    <span>Zone d’intervention</span>
                    {settings.regions}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    Instagram
                  </a>
                  <a href={settings.facebook} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                    Facebook
                  </a>
                </div>
              </div>

              <form className="contact-form" onSubmit={handleContactSubmit}>
                <div className="form-row">
                  <label>
                    Nom &amp; Prénom
                    <input type="text" name="name" required placeholder="Votre nom" />
                  </label>
                  <label>
                    Adresse Email
                    <input type="email" name="email" required placeholder="vous@exemple.fr" />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    Téléphone (optionnel)
                    <input type="tel" name="phone" placeholder="06 ..." />
                  </label>
                  <label>
                    Structure / Entreprise (optionnel)
                    <input type="text" name="organization" placeholder="Théâtre, EHPAD, entreprise…" />
                  </label>
                </div>
                <label>
                  Objet de votre demande
                  <select
                    name="subject"
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                  >
                    <option value="Programmation / Diffusion spectacle">Programmation / Diffusion spectacle</option>
                    <option value="Inscription Atelier Clown">Inscription Atelier Clown</option>
                    <option value="Devis Intervention Entreprise">Devis Intervention Entreprise</option>
                    <option value="Projet Intervention Milieu de Soins">Projet Intervention Milieu de Soins</option>
                    <option value="Intervention Association / Établissement scolaire">
                      Intervention Association / Établissement scolaire
                    </option>
                    <option value="Autre demande">Autre demande</option>
                  </select>
                </label>
                <label>
                  Message
                  <textarea
                    name="message"
                    rows={4}
                    required
                    placeholder="Précisez votre ville, vos dates souhaitées ou votre projet…"
                  />
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" name="newsletter" />
                  <span>Je souhaite m’inscrire à la newsletter de la Compagnie Colpo Di Scena</span>
                </label>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ justifySelf: 'start' }}
                  disabled={contactState.type === 'loading'}
                >
                  {contactState.type === 'loading' ? 'Envoi…' : 'Envoyer le message →'}
                </button>
                <div className={`form-status ${contactState.type}`} role="status" aria-live="polite">
                  {contactState.msg}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-inner">
          <div>© 2026 {settings.address}</div>
          <div>Coup de Théâtre · Clown, Spectacles &amp; Formations</div>
        </div>
      </footer>

      {/* Show Detail Dialog */}
      <dialog
        ref={showDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="showDialogTitle"
      >
        <div className="dialog-head">
          <h3 id="showDialogTitle">
            {activeShow ? `${activeShow.title} — ${activeShow.status}` : 'Détails du spectacle'}
          </h3>
          <button
            type="button"
            className="dialog-close"
            aria-label="Fermer"
            onClick={() => showDialogRef.current?.close()}
          >
            ✕
          </button>
        </div>
        {activeShow && (
          <div className="dialog-body">
            <p style={{ color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.12em', fontSize: '0.8rem', marginTop: 0 }}>
              {activeShow.format} · {activeShow.audience}
            </p>
            <p>{activeShow.pitch}</p>
            {activeShow.note && <p style={{ color: 'var(--text-muted)' }}>{activeShow.note}</p>}
            {upcomingDates.filter((d) => d.showSlug === activeShow.id).length > 0 && (
              <div style={{ margin: '1rem 0 1.25rem', padding: '1rem 1.2rem', borderRadius: '10px', background: 'rgba(214, 40, 57, 0.08)', border: '1px solid var(--border-gold)' }}>
                <strong style={{ display: 'block', color: 'var(--gold)', marginBottom: '0.6rem' }}>
                  Prochaines représentations &amp; Réservations
                </strong>
                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {upcomingDates
                    .filter((d) => d.showSlug === activeShow.id)
                    .map((d) => {
                      const venueText = d.venue?.trim() || '';
                      const cityText = d.city?.trim() || '';
                      const locationText =
                        venueText && cityText && !venueText.toLowerCase().includes(cityText.toLowerCase())
                          ? `${venueText} — ${cityText}`
                          : venueText || cityText;

                      return (
                        <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                          <span>
                            <strong>{d.eventDateLabel}</strong>
                            {locationText ? ` — ${locationText}` : ''}
                          </span>
                          {d.bookingUrl && (
                            <a href={d.bookingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                              Réserver sur HelloAsso ↗
                            </a>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
            <div className="dialog-gallery">
              {activeShow.gallery.map((img, i) => (
                <img
                  key={img}
                  src={img}
                  alt={`${activeShow.title} photo ${i + 1}`}
                  loading="lazy"
                  width={400}
                  height={300}
                />
              ))}
            </div>
            {activeShow.teaserYoutubeId && (
              <>
                <h4 style={{ fontFamily: 'var(--font-display)', margin: '1.25rem 0 0.6rem' }}>
                  Teaser vidéo
                </h4>
                <iframe
                  className="video-embed"
                  src={`https://www.youtube.com/embed/${activeShow.teaserYoutubeId}?rel=0`}
                  title={`Teaser ${activeShow.title}`}
                  allowFullScreen
                />
              </>
            )}
            <h4 style={{ fontFamily: 'var(--font-display)', margin: '1.4rem 0 0.6rem' }}>
              Parcours &amp; Résidences
            </h4>
            <ul className="feature-list">
              {activeShow.history.map((h) => (
                <li key={`${h.date}-${h.place}`}>
                  <strong>{h.date}</strong> — {h.place} ({h.detail})
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.2rem' }}>
              <a
                href={activeShow.pressPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Télécharger le dossier (PDF)
              </a>
              <a
                href="#contact"
                className="btn btn-ghost"
                onClick={() => showDialogRef.current?.close()}
              >
                Programmer ce spectacle
              </a>
            </div>
          </div>
        )}
      </dialog>

      {/* Video Teaser Dialog */}
      <dialog
        ref={videoDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="videoDialogTitle"
        onClose={() => setVideoOpen(false)}
      >
        <div className="dialog-head">
          <h3 id="videoDialogTitle">Teaser — Une Ombre Qui Marche</h3>
          <button
            type="button"
            className="dialog-close"
            aria-label="Fermer"
            onClick={() => videoDialogRef.current?.close()}
          >
            ✕
          </button>
        </div>
        <div className="dialog-body">
          {videoOpen && (
            <iframe
              className="video-embed"
              src={`https://www.youtube.com/embed/${settings.heroYoutubeId || '3hCh3oIrPfQ'}?autoplay=1&rel=0`}
              title="Teaser Une Ombre Qui Marche"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </dialog>

      {/* Leave a Review Dialog */}
      <dialog
        ref={reviewDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="reviewDialogTitle"
      >
        <div className="dialog-head">
          <h3 id="reviewDialogTitle">Laisser votre avis</h3>
          <button
            type="button"
            className="dialog-close"
            aria-label="Fermer"
            onClick={() => reviewDialogRef.current?.close()}
          >
            ✕
          </button>
        </div>
        <div className="dialog-body">
          <form className="contact-form" onSubmit={handleReviewSubmit}>
            <div className="form-row">
              <label>
                Votre prénom ou pseudo (affiché sur l’avis)
                <input type="text" name="authorName" required placeholder="Ex. Claire" />
              </label>
              <label>
                Email (non publié)
                <input type="email" name="authorEmail" placeholder="optionnel" />
              </label>
            </div>
            <div className="form-row">
              <label>
                Spectacle
                <select name="showTitle" defaultValue="Une Ombre Qui Marche">
                  <option value="Une Ombre Qui Marche">Une Ombre Qui Marche</option>
                  <option value="Richard 3">Richard 3</option>
                  <option value="Atelier Clown">Atelier Clown</option>
                </select>
              </label>
              <label>
                Note (étoiles)
                <select name="rating" defaultValue="5">
                  <option value="5">★★★★★ (5/5)</option>
                  <option value="4">★★★★☆ (4/5)</option>
                  <option value="3">★★★☆☆ (3/5)</option>
                </select>
              </label>
            </div>
            <label>
              Votre témoignage
              <textarea name="quote" rows={4} required placeholder="Qu’avez-vous ressenti pendant le spectacle ?" />
            </label>
            <button type="submit" className="btn btn-primary" disabled={reviewState.type === 'loading'}>
              {reviewState.type === 'loading' ? 'Envoi…' : 'Publier mon avis →'}
            </button>
            <div className={`form-status ${reviewState.type}`} role="status">
              {reviewState.msg}
            </div>
          </form>
        </div>
      </dialog>

      {/* Workshop Registration Dialog */}
      <dialog
        ref={regDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="regDialogTitle"
      >
        <div className="dialog-head">
          <h3 id="regDialogTitle">
            {selectedWorkshop ? `Pré-inscription — ${selectedWorkshop.city}` : 'Pré-inscription'}
          </h3>
          <button
            type="button"
            className="dialog-close"
            aria-label="Fermer"
            onClick={() => regDialogRef.current?.close()}
          >
            ✕
          </button>
        </div>
        {selectedWorkshop && (
          <div className="dialog-body">
            <p style={{ marginTop: 0, color: 'var(--text-muted)' }}>
              <strong>{selectedWorkshop.title}</strong> · {selectedWorkshop.price} · {selectedWorkshop.venue}
            </p>
            <form className="contact-form" onSubmit={handleRegSubmit}>
              <div className="form-row">
                <label>
                  Nom &amp; Prénom
                  <input type="text" name="fullName" required placeholder="Votre nom complet" />
                </label>
                <label>
                  Adresse Email
                  <input type="email" name="email" required placeholder="vous@exemple.fr" />
                </label>
              </div>
              <div className="form-row">
                <label>
                  Téléphone
                  <input type="tel" name="phone" required placeholder="06 ..." />
                </label>
                <label>
                  Date(s) souhaitée(s)
                  <input
                    type="text"
                    name="selectedDates"
                    defaultValue={selectedWorkshop.dates[0] || ''}
                    placeholder="Ex. Cycle complet ou date précise"
                  />
                </label>
              </div>
              <label>
                Remarques / expérience clown (optionnel)
                <textarea name="notes" rows={3} placeholder="Débutant, initié, questions particulières…" />
              </label>
              <button type="submit" className="btn btn-primary" disabled={regState.type === 'loading'}>
                {regState.type === 'loading' ? 'Enregistrement…' : 'Confirmer ma pré-inscription →'}
              </button>
              <div className={`form-status ${regState.type}`} role="status">
                {regState.msg}
              </div>
            </form>
          </div>
        )}
      </dialog>
    </>
  );
}
