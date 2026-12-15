import { ArrowCircle, BrandAppleIcon } from './Icons';

export function Navbar() {
  return (
    <>
      <header className="nav" id="nav">
        <a className="pill brand" href="#top" aria-label="Edin, home">
          <BrandAppleIcon />
          <span>Edin</span>
        </a>
        <nav className="pill links" aria-label="Primary">
          <a href="#services">Services</a>
          <a href="#work">Work</a>
          <a href="#process">Process</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">Questions</a>
        </nav>
        <a className="btn" href="#contact">
          Start a brief <ArrowCircle />
        </a>
        <button
          type="button"
          className="pill burger"
          id="burger"
          aria-label="Open menu"
          aria-expanded="false"
          aria-controls="menu"
        >
          <i />
          <i />
        </button>
      </header>
      <div id="menu" aria-hidden="true">
        <a href="#services">Services</a>
        <a href="#work">
          Selected <em>work</em>
        </a>
        <a href="#process">Process</a>
        <a href="#pricing">Pricing</a>
        <a href="#faq">Questions</a>
        <div className="mfoot">
          <a className="btn" href="#contact">
            Start a brief <ArrowCircle />
          </a>
        </div>
      </div>
    </>
  );
}
