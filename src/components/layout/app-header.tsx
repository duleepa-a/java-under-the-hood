import { Aperture, ArrowUpRight } from "lucide-react";

export function AppHeader() {
  return (
    <header className="app-header">
      <a
        href="#workspace"
        className="brand"
        aria-label="Java-under-hood workspace"
      >
        <span className="brand-mark">
          <Aperture size={23} />
        </span>
        <span>
          Java<strong>-under-hood</strong>
          <span className="version"> / preview</span>
        </span>
      </a>
      <span className="header-tagline">
        See what happens behind your Java code.
      </span>
      <div className="header-right">
        <span className="mode-badge">
          <span />
          Simulation
        </span>
        <a href="#about" className="text-link">
          About this preview <ArrowUpRight size={13} />
        </a>
      </div>
    </header>
  );
}
