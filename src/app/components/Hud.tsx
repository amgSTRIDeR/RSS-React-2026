import { Glyph } from '../../shared/ui/Glyph';

export function HeaderHud() {
  return (
    <header className="hud">
      <div className="brand">
        <div className="vault-number">33</div>
        <div>
          <strong>VAULT 33</strong>
          <span>OVERSEER</span>
        </div>
      </div>
      <h1>WASTELAND INTEL</h1>
      <div className="hud-status">
        <Glyph name="radio" />
        <span>MOCK DATA</span>
      </div>
    </header>
  );
}

export function FooterHud() {
  return (
    <footer className="bottom-hud">
      <span>Fictional sector data</span>
      <div className="location-hud">
        <Glyph name="radio" />
        <strong>FIELD INTEL</strong>
      </div>
    </footer>
  );
}
