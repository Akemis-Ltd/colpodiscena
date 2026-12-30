'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { SiteContentSettings } from '@/lib/content';
import type { WorkshopMarketingDetail } from '@/lib/workshop-details';
import type { PublicWorkshop } from '@/components/HomeClient';

interface WorkshopDetailClientProps {
  workshop: PublicWorkshop;
  detail: WorkshopMarketingDetail;
  settings: SiteContentSettings;
  otherWorkshops: PublicWorkshop[];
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

export default function WorkshopDetailClient({
  workshop,
  detail,
  settings,
  otherWorkshops,
}: WorkshopDetailClientProps) {
  const regDialogRef = useRef<HTMLDialogElement>(null);
  const [regState, setRegState] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    msg: string;
  }>({ type: 'idle', msg: '' });

  useEffect(() => {
    try {
      const payload = JSON.stringify({
        eventType: 'pageview',
        path: window.location.pathname,
        label: `Atelier ${workshop.city}`,
        referrer: document.referrer || '',
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/track', new Blob([payload], { type: 'application/json' }));
      }
    } catch {
      // ignore tracking failures
    }
    return attachLightDismissFallback(regDialogRef.current);
  }, [workshop.city]);

  const isStage =
    workshop.title.toLowerCase().startsWith('stage') ||
    workshop.status.toLowerCase().startsWith('stage');

  function openRegModal() {
    setRegState({ type: 'idle', msg: '' });
    regDialogRef.current?.showModal();
  }

  async function handleRegSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setRegState({ type: 'loading', msg: 'Enregistrement de votre pré-inscription…' });
    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workshopId: workshop.id,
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
          <Link href="/" className="brand">
            <span className="brand-nose" aria-hidden="true" />
            <span>
              <span className="brand-name">Colpo Di Scena</span>
              <span className="brand-sub">{settings.brandSubtitle}</span>
            </span>
          </Link>
          <div className="wd-header-actions">
            <Link href="/#ateliers" className="btn btn-ghost btn-sm">
              ← Tous les ateliers
            </Link>
            {workshop.registrationLinks && workshop.registrationLinks.length > 0 ? (
              <a
                href={workshop.registrationLinks[0].url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                {workshop.registrationLinks[0].label}
              </a>
            ) : (
              <button type="button" className="btn btn-primary btn-sm" onClick={openRegModal}>
                S’inscrire
              </button>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Cinematic Hero */}
        <section className="wd-hero">
          {workshop.image && (
            <div className="wd-hero-media">
              <img
                src={workshop.image}
                alt={`${workshop.city} — ${workshop.title}`}
                fetchPriority="high"
                width={1600}
                height={900}
              />
            </div>
          )}
          <div className="container wd-hero-inner">
            <Link href="/#ateliers" className="wd-breadcrumb">
              ← Retour aux Ateliers &amp; Stages
            </Link>

            <div className="wd-hero-badges">
              <span className={`wd-kind-badge ${isStage ? 'stage' : 'atelier'}`}>
                {isStage ? '★ Stage' : 'Atelier Clown'}
              </span>
              <span className="dept-badge">
                {workshop.dept} · {workshop.status}
              </span>
              <span className="wd-duration-badge">{detail.durationBadge}</span>
            </div>

            <span className="eyebrow" style={{ marginBottom: '0.7rem' }}>
              {workshop.city} · {workshop.region} — {detail.tagline}
            </span>

            <h1 className="wd-title">{workshop.title}</h1>
            <p className="wd-hero-lead">{detail.heroSubtitle}</p>

            <div className="wd-hero-metrics">
              <div className="wd-metric">
                <span className="wd-metric-label">Tarif</span>
                <strong>{workshop.price}</strong>
              </div>
              <div className="wd-metric">
                <span className="wd-metric-label">Lieu</span>
                <strong>{workshop.venue}</strong>
              </div>
              <div className="wd-metric">
                <span className="wd-metric-label">Horaires</span>
                <strong>{workshop.schedule || detail.durationBadge}</strong>
              </div>
              <div className="wd-metric">
                <span className="wd-metric-label">Groupe</span>
                <strong>Limité à {workshop.maxSpots} participants</strong>
              </div>
            </div>

            <div className="hero-actions" style={{ marginTop: '1.8rem' }}>
              {workshop.registrationLinks && workshop.registrationLinks.length > 0 ? (
                workshop.registrationLinks.map((lnk) => (
                  <a
                    key={lnk.url}
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    {lnk.label}
                  </a>
                ))
              ) : (
                <button type="button" className="btn btn-primary" onClick={openRegModal}>
                  {detail.ctaLabel || 'Pré-inscription en ligne →'}
                </button>
              )}
              <a href="#infos-pratiques" className="btn btn-gold">
                Voir les dates &amp; infos pratiques
              </a>
            </div>
          </div>
        </section>

        {/* Marketing Body + Sticky Practical Sidebar */}
        <section className="wd-content-section">
          <div className="container wd-layout">
            {/* Main Editorial Column */}
            <div className="wd-main">
              {/* Intro Narrative */}
              <article className="wd-block">
                <span className="eyebrow">L’esprit de l’atelier</span>
                <h2 className="wd-section-title">{detail.introHeading}</h2>
                <div className="wd-prose">
                  {detail.introParagraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>

                {detail.invitations && detail.invitations.length > 0 && (
                  <div className="wd-invitations-box">
                    {detail.invitationsTitle && (
                      <p className="wd-invitations-title">{detail.invitationsTitle}</p>
                    )}
                    <div className="wd-invitations-grid">
                      {detail.invitations.map((inv, idx) => (
                        <div key={inv} className="wd-invitation-item">
                          <span className="wd-invitation-num">0{idx + 1}</span>
                          <span>{inv}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>

              {/* Dynamic Structured Sections */}
              {detail.sections.map((sec) => (
                <article key={sec.title} className="wd-block">
                  {sec.subtitle && <span className="eyebrow">{sec.subtitle}</span>}
                  <h2 className="wd-section-title">{sec.title}</h2>
                  {sec.intro && <p className="wd-section-intro">{sec.intro}</p>}

                  {sec.layout === 'cards' && (
                    <div className="wd-cards-grid">
                      {sec.items.map((item, idx) => (
                        <div key={item.heading || idx} className="wd-pillar-card">
                          <span className="wd-pillar-index">0{idx + 1}</span>
                          {item.heading && <h3>{item.heading}</h3>}
                          <p>{item.text}</p>
                          {item.subitems && item.subitems.length > 0 && (
                            <ul className="feature-list" style={{ margin: '0.85rem 0 0' }}>
                              {item.subitems.map((sub) => (
                                <li key={sub}>{sub}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {sec.layout === 'checklist' && (
                    <ul className="wd-checklist">
                      {sec.items.map((item) => (
                        <li key={item.text}>
                          <span className="wd-check-icon" aria-hidden="true">
                            ✦
                          </span>
                          <span>{item.text}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.layout === 'tags' && (
                    <div className="wd-topics-grid">
                      {sec.items.map((item) => (
                        <div key={item.text} className="wd-topic-card">
                          <span className="wd-topic-dot" aria-hidden="true" />
                          <span>{item.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}

              {/* Audience + What to bring */}
              <div className="wd-dual-grid">
                <article className="wd-callout-card">
                  <span className="eyebrow">Public</span>
                  <h3>{detail.audienceTitle}</h3>
                  <ul className="feature-list" style={{ marginBottom: 0 }}>
                    {detail.audiencePoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>

                {detail.whatToBring && detail.whatToBring.length > 0 && (
                  <article className="wd-callout-card">
                    <span className="eyebrow">À prévoir</span>
                    <h3>Dans votre sac</h3>
                    <ul className="feature-list" style={{ marginBottom: 0 }}>
                      {detail.whatToBring.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </article>
                )}
              </div>

              {/* Pedagogue Reassurance Banner */}
              <article className="wd-pedagogue-card">
                <img
                  src="/assets/img/team-sylvain.avif"
                  alt="Sylvain Legardeur — Comédien, Clown et Pédagogue"
                  width={160}
                  height={160}
                />
                <div>
                  <span className="eyebrow" style={{ marginBottom: '0.45rem' }}>
                    Direction pédagogique
                  </span>
                  <h3>Animé par Sylvain Legardeur · Compagnie Colpo Di Scena</h3>
                  <p>
                    Comédien, clown et pédagogue depuis plus de 20 ans, psychologue de l’Éducation
                    nationale. Formé auprès de la Cie Nez à Nez, Mario Gonzalez, Thomas Leabhart,
                    Claire Heggen &amp; Yves Marc et Jean-Claude Cotillard.
                  </p>
                </div>
              </article>
            </div>

            {/* Sticky Practical Sidebar */}
            <aside id="infos-pratiques" className="wd-sidebar">
              <div className="wd-sidebar-card">
                <div className="wd-sidebar-price-row">
                  <div>
                    <span className="wd-sidebar-kicker">Tarif</span>
                    <div className="wd-sidebar-price">{workshop.price}</div>
                  </div>
                  <span className="dept-badge">{workshop.status}</span>
                </div>

                <div className="wd-sidebar-meta">
                  <div>
                    <span>📍 Lieu</span>
                    <strong>{workshop.venue}</strong>
                  </div>
                  {workshop.schedule && (
                    <div>
                      <span>🕒 Horaires</span>
                      <strong>{workshop.schedule}</strong>
                    </div>
                  )}
                  <div>
                    <span>🎭 Niveau</span>
                    <strong>{workshop.level}</strong>
                  </div>
                  <div>
                    <span>👥 Capacité</span>
                    <strong>
                      Limité à {workshop.maxSpots} personnes
                      {workshop.registeredCount > 0 && (
                        <em style={{ color: 'var(--gold)', fontStyle: 'normal', display: 'block', fontSize: '0.82rem', marginTop: '0.15rem' }}>
                          ✓ {workshop.registeredCount} pré-inscrit(s)
                        </em>
                      )}
                    </strong>
                  </div>
                </div>

                <div className="workshop-dates" style={{ marginTop: '1.1rem' }}>
                  <strong>Planning &amp; Dates :</strong>
                  <ul>
                    {workshop.dates.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>

                {detail.practicalNotes && detail.practicalNotes.length > 0 && (
                  <div className="wd-sidebar-notes">
                    {detail.practicalNotes.map((note) => (
                      <div key={note.label} className="wd-note-item">
                        <strong>{note.label} :</strong> {note.text}
                        {note.linkUrl && (
                          <div style={{ marginTop: '0.45rem' }}>
                            <a
                              href={note.linkUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="wd-inline-link"
                            >
                              {note.linkLabel || note.linkUrl}
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="wd-sidebar-cta">
                  {workshop.registrationLinks && workshop.registrationLinks.length > 0 ? (
                    workshop.registrationLinks.map((lnk) => (
                      <a
                        key={lnk.url}
                        href={lnk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                      >
                        {lnk.label}
                      </a>
                    ))
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={openRegModal}
                    >
                      {detail.ctaLabel || 'Pré-inscription en ligne →'}
                    </button>
                  )}
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="btn btn-ghost btn-sm"
                    style={{ width: '100%' }}
                  >
                    Une question ? {settings.phone}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>

        {/* Cross-navigation to other detailed workshops */}
        {otherWorkshops.length > 0 && (
          <section className="wd-others-section">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow">Autres villes</span>
                  <h2 className="section-title">Découvrir nos autres ateliers détaillés</h2>
                </div>
                <Link href="/#ateliers" className="btn btn-gold">
                  Voir tout le calendrier →
                </Link>
              </div>
              <div className="wd-others-grid">
                {otherWorkshops.map((w) => (
                  <Link key={w.slug} href={`/ateliers/${w.slug}`} className="wd-other-card">
                    {w.image && (
                      <div className="wd-other-thumb">
                        <img src={w.image} alt={w.title} loading="lazy" width={600} height={340} />
                      </div>
                    )}
                    <div className="wd-other-body">
                      <div className="workshop-top">
                        <span className="city-tag" style={{ fontSize: '1.15rem' }}>
                          {w.city}
                        </span>
                        <span className="dept-badge">{w.dept}</span>
                      </div>
                      <div style={{ fontWeight: 600, color: '#efe8df', fontSize: '0.95rem' }}>
                        {w.title}
                      </div>
                      <div style={{ color: 'var(--gold)', fontSize: '0.86rem', fontWeight: 600 }}>
                        {w.price} · Découvrir le programme →
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <footer>
        <div className="container footer-inner">
          <div>© 2026 {settings.address}</div>
          <div className="footer-links">
            <Link href="/">Accueil</Link>
            <Link href="/#spectacles">Spectacles</Link>
            <Link href="/#ateliers">Ateliers &amp; Stages</Link>
            <Link href="/#contact">Contact</Link>
          </div>
        </div>
      </footer>

      {/* Registration Modal */}
      <dialog
        ref={regDialogRef}
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="wdRegTitle"
      >
        <div className="dialog-head">
          <h3 id="wdRegTitle">Pré-inscription — {workshop.city}</h3>
          <button
            type="button"
            className="dialog-close"
            aria-label="Fermer"
            onClick={() => regDialogRef.current?.close()}
          >
            ✕
          </button>
        </div>
        <div className="dialog-body">
          <p style={{ marginTop: 0, color: 'var(--text-muted)' }}>
            <strong>{workshop.title}</strong> · {workshop.price} · {workshop.venue}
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
                  defaultValue={workshop.dates[0] || ''}
                  placeholder="Ex. Cycle complet ou date précise"
                />
              </label>
            </div>
            <label>
              Remarques / expérience clown (optionnel)
              <textarea
                name="notes"
                rows={3}
                placeholder="Débutant, initié, questions particulières…"
              />
            </label>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={regState.type === 'loading'}
            >
              {regState.type === 'loading' ? 'Enregistrement…' : 'Confirmer ma pré-inscription →'}
            </button>
            <div className={`form-status ${regState.type}`} role="status">
              {regState.msg}
            </div>
          </form>
        </div>
      </dialog>
    </>
  );
}
