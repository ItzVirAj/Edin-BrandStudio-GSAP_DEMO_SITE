import { ArrowCircle } from './Icons';

export function FooterSection() {
  const year = new Date().getFullYear();

  return (
    <footer id="contact" aria-labelledby="foot-h">
      <div className="skyb" aria-hidden="true" />
      <img className="fcoin" id="fcoin" src="/assets/coin.webp" alt="" loading="lazy" />
      <div className="fcta">
        <div>
          <span className="eyebrow">
            <i />
            Start a brief
          </span>
          <h2 className="h2" id="foot-h" data-words="">
            Let’s find{' '}
            <span className="dim">
              <em>your golden apple.</em>
            </span>
          </h2>
        </div>
        <div className="right" data-rise="">
          <a className="mail" href="mailto:hello@edin.studio">
            hello@edin.studio
          </a>
          <a className="btn" href="mailto:hello@edin.studio">
            Book a 45-minute call <ArrowCircle />
          </a>
        </div>
      </div>
      <div className="wordmark" data-split="" aria-label="Edin">
        Ed<em>in</em>
      </div>
      <div className="fbar">
        <span>
          © <span data-year="">{year}</span> Edin Studio
        </span>
        <nav aria-label="Footer">
          <a href="#top">Journal</a>
          <a href="#top">Newsletter</a>
          <a href="#top">Studio notes</a>
          <a href="#top">Careers</a>
        </nav>
        <span>Lisbon · Leeds</span>
      </div>
    </footer>
  );
}
