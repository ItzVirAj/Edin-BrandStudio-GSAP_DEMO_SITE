interface CaseStudy {
  id: string;
  eyebrow: string;
  titlePrefix: string;
  titleEmphasis: string;
  description: string;
  chips: string[];
  afterSrc: string;
  afterAlt: string;
  beforeSrc: string;
  beforeAlt: string;
  kpis: Array<{
    count: string;
    dec?: string;
    prefix?: string;
    suffix?: string;
    label: string;
  }>;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'marrowby',
    eyebrow: 'Marrowby — wildflower honey',
    titlePrefix: 'From “honey” to ',
    titleEmphasis: 'Marrowby.',
    description:
      'A family apiary selling a premium product in a supermarket jar. We named the hives, set a letterpress label and gave the lid the weight of something worth keeping.',
    chips: ['Naming', 'Identity', 'Packaging'],
    afterSrc: '/assets/case1-after.webp',
    afterAlt: 'Marrowby honey jar after the rebrand: amber glass, brass lid, letterpress label',
    beforeSrc: '/assets/case1-before.webp',
    beforeAlt: 'Marrowby honey jar before: generic white label, black lid',
    kpis: [
      { count: '3.4', dec: '1', suffix: '×', label: 'unprompted recall at 6 months' },
      { count: '38', prefix: '+', suffix: '%', label: 'price per jar, no drop in volume' },
    ],
  },
  {
    id: 'saffrey',
    eyebrow: 'Saffrey — perfumery',
    titlePrefix: 'A cap you ',
    titleEmphasis: 'want to hold.',
    description:
      'An independent nose with a brilliant scent and a bottle nobody noticed. We sculpted a golden apple for the cap and built the house around the moment it’s lifted.',
    chips: ['Identity', 'Object', 'Launch'],
    afterSrc: '/assets/case2-after.webp',
    afterAlt: 'Saffrey perfume after the rebrand: faceted bottle with a gold apple cap and blue gift box',
    beforeSrc: '/assets/case2-before.webp',
    beforeAlt: 'Saffrey perfume before: black cap and plain kraft box',
    kpis: [
      { count: '212', prefix: '+', suffix: '%', label: 'counter pick-ups in the launch trial' },
      { count: '9', suffix: ' wks', label: 'to sell through the first run' },
    ],
  },
  {
    id: 'bole-bramble',
    eyebrow: 'Bole & Bramble — craft cider',
    titlePrefix: 'Blue glass, ',
    titleEmphasis: 'gold orchard.',
    description:
      'Two growers, one orchard, a shelf of green bottles that all looked the same. We changed the glass, engraved the orchard on the label and stopped calling it “cider”.',
    chips: ['Strategy', 'Naming', 'Packaging'],
    afterSrc: '/assets/case3-after.webp',
    afterAlt: 'Bole & Bramble cider after the rebrand: deep blue bottles with engraved labels and gold neck foil',
    beforeSrc: '/assets/case3-before.webp',
    beforeAlt: 'Bole & Bramble cider before: green bottles with generic white labels',
    kpis: [
      { count: '41', suffix: ' days', label: 'from first brief to the shelf' },
      { count: '27', suffix: ' bars', label: 'new stockists in the first season' },
    ],
  },
];

export function WorkSection() {
  return (
    <section className="sec cases" id="work" aria-labelledby="work-h">
      <div className="sh">
        <div className="meta">
          <span className="eyebrow">
            <i />
            Selected work
          </span>
          <span className="idx">[ 04 / 07 ]</span>
        </div>
        <h2 className="h2" id="work-h" data-words="">
          Before. After.{' '}
          <span className="dim">
            <em>Golden.</em>
          </span>
        </h2>
      </div>
      <div className="stack" id="stack">
        {CASE_STUDIES.map((cs) => (
          <article className="case" key={cs.id}>
            <div className="in">
              <div className="ba" data-ba="" data-testid={`ba-${cs.id}`}>
                <img src={cs.afterSrc} alt={cs.afterAlt} loading="lazy" />
                <img className="bf" src={cs.beforeSrc} alt={cs.beforeAlt} loading="lazy" />
                <span className="tag b">Before</span>
                <span className="tag a">After</span>
                <span className="hd" />
                <span className="kn" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                  </svg>
                </span>
              </div>
              <div className="info">
                <span className="eyebrow">
                  <i />
                  {cs.eyebrow}
                </span>
                <h3>
                  {cs.titlePrefix}
                  <em>{cs.titleEmphasis}</em>
                </h3>
                <p>{cs.description}</p>
                <div className="chips case-chips">
                  {cs.chips.map((chip) => (
                    <span className="chip" key={chip}>
                      {chip}
                    </span>
                  ))}
                </div>
                <div className="kpis">
                  {cs.kpis.map((kpi) => (
                    <div key={kpi.label}>
                      <div
                        className="n"
                        data-count={kpi.count}
                        data-dec={kpi.dec}
                        data-prefix={kpi.prefix}
                        data-suffix={kpi.suffix}
                      >
                        0
                      </div>
                      <div className="t">{kpi.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <span className="shade" />
          </article>
        ))}
      </div>
    </section>
  );
}
