import { SCALES, SERVICE_MODULES } from '../utils/pricing';
import { ArrowCircle } from './Icons';

export function PricingSection() {
  return (
    <section className="sec pricing" id="pricing" aria-labelledby="price-h">
      <div className="sh">
        <div className="meta">
          <span className="eyebrow">
            <i />
            Pricing
          </span>
          <span className="idx">[ 06 / 07 ]</span>
        </div>
        <div>
          <h2 className="h2" id="price-h" data-words="">
            Price the harvest{' '}
            <span className="dim">
              <em>before you plant it.</em>
            </span>
          </h2>
          <p className="lead lead-spaced" data-rise="">
            Pick what you need. The estimate is the one we would send you, and it becomes a fixed quote within 48 hours.
          </p>
        </div>
      </div>
      <div className="calc" data-rise="">
        <div className="in">
          <div className="q">
            <span className="idx">( 1 ) What should we gild?</span>
            <div className="mods" id="mods">
              {SERVICE_MODULES.map((mod) => (
                <button
                  type="button"
                  key={mod.key}
                  className="mod"
                  data-k={mod.key}
                  aria-pressed={mod.defaultSelected ? 'true' : 'false'}
                >
                  <span className="bx">
                    <i />
                  </span>
                  {mod.label} <small>{mod.priceTag}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="q">
            <span className="idx">( 2 ) How big is the orchard?</span>
            <div className="seg" id="seg" role="group" aria-label="Company size">
              <span className="sl" id="segsl" />
              {SCALES.map((scale) => (
                <button
                  type="button"
                  key={scale.label}
                  aria-pressed={scale.index === 1 ? 'true' : 'false'}
                  data-s={scale.index}
                >
                  {scale.label}
                </button>
              ))}
            </div>
            <span className="seg-note" id="segnote">
              {SCALES[1].note}
            </span>
          </div>
          <div className="q">
            <span className="idx">( 3 ) Timeline</span>
            <button type="button" className="sw" id="rush" aria-pressed="false">
              <span className="tg">
                <i />
              </span>
              <span>
                Rush it<small>About 30% faster, 25% more.</small>
              </span>
            </button>
          </div>
        </div>
        <div className="out" aria-live="polite">
          <span className="eyebrow">
            <i />
            Your estimate
          </span>
          <div className="price">
            <small>£</small>
            <span id="price">53,500</span>
          </div>
          <div className="facts">
            <div className="stat">
              <span className="n" id="weeks">
                8
              </span>
              <span className="t">Weeks to harvest</span>
            </div>
            <div className="stat">
              <span className="n" id="team">
                3
              </span>
              <span className="t">People on it</span>
            </div>
          </div>
          <div className="bars" id="bars">
            <div className="bar">
              <span>Root</span>
              <span className="tr">
                <b />
              </span>
              <span className="v">0h</span>
            </div>
            <div className="bar">
              <span>Bough</span>
              <span className="tr">
                <b />
              </span>
              <span className="v">0h</span>
            </div>
            <div className="bar">
              <span>Blossom</span>
              <span className="tr">
                <b />
              </span>
              <span className="v">0h</span>
            </div>
            <div className="bar">
              <span>Fruit</span>
              <span className="tr">
                <b />
              </span>
              <span className="v">0h</span>
            </div>
          </div>
          <div className="out-foot">
            <a className="btn" href="#contact">
              Send this brief <ArrowCircle />
            </a>
            <span className="note">Fixed quote in 48 hours. No retainers.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
