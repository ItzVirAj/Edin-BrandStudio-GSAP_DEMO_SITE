import { useState } from 'react';

interface ProcessPhase {
  id: string;
  roman: string;
  num: string;
  weeks: string;
  spanRatio: number;
  title: string;
  italic?: boolean;
  subtitle: string;
  description: string;
  deliverables: string[];
  featured?: boolean;
}

const PHASES: ProcessPhase[] = [
  {
    id: 'root',
    roman: 'I',
    num: '01',
    weeks: 'Weeks 1–2',
    spanRatio: 2 / 12,
    title: 'Root',
    subtitle: 'Discover',
    description: 'Interviews, shelf walks and a hard look at what already works. We find the one true thing.',
    deliverables: ['Stakeholder sessions', 'Category audit', 'The golden sentence'],
  },
  {
    id: 'bough',
    roman: 'II',
    num: '02',
    weeks: 'Weeks 3–4',
    spanRatio: 2 / 12,
    title: 'Bough',
    subtitle: 'Shape the strategy',
    description: 'Positioning, naming routes and a voice, tested with the people who will buy it.',
    deliverables: ['Positioning', 'Naming routes', 'Verbal identity'],
  },
  {
    id: 'blossom',
    roman: 'III',
    num: '03',
    weeks: 'Weeks 5–10',
    spanRatio: 6 / 12,
    title: 'Blossom',
    italic: true,
    subtitle: 'Design the system',
    description: 'Identity, packaging and digital, built as one system and pressure-tested in the real world.',
    deliverables: ['Identity system', 'Packaging & print', 'Prototypes on shelf'],
    featured: true,
  },
  {
    id: 'fruit',
    roman: 'IV',
    num: '04',
    weeks: 'Weeks 11–12',
    spanRatio: 2 / 12,
    title: 'Fruit',
    subtitle: 'Launch & care',
    description: 'Artwork, rollout and launch, then ninety days of watching it work and tuning what doesn’t.',
    deliverables: ['Production artwork', 'Launch campaign', '90-day care'],
  },
];

function PhaseBotanicalGlyph({ id }: { id: string }) {
  if (id === 'root') {
    return (
      <svg className="proc-glyph" viewBox="0 0 64 64" aria-hidden="true">
        <path className="proc-draw" d="M32 10v20" pathLength={1} />
        <path className="proc-draw" d="M32 24 C24 30, 18 38, 14 52" pathLength={1} />
        <path className="proc-draw" d="M32 24 C40 30, 46 38, 50 52" pathLength={1} />
        <path className="proc-draw" d="M32 30 C30 38, 28 45, 26 54" pathLength={1} />
        <path className="proc-draw" d="M32 30 C35 38, 37 45, 39 54" pathLength={1} />
        <circle className="proc-dot" cx="32" cy="10" r="3" />
      </svg>
    );
  }
  if (id === 'bough') {
    return (
      <svg className="proc-glyph" viewBox="0 0 64 64" aria-hidden="true">
        <path className="proc-draw" d="M12 50 C24 44, 34 32, 52 14" pathLength={1} />
        <path className="proc-draw" d="M28 38 C26 28, 28 20, 34 12" pathLength={1} />
        <path className="proc-draw" d="M36 30 C44 28, 50 28, 56 32" pathLength={1} />
        <circle className="proc-dot" cx="52" cy="14" r="3" />
        <circle className="proc-dot" cx="34" cy="12" r="2.2" />
      </svg>
    );
  }
  if (id === 'blossom') {
    return (
      <svg className="proc-glyph" viewBox="0 0 64 64" aria-hidden="true">
        <circle className="proc-draw" cx="32" cy="18" r="10" pathLength={1} />
        <circle className="proc-draw" cx="46" cy="32" r="10" pathLength={1} />
        <circle className="proc-draw" cx="32" cy="46" r="10" pathLength={1} />
        <circle className="proc-draw" cx="18" cy="32" r="10" pathLength={1} />
        <circle className="proc-dot" cx="32" cy="32" r="4.5" />
      </svg>
    );
  }
  return (
    <svg className="proc-glyph" viewBox="0 0 64 64" aria-hidden="true">
      <path className="proc-draw" d="M32 10v10" pathLength={1} />
      <path className="proc-draw" d="M32 16 C37 10, 44 10, 46 14 C42 18, 37 18, 32 16 Z" pathLength={1} />
      <path
        className="proc-draw"
        d="M32 22 C24 19, 14 25, 14 37 C14 48, 22 55, 29 55 C31 55, 31.5 54, 32 54 C32.5 54, 33 55, 35 55 C42 55, 50 48, 50 37 C50 25, 40 19, 32 22 Z"
        pathLength={1}
      />
      <circle className="proc-dot" cx="38" cy="32" r="2.5" />
    </svg>
  );
}

export function ProcessSection() {
  const [activePhase, setActivePhase] = useState(2);

  return (
    <section className="sec process" id="process" aria-labelledby="proc-h">
      <div className="sh proc-sh">
        <div className="meta">
          <span className="eyebrow">
            <i />
            Process
          </span>
          <span className="idx">[ 05 / 07 ]</span>
        </div>
        <div className="proc-head-grid">
          <div>
            <h2 className="h2" id="proc-h" data-words="">
              From root{' '}
              <span className="dim">
                <em>to fruit.</em>
              </span>
            </h2>
            <p className="lead lead-spaced" data-rise="">
              Four seasons, compressed into weeks. One team carries your brand from the first question to the day it
              lands on a shelf.
            </p>
          </div>

          <div className="proc-summary" id="proc-summary" aria-label="Harvest cadence summary">
            <div className="proc-sum-item">
              <span className="n" data-count="12" data-pad="2">
                00
              </span>
              <span className="t">Weeks total</span>
            </div>
            <div className="proc-sum-item">
              <span className="n" data-count="4" data-pad="2">
                00
              </span>
              <span className="t">Seasons</span>
            </div>
            <div className="proc-sum-item">
              <span className="n" data-count="1" data-pad="2">
                00
              </span>
              <span className="t">Senior team</span>
            </div>
          </div>
        </div>
      </div>

      <div className="track proc-almanac" id="track">
        {/* Scroll-scrubbed botanical growth arc & season waypoints */}
        <div className="proc-horizon" aria-hidden="true">
          <svg className="proc-curve" viewBox="0 0 1200 110" preserveAspectRatio="none">
            <path
              d="M 24 86 C 140 86, 210 62, 330 62 C 450 62, 520 36, 636 36 C 756 36, 826 18, 944 18 L 1176 18"
              stroke="rgb(11 20 70 / .13)"
              strokeWidth="1.5"
              fill="none"
            />
            <path
              id="tline"
              d="M 24 86 C 140 86, 210 62, 330 62 C 450 62, 520 36, 636 36 C 756 36, 826 18, 944 18 L 1176 18"
              stroke="#0b1446"
              strokeWidth="2"
              fill="none"
              pathLength={1}
            />
          </svg>

          <div className="proc-waypoints">
            {PHASES.map((phase, i) => (
              <button
                key={phase.id}
                type="button"
                className={`proc-wp${activePhase === i ? ' is-active' : ''}`}
                data-proc-wp={i}
                style={{ '--wp-y': `${[78.2, 56.4, 32.7, 16.4][i]}%` } as React.CSSProperties}
                onClick={() => setActivePhase(i)}
                onMouseEnter={() => setActivePhase(i)}
                tabIndex={-1}
              >
                <span className="node">
                  <span className="proc-ring" />
                  <i />
                </span>
                <span className="proc-wp-label">
                  {phase.num} · {phase.weeks}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Mobile vertical spine */}
        <span className="vfill" id="vfill" />

        {/* Architectural 4-season folio plates */}
        <div className="steps proc-grid">
          {PHASES.map((phase, i) => {
            const isActive = activePhase === i;
            return (
              <article
                key={phase.id}
                className={`step proc-plate${phase.featured ? ' is-featured' : ''}${isActive ? ' is-active' : ''}`}
                data-step=""
                data-phase-idx={i}
                onMouseEnter={() => setActivePhase(i)}
                onClick={() => setActivePhase(i)}
              >
                <span className="node proc-mobile-node" aria-hidden="true">
                  <i />
                </span>

                <div className="proc-plate-top">
                  <div className="proc-plate-meta">
                    <span className="proc-roman">{phase.roman}</span>
                    <span className="wk">{phase.weeks}</span>
                  </div>
                  <PhaseBotanicalGlyph id={phase.id} />
                </div>

                <div className="proc-plate-head">
                  <h3>{phase.italic ? <em>{phase.title}</em> : phase.title}</h3>
                  <div className="sub">{phase.subtitle}</div>
                </div>

                <p>{phase.description}</p>

                <span className="proc-plate-rule" aria-hidden="true" />

                <ul>
                  {phase.deliverables.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>

                <div className="proc-span" aria-label={`Duration: ${phase.weeks}`}>
                  <div className="proc-span-head">
                    <span>Season {phase.num}</span>
                    <span>{Math.round(phase.spanRatio * 12)} wks</span>
                  </div>
                  <div className="proc-span-track">
                    <span
                      className="proc-span-fill"
                      data-span-ratio={phase.spanRatio.toFixed(3)}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
