import { ArrowCircle } from './Icons';

export function HeroSection() {
  return (
    <section className="hero" id="hero" aria-label="Edin — worth reaching for">
      <canvas id="sky" aria-hidden="true" data-testid="sky-canvas" />
      <div className="stage" id="stage">
        <h1 id="h1" aria-label="Worth reaching for.">
          <span className="l l1" data-split="">
            Worth
          </span>
          <span className="l l2" data-split="">
            <em>reaching</em> <span className="dim l3">for.</span>
          </span>
        </h1>
        <svg className="flourish" id="flourish" viewBox="0 0 640 90" aria-hidden="true">
          <defs>
            <linearGradient id="gfl" x1="0" x2="1">
              <stop offset="0" stopColor="#ffd9a3" stopOpacity="0" />
              <stop offset=".25" stopColor="#ffd9a3" />
              <stop offset="1" stopColor="#ffb35c" />
            </linearGradient>
          </defs>
          <path
            id="flp"
            d="M8 52C90 70 190 74 300 58c70-10 120-30 150-22 22 6 6 30-14 22-18-8 6-30 44-30 50 0 110 16 150 6"
          />
        </svg>
        <img className="branch" id="branch" src="/assets/branch.webp" alt="" draggable={false} />
        <img
          className="apple"
          id="apple"
          src="/assets/apple.webp"
          alt="A golden apple hanging from a gnarled branch"
          draggable={false}
        />
        <button type="button" className="applehit" id="applehit" aria-label="Tap the golden apple" />
        <div className="gilded" id="gilded" data-hud="">
          <svg viewBox="0 0 120 60" aria-hidden="true">
            <path id="glead" d="M140 -8 L84 50 H0" fill="none" stroke="rgb(255 244 228/.5)" strokeWidth="1" />
          </svg>
          <span className="lab">
            <span className="dot" />
            Tap the apple
          </span>
          <b id="gcount" data-testid="gilded-count">
            000
          </b>
        </div>
        <img className="hand" id="hand" src="/assets/hand.webp" alt="" draggable={false} />
      </div>
      <canvas id="fx" aria-hidden="true" data-testid="fx-canvas" />
      <div className="frame" id="frame" aria-hidden="true">
        <b className="tl" />
        <b className="tr" />
        <b className="bl" />
        <b className="br" />
      </div>
      <div className="side l" data-hud="">
        <b>[ 01 / 07 ]</b>&nbsp;&nbsp;Golden hour — N 38°43′ W 9°08′
      </div>
      <div className="band" id="band">
        <p data-hud="">
          We name, shape and polish brands until they are <b>the one thing on the shelf people reach for.</b>
        </p>
        <div className="stats" data-hud="">
          <div className="stat">
            <span className="n" data-count="140" data-suffix="+">
              0
            </span>
            <span className="t">Brands gilded</span>
          </div>
        </div>
        <div className="act" data-hud="">
          <a className="btn" href="#work">
            See the harvest <ArrowCircle />
          </a>
        </div>
      </div>
    </section>
  );
}
