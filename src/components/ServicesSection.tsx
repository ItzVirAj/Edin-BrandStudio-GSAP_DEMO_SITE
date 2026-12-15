import { useState } from 'react';
import { ArrowCircle } from './Icons';

interface ServiceItem {
  id: string;
  num: string;
  title: string;
  italicTitle?: string;
  cadence: string;
  tagline: string;
  description: string;
  deliverables: string[];
  metricValue: string;
  metricLabel: string;
  secondaryValue: string;
  secondaryLabel: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: 'identity',
    num: '01',
    title: 'Identity',
    italicTitle: 'systems',
    cadence: '4–6 wks',
    tagline: 'One unmistakable mark across every surface.',
    description:
      'Wordmarks, type, colour and the hundred small rules that make a brand look like itself on a jar, a van and a phone screen.',
    deliverables: ['Wordmark', 'Type', 'Colour', 'Guidelines'],
    metricValue: '04',
    metricLabel: 'Core artefacts',
    secondaryValue: '100+',
    secondaryLabel: 'System rules',
  },
  {
    id: 'naming',
    num: '02',
    title: 'Naming &',
    italicTitle: 'voice',
    cadence: '2–4 wks',
    tagline: 'Inevitable the first time you hear it.',
    description:
      'Names that sound inevitable the first time you hear them, cleared in 14 markets, and a voice that knows when to stop talking.',
    deliverables: ['Naming', 'Taglines', 'Tone of voice'],
    metricValue: '14',
    metricLabel: 'Markets cleared',
    secondaryValue: '03',
    secondaryLabel: 'Named routes',
  },
  {
    id: 'packaging',
    num: '03',
    title: 'Packaging',
    cadence: '4–8 wks',
    tagline: 'The thing they actually pick up.',
    description:
      'The thing they actually pick up. Structure, print, finishes and the foil that catches the light.',
    deliverables: ['Structure', 'Print', 'Finishes', 'Foil & stock'],
    metricValue: '1:1',
    metricLabel: 'Shelf mockups',
    secondaryValue: '04',
    secondaryLabel: 'Press checks',
  },
  {
    id: 'digital',
    num: '04',
    title: 'Digital &',
    italicTitle: 'motion',
    cadence: '4–6 wks',
    tagline: 'Surfaces that move the way the brand speaks.',
    description: 'Sites, product surfaces and motion identities that move the way the brand speaks.',
    deliverables: ['Websites', 'Product UI', 'Motion rules', 'Design tokens'],
    metricValue: '60',
    metricLabel: 'Fps motion',
    secondaryValue: '04',
    secondaryLabel: 'Core surfaces',
  },
  {
    id: 'launch',
    num: '05',
    title: 'Launch',
    cadence: '3–4 wks',
    tagline: 'So the fruit lands where people are looking.',
    description:
      'Campaign, press kit and the first ninety days, so the fruit lands where people are looking.',
    deliverables: ['Campaign', 'Press kit', 'Rollout', '90-day care'],
    metricValue: '90',
    metricLabel: 'Days of care',
    secondaryValue: '01',
    secondaryLabel: 'Unified team',
  },
];

function ServiceEmblem({ id }: { id: string }) {
  if (id === 'identity') {
    return (
      <div className="svc-coin-wrap" data-svc-emblem="">
        <img
          className="svc-coin"
          id="svc-coin"
          src="/assets/coin.webp"
          alt="Gilded Edin identity emblem"
          loading="lazy"
          draggable={false}
        />
      </div>
    );
  }

  if (id === 'naming') {
    return (
      <svg className="svc-emblem-svg" viewBox="0 0 180 180" aria-hidden="true" data-svc-emblem="">
        <circle
          className="svc-draw"
          cx="90"
          cy="90"
          r="64"
          pathLength={1}
          fill="none"
          stroke="rgb(255 244 228 / .28)"
          strokeWidth="1.2"
        />
        <ellipse
          className="svc-draw"
          cx="90"
          cy="90"
          rx="32"
          ry="64"
          pathLength={1}
          fill="none"
          stroke="rgb(255 179 92 / .85)"
          strokeWidth="1.35"
        />
        <ellipse
          className="svc-draw"
          cx="90"
          cy="90"
          rx="64"
          ry="24"
          pathLength={1}
          fill="none"
          stroke="rgb(255 217 163 / .5)"
          strokeWidth="1.1"
        />
        <line
          className="svc-draw"
          x1="26"
          y1="90"
          x2="154"
          y2="90"
          pathLength={1}
          stroke="rgb(255 179 92 / .75)"
          strokeWidth="1.2"
        />
        <circle cx="90" cy="90" r="4.5" fill="#ffb35c" />
      </svg>
    );
  }

  if (id === 'packaging') {
    return (
      <svg className="svc-emblem-svg" viewBox="0 0 180 180" aria-hidden="true" data-svc-emblem="">
        <rect
          className="svc-draw"
          x="48"
          y="34"
          width="84"
          height="112"
          rx="12"
          pathLength={1}
          fill="none"
          stroke="rgb(255 244 228 / .34)"
          strokeWidth="1.25"
        />
        <rect
          className="svc-draw"
          x="60"
          y="58"
          width="60"
          height="64"
          rx="4"
          pathLength={1}
          fill="none"
          stroke="rgb(255 179 92 / .85)"
          strokeWidth="1.3"
        />
        <line
          className="svc-draw"
          x1="72"
          y1="82"
          x2="108"
          y2="82"
          pathLength={1}
          stroke="rgb(255 217 163 / .9)"
          strokeWidth="1.3"
        />
        <line
          className="svc-draw"
          x1="72"
          y1="96"
          x2="96"
          y2="96"
          pathLength={1}
          stroke="rgb(255 244 228 / .5)"
          strokeWidth="1.15"
        />
        <path
          className="svc-draw"
          d="M68 34V24h44v10"
          pathLength={1}
          fill="none"
          stroke="rgb(255 179 92 / .85)"
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  if (id === 'digital') {
    return (
      <svg className="svc-emblem-svg" viewBox="0 0 180 180" aria-hidden="true" data-svc-emblem="">
        <rect
          className="svc-draw"
          x="26"
          y="46"
          width="128"
          height="88"
          rx="10"
          pathLength={1}
          fill="none"
          stroke="rgb(255 244 228 / .3)"
          strokeWidth="1.25"
        />
        <path
          className="svc-draw"
          d="M42 110 C64 68, 84 120, 108 78 S134 94, 142 74"
          pathLength={1}
          fill="none"
          stroke="rgb(255 179 92 / .9)"
          strokeWidth="1.5"
        />
        <circle cx="42" cy="110" r="3.5" fill="#ffd9a3" />
        <circle cx="108" cy="78" r="4.5" fill="#ffb35c" />
        <circle cx="142" cy="74" r="3.5" fill="#ffd9a3" />
      </svg>
    );
  }

  return (
    <svg className="svc-emblem-svg" viewBox="0 0 180 180" aria-hidden="true" data-svc-emblem="">
      <circle
        className="svc-draw"
        cx="90"
        cy="60"
        r="20"
        pathLength={1}
        fill="none"
        stroke="rgb(255 244 228 / .34)"
        strokeWidth="1.25"
      />
      <path
        className="svc-draw"
        d="M90 26v126"
        pathLength={1}
        fill="none"
        stroke="rgb(255 179 92 / .9)"
        strokeWidth="1.4"
      />
      <path
        className="svc-draw"
        d="M44 108 L90 152 L136 108"
        pathLength={1}
        fill="none"
        stroke="rgb(255 179 92 / .85)"
        strokeWidth="1.4"
      />
      <path
        className="svc-draw"
        d="M58 92 L90 124 L122 92"
        pathLength={1}
        fill="none"
        stroke="rgb(255 217 163 / .45)"
        strokeWidth="1.1"
      />
      <circle cx="90" cy="60" r="5" fill="#ffb35c" />
    </svg>
  );
}

export function ServicesSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = SERVICES[activeIndex];

  return (
    <section className="sec services" id="services" aria-labelledby="svc-h">
      <div className="sh svc-sh">
        <div className="meta">
          <span className="eyebrow">
            <i />
            Services
          </span>
          <span className="idx">[ 03 / 07 ]</span>
        </div>
        <div className="svc-head-main">
          <h2 className="h2" id="svc-h" data-words="">
            What we gild,{' '}
            <span className="dim">
              <em>and how far it reaches.</em>
            </span>
          </h2>
          <div className="svc-head-foot">
            <span className="svc-rule" id="svc-rule" aria-hidden="true" />
            <p className="lead" data-rise="">
              Five disciplines under one roof — built to travel from a single mark on a label to the full weight of a
              launch.
            </p>
            <span className="idx svc-head-note">05 Disciplines · Fixed Scope</span>
          </div>
        </div>
      </div>

      <div className="svc-atelier" id="svc-atelier">
        <div className="svc-list" role="list" aria-label="Studio services">
          {SERVICES.map((svc, idx) => {
            const isActive = idx === activeIndex;
            return (
              <article
                key={svc.id}
                role="listitem"
                className={`svc-row${isActive ? ' is-active' : ''}`}
                data-svc-row={svc.id}
                onMouseEnter={() => setActiveIndex(idx)}
              >
                <span className="svc-row-line" aria-hidden="true" />
                <span className="svc-row-glow" aria-hidden="true" />
                <button
                  type="button"
                  className="svc-row-trigger"
                  aria-expanded={isActive}
                  onClick={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                >
                  <span className="svc-row-num">{svc.num}</span>
                  <span className="svc-row-title">
                    {svc.title}
                    {svc.italicTitle ? (
                      <>
                        {' '}
                        <em>{svc.italicTitle}</em>
                      </>
                    ) : null}
                  </span>
                  <span className="svc-row-cadence">{svc.cadence}</span>
                  <span className="svc-row-arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </button>

                <div className="svc-row-detail">
                  <div className="svc-row-detail-inner">
                    <p>{svc.description}</p>
                    <div className="svc-deliverables" aria-label={`${svc.title} deliverables`}>
                      {svc.deliverables.map((item, dIdx) => (
                        <span key={item} className="svc-deliv-item">
                          {dIdx > 0 && (
                            <span className="svc-dot" aria-hidden="true">
                              ·
                            </span>
                          )}
                          <span>{item}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <aside className="svc-stage" id="svc-stage" data-active-svc={active.id} aria-live="polite">
          <div className="svc-stage-top">
            <span>Discipline {active.num} / 05</span>
            <span>{active.cadence}</span>
          </div>

          <div className="svc-stage-orb">
            <svg className="svc-reticle" viewBox="0 0 280 280" aria-hidden="true">
              <circle
                id="svc-ring-outer"
                cx="140"
                cy="140"
                r="116"
                pathLength={1}
                fill="none"
                stroke="rgb(255 244 228 / .15)"
                strokeWidth="1"
              />
              <circle
                id="svc-ring-inner"
                cx="140"
                cy="140"
                r="92"
                fill="none"
                stroke="rgb(255 179 92 / .34)"
                strokeWidth="1"
                strokeDasharray="2 7"
              />
              <line className="svc-tick" x1="14" y1="140" x2="28" y2="140" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
              <line className="svc-tick" x1="252" y1="140" x2="266" y2="140" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
              <line className="svc-tick" x1="140" y1="14" x2="140" y2="28" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
              <line className="svc-tick" x1="140" y1="252" x2="140" y2="266" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
            </svg>
            <div className="svc-glow" id="svc-glow" aria-hidden="true" />
            <div className="svc-emblem-slot" id="svc-emblem-slot" key={active.id}>
              <ServiceEmblem id={active.id} />
            </div>
          </div>

          <div className="svc-stage-copy" key={`copy-${active.id}`}>
            <h3>
              {active.title}
              {active.italicTitle ? (
                <>
                  {' '}
                  <em>{active.italicTitle}</em>
                </>
              ) : null}
            </h3>
            <p className="svc-stage-tagline">{active.tagline}</p>
          </div>

          <div className="svc-stage-ledger">
            <div className="svc-stat">
              <span className="n">{active.metricValue}</span>
              <span className="t">{active.metricLabel}</span>
            </div>
            <div className="svc-stat">
              <span className="n">{active.secondaryValue}</span>
              <span className="t">{active.secondaryLabel}</span>
            </div>
            <a className="svc-stage-cta" href="#pricing">
              <span>Price scope</span>
              <ArrowCircle />
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}
