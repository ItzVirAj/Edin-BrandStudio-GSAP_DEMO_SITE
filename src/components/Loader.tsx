export function Loader() {
  return (
    <div id="loader" aria-hidden="true">
      <div className="lw">
        <svg viewBox="0 0 88 99">
          <defs>
            <linearGradient id="lg" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#ffb35c" />
              <stop offset="1" stopColor="#ffd9a3" />
            </linearGradient>
            <clipPath id="lc">
              <path
                id="lap"
                d="M44 26c-6-5-15-6-22-2C10 30 6 44 9 58c3 15 12 32 23 37 5 2 8 0 12-1 4 1 7 3 12 1 11-5 20-22 23-37 3-14-1-28-13-34-7-4-16-3-22 2z"
              />
            </clipPath>
          </defs>
          <path
            d="M44 26c-6-5-15-6-22-2C10 30 6 44 9 58c3 15 12 32 23 37 5 2 8 0 12-1 4 1 7 3 12 1 11-5 20-22 23-37 3-14-1-28-13-34-7-4-16-3-22 2z"
            fill="rgb(255 244 228 / .07)"
            stroke="rgb(255 244 228 / .35)"
            strokeWidth="1"
          />
          <g clipPath="url(#lc)">
            <rect id="lfill" x="0" y="0" width="88" height="99" fill="url(#lg)" />
          </g>
          <path d="M44 26c0-8 2-15 7-21" fill="none" stroke="rgb(255 244 228 / .6)" strokeWidth="2" strokeLinecap="round" />
          <path d="M50 12c6-6 16-7 22-3-5 7-15 9-22 3z" fill="rgb(255 244 228 / .5)" />
        </svg>
        <div className="pct">
          <span id="lpct">0</span>%
        </div>
        <div className="track">
          <b id="ltrack" />
        </div>
        <div className="wm">Edin</div>
      </div>
    </div>
  );
}
