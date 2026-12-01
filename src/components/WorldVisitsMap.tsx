'use client';

import { useState } from 'react';

export interface VisitLocation {
  city: string;
  country: string;
  lat: number;
  lon: number;
  count: number;
}

interface WorldVisitsMapProps {
  locations: VisitLocation[];
  topCountries: { country: string; count: number }[];
}

function project(lat: number, lon: number) {
  const x = ((lon + 180) / 360) * 1000;
  const y = ((90 - lat) / 180) * 500;
  return { x, y };
}

export default function WorldVisitsMap({ locations, topCountries }: WorldVisitsMapProps) {
  const [selected, setSelected] = useState<VisitLocation | null>(locations[0] ?? null);

  return (
    <section className="panel-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', margin: 0, fontSize: '1.35rem' }}>
            Carte du monde des visites
          </h3>
          <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
            Localisation approximative (ville/pays via Vercel Edge, sans stockage d’IP).
          </p>
        </div>
        {selected && (
          <div
            style={{
              background: 'rgba(214, 40, 57, 0.16)',
              border: '1px solid var(--border-gold)',
              borderRadius: '999px',
              padding: '0.35rem 0.9rem',
              fontSize: '0.84rem',
              color: 'var(--gold)',
              fontWeight: 600,
            }}
          >
            📍 {selected.city} ({selected.country}) — {selected.count} visite{selected.count > 1 ? 's' : ''}
          </div>
        )}
      </div>

      <div
        style={{
          background: '#0f0c12',
          border: '1px solid var(--border)',
          borderRadius: '14px',
          overflow: 'hidden',
          marginBottom: '1.25rem',
        }}
      >
        <svg
          viewBox="0 0 1000 500"
          role="img"
          aria-label="Carte du monde des visites sur colpodiscena.fr"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          {/* Subtle graticule */}
          <g stroke="rgba(229,181,103,0.08)" strokeWidth="0.8">
            {[100, 175, 250, 325, 400].map((y) => (
              <line key={`lat-${y}`} x1="0" y1={y} x2="1000" y2={y} />
            ))}
            {[125, 250, 375, 500, 625, 750, 875].map((x) => (
              <line key={`lon-${x}`} x1={x} y1="0" x2={x} y2="500" />
            ))}
          </g>

          {/* Stylized world continents (equirectangular 1000x500) */}
          <g fill="#231c29" stroke="rgba(229,181,103,0.22)" strokeWidth="0.9">
            {/* North America */}
            <path d="M55,85 L125,65 L215,72 L285,95 L325,125 L295,165 L258,185 L238,220 L215,245 L188,242 L162,208 L138,182 L105,155 L70,125 Z" />
            {/* Greenland */}
            <path d="M330,45 L395,38 L415,72 L378,96 L340,86 Z" />
            {/* South America */}
            <path d="M238,255 L285,260 L335,295 L350,340 L318,395 L290,445 L268,452 L255,405 L245,345 L228,295 Z" />
            {/* Europe */}
            <path d="M465,118 L485,92 L525,75 L568,78 L595,102 L582,132 L548,145 L522,154 L492,152 L470,142 Z" />
            {/* UK & Ireland */}
            <path d="M476,108 L488,105 L492,124 L478,128 Z" />
            {/* Africa */}
            <path d="M468,172 L528,166 L582,182 L615,222 L602,282 L572,348 L538,378 L512,358 L498,298 L462,255 L452,208 Z" />
            {/* Madagascar */}
            <path d="M615,315 L628,312 L625,348 L612,345 Z" />
            {/* Asia */}
            <path d="M585,82 L665,68 L765,72 L855,88 L888,125 L858,168 L825,205 L785,225 L752,252 L718,225 L685,235 L645,212 L605,195 L585,155 Z" />
            {/* Japan */}
            <path d="M862,150 L880,145 L884,175 L868,185 Z" />
            {/* Indonesia / SE Asia islands */}
            <path d="M745,268 L795,274 L835,286 L822,296 L768,288 Z" />
            {/* Australia */}
            <path d="M792,322 L862,315 L905,345 L898,395 L848,408 L798,388 L782,355 Z" />
            {/* New Zealand */}
            <path d="M928,402 L944,395 L948,425 L932,430 Z" />
          </g>

          {/* Visit Pins */}
          {locations.map((loc) => {
            const { x, y } = project(loc.lat, loc.lon);
            const r = Math.min(18, 8 + Math.log2(loc.count + 1) * 3.5);
            const isActive = selected?.city === loc.city && selected?.country === loc.country;
            return (
              <g
                key={`${loc.city}-${loc.country}`}
                transform={`translate(${x}, ${y})`}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setSelected(loc)}
                onClick={() => setSelected(loc)}
              >
                <circle r={r + 6} fill="rgba(214, 40, 57, 0.24)" />
                <circle
                  r={r}
                  fill={isActive ? '#e5b567' : '#d62839'}
                  stroke="#f6f1ea"
                  strokeWidth="1.5"
                />
                <text
                  textAnchor="middle"
                  dy="0.35em"
                  fill={isActive ? '#0b090c' : '#ffffff'}
                  fontSize={r > 12 ? '11' : '9.5'}
                  fontWeight="700"
                  style={{ pointerEvents: 'none', fontFamily: 'sans-serif' }}
                >
                  {loc.count}
                </text>
                <title>{`${loc.city} (${loc.country}) : ${loc.count} visite(s)`}</title>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Breakdown by City & Country */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
        <div>
          <h4 style={{ margin: '0 0 0.6rem', color: 'var(--gold)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Villes ({locations.length})
          </h4>
          {locations.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Les emplacements apparaîtront dès la prochaine visite sur colpodiscena.fr.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {locations.slice(0, 12).map((l) => (
                <button
                  key={`${l.city}-${l.country}`}
                  type="button"
                  onClick={() => setSelected(l)}
                  className="pill"
                  style={{ padding: '0.35rem 0.8rem', fontSize: '0.8rem' }}
                >
                  {l.city} ({l.country}) · <strong style={{ color: 'var(--gold)' }}>{l.count}</strong>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 style={{ margin: '0 0 0.6rem', color: 'var(--gold)', fontSize: '0.82rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Pays ({topCountries.length})
          </h4>
          {topCountries.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Aucun pays enregistré pour le moment.
            </p>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
              {topCountries.map((c) => (
                <span
                  key={c.country}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border)',
                    borderRadius: '999px',
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.82rem',
                  }}
                >
                  <strong>{c.country}</strong> · {c.count}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
