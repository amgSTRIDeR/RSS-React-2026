import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import logo from '../assets/rick-and-morty.webp';
import scanSound from '../assets/scan.wav';
import { DEFAULT_CATALOG } from '../routing/urls';

export interface LayoutContext {
  playScan: () => void;
}

interface HeaderProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

function SiteHeader({ soundEnabled, onToggleSound }: HeaderProps) {
  const onCatalog = useLocation().pathname.startsWith('/page/');

  return (
    <header className="site-header">
      <div className="shell header-content">
        <Link to={DEFAULT_CATALOG} className="brand" aria-label="Portal Index home">
          <img src={logo} alt="Rick and Morty" width="180" height="55" />
          <strong>PORTAL INDEX</strong>
        </Link>
        <nav aria-label="Main navigation" className="main-nav">
          <Link
            to={DEFAULT_CATALOG}
            className={onCatalog ? 'active' : undefined}
            aria-current={onCatalog ? 'page' : undefined}
          >
            Characters
          </Link>
          <NavLink to="/about">About</NavLink>
        </nav>
        <div className="header-tools">
          <span className="system-status">
            <span className="live-dot" /> FEDERATION TERMINAL ONLINE
          </span>
          <button
            type="button"
            className="sound-toggle"
            aria-label="Scan sound"
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? '♪ Sound on' : '♪ Sound off'}
          </button>
        </div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer shell">
      <span>
        Powered by{' '}
        <a href="https://rickandmortyapi.com/" target="_blank" rel="noreferrer">
          the Rick and Morty API
        </a>
      </span>
      <span>Jerry accepted all cookies. Then he ate them.</span>
    </footer>
  );
}

export function AppLayout() {
  const [soundEnabled, setSoundEnabled] = useState(false);

  function playScan() {
    if (!soundEnabled) return;
    const audio = new Audio(scanSound);
    audio.volume = 0.25;
    void audio.play().catch(() => {});
  }

  return (
    <>
      <SiteHeader
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((previous) => !previous)}
      />
      {}
      <Outlet context={{ playScan } satisfies LayoutContext} />
      <SiteFooter />
    </>
  );
}
