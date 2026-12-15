import { ArrowCircle } from './Icons';

const MARQUEE_WORDS = ['Naming', 'Identity', 'Packaging', 'Voice', 'Motion', 'Launch', 'Strategy', 'Objects'];

function MarqueeApple() {
  return (
    <svg viewBox="0 0 88 99" aria-hidden="true">
      <path
        d="M44 26c-6-5-15-6-22-2C10 30 6 44 9 58c3 15 12 32 23 37 5 2 8 0 12-1 4 1 7 3 12 1 11-5 20-22 23-37 3-14-1-28-13-34-7-4-16-3-22 2z"
        fill="#ffb35c"
      />
    </svg>
  );
}

export function StatementMarquee() {
  return (
    <>
      <section className="statement" id="idea" aria-label="What we believe">
        <div className="idea-shell">
          <div className="meta">
            <span className="eyebrow">
              <i />
              The idea
            </span>
            <span className="idx">[ 02 / 07 ]</span>
          </div>

          <div className="idea-body">
            <div className="idea-copy">
              <p className="big" data-words="">
                <span className="dim">Most brands are a branch full of leaves.</span> Ours have one piece of fruit on
                them — <em>polished until nobody can look anywhere else.</em>
              </p>

              <div className="idea-foot">
                <span className="idea-rule" id="idea-rule" aria-hidden="true" />
                <p className="lead" data-rise="">
                  Eleven people, two studios, one rule: we only take on what we can make golden. Strategy, naming,
                  identity, packaging and launch, under one roof and one standard.
                </p>

                <div className="idea-disciplines" id="idea-disciplines" aria-label="Core disciplines">
                  <span>Strategy</span>
                  <span aria-hidden="true">·</span>
                  <span>Naming</span>
                  <span aria-hidden="true">·</span>
                  <span>Identity</span>
                  <span aria-hidden="true">·</span>
                  <span>Packaging</span>
                  <span aria-hidden="true">·</span>
                  <span>Launch</span>
                </div>

                <div className="idea-actions" id="idea-actions">
                  <a className="btn ghost has-ar" href="#process">
                    How we work <ArrowCircle />
                  </a>
                </div>
              </div>
            </div>

            <aside className="idea-specimen" id="idea-specimen" aria-label="Studio principle">
              <div className="idea-specimen-top">
                <span>Lisbon · Leeds</span>
                <span>Est. 2014</span>
              </div>

              <div className="idea-orb">
                <svg className="idea-reticle" viewBox="0 0 280 280" aria-hidden="true">
                  <line
                    id="idea-plumb"
                    x1="140"
                    y1="0"
                    x2="140"
                    y2="54"
                    pathLength={1}
                    stroke="rgb(255 217 163 / .55)"
                    strokeWidth="1"
                  />
                  <circle
                    id="idea-ring-outer"
                    cx="140"
                    cy="146"
                    r="108"
                    pathLength={1}
                    fill="none"
                    stroke="rgb(255 244 228 / .16)"
                    strokeWidth="1"
                  />
                  <circle
                    id="idea-ring-inner"
                    cx="140"
                    cy="146"
                    r="86"
                    fill="none"
                    stroke="rgb(255 179 92 / .34)"
                    strokeWidth="1"
                    strokeDasharray="2 6"
                  />
                  <line className="idea-tick" x1="22" y1="146" x2="36" y2="146" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
                  <line className="idea-tick" x1="244" y1="146" x2="258" y2="146" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
                  <line className="idea-tick" x1="140" y1="254" x2="140" y2="268" stroke="rgb(255 244 228 / .35)" strokeWidth="1" />
                </svg>
                <div className="idea-glow" id="idea-glow" aria-hidden="true" />
                <div className="idea-apple-wrap" id="idea-apple-wrap">
                  <img
                    className="idea-apple"
                    id="idea-apple"
                    src="/assets/apple.webp"
                    alt="A single polished golden apple"
                    loading="lazy"
                    draggable={false}
                  />
                </div>
              </div>

              <p className="idea-caption" id="idea-caption">
                One piece of fruit.
              </p>

              <div className="idea-ledger">
                <div className="idea-metric">
                  <span className="n" data-count="11" data-pad="2">
                    00
                  </span>
                  <span className="t">People</span>
                </div>
                <div className="idea-metric">
                  <span className="n" data-count="2" data-pad="2">
                    00
                  </span>
                  <span className="t">Studios</span>
                </div>
                <div className="idea-metric">
                  <span className="n" data-count="1" data-pad="2">
                    00
                  </span>
                  <span className="t">Rule</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
      <div className="marq" aria-hidden="true">
        <div className="tr" id="marq">
          {[0, 1].map((dup) =>
            MARQUEE_WORDS.map((word) => (
              <span key={`${dup}-${word}`}>
                {word}
                <MarqueeApple />
              </span>
            )),
          )}
        </div>
      </div>
    </>
  );
}
