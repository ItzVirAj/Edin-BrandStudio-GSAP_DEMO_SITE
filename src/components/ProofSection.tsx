export function ProofSection() {
  const year = new Date().getFullYear();

  return (
    <section className="sec proof" aria-labelledby="proof-h">
      <div className="sh">
        <div className="meta">
          <span className="eyebrow">
            <i />
            Proof
          </span>
          <span className="idx">[ 07 / 07 ]</span>
        </div>
        <h2 className="h2" id="proof-h" data-words="">
          Our clients don’t write quotes.{' '}
          <span className="dim">
            <em>They send numbers.</em>
          </span>
        </h2>
      </div>
      <div className="figs">
        <div className="fig" data-rise="">
          <div className="n" data-count="96" data-suffix="%">
            0
          </div>
          <p>“We came back for the next brand before the first one launched.”</p>
          <span className="by">
            Clients who return · 2014–<span data-year="">{year}</span>
          </span>
        </div>
        <div className="fig" data-rise="">
          <div className="n" data-count="3.4" data-dec="1" data-suffix="×">
            0
          </div>
          <p>“People ask for it by name now. They used to ask for ‘the honey’.”</p>
          <span className="by">Marrowby · recall panel</span>
        </div>
        <div className="fig" data-rise="">
          <div className="n" data-count="212" data-prefix="+" data-suffix="%">
            0
          </div>
          <p>“The cap does the selling. We just keep the counter stocked.”</p>
          <span className="by">Saffrey · launch trial</span>
        </div>
        <div className="fig" data-rise="">
          <div className="n" data-count="41">
            0
          </div>
          <p>“Days from first call to a full shelf. We had budgeted a year.”</p>
          <span className="by">Bole &amp; Bramble · first season</span>
        </div>
      </div>
      <div className="words" data-rise="">
        <span className="idx">Also gilded —</span>
        <span>Wrenfield</span>
        <span>Ostra Rooms</span>
        <span>Tallow &amp; Pine</span>
        <span>Quaysmith</span>
        <span>Hollin</span>
        <span>Corvid Press</span>
        <span>Pellmay</span>
      </div>
    </section>
  );
}
