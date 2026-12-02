// Surcouche HTML : carte d'identité du monument, barre de commandes et aide.
import { VIEWPOINTS } from '../viewpoints.js';
import './overlay.css';

const FACTS = [
  { value: '26 m', label: 'de haut avec le quadrige' },
  { value: '62,5 m', label: 'de large, pavillons compris' },
  { value: '12', label: 'colonnes doriques de 13,5 m' },
  { value: '5', label: 'passages, dont un central de 5,65 m' },
];

export default function Overlay({ state, onView, onNight, onTour }) {
  const { night, view, touring } = state;
  return (
    <div className={`ov ${night ? 'ov-night' : 'ov-day'}`}>
      <section className="ov-card" aria-label="Fiche du monument">
        <div className="ov-kicker">Berlin · Allemagne</div>
        <h1 className="ov-title">Porte de Brandebourg</h1>
        <p className="ov-sub">Carl Gotthard Langhans · 1788–1791 · quadrige de Schadow (1793)</p>
        <ul className="ov-facts">
          {FACTS.map((f) => (
            <li key={f.label}>
              <strong>{f.value}</strong>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
        <p className="ov-note">Reproduction stylisée, modélisée en code avec l'aide de l'IA.</p>
      </section>

      <nav className="ov-bar" aria-label="Commandes">
        {VIEWPOINTS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            className={`ov-btn ${view === v.id ? 'is-active' : ''}`}
            onClick={() => onView(v.id)}
            title={`${v.label} (touche ${i + 1})`}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {v.icon}
            </span>
            <span className="ov-btn-label">{v.label}</span>
          </button>
        ))}
        <span className="ov-sep" aria-hidden="true" />
        <button type="button" className="ov-btn" onClick={onNight} title="Jour / nuit (touche N)">
          <span className="material-symbols-outlined" aria-hidden="true">
            {night ? 'light_mode' : 'dark_mode'}
          </span>
          <span className="ov-btn-label">{night ? 'Jour' : 'Nuit'}</span>
        </button>
        <button type="button" className={`ov-btn ${touring ? 'is-active' : ''}`} onClick={onTour} title="Visite guidée (touche V)">
          <span className="material-symbols-outlined" aria-hidden="true">
            {touring ? 'pause' : 'play_arrow'}
          </span>
          <span className="ov-btn-label">{touring ? 'Pause' : 'Visite'}</span>
        </button>
      </nav>

      <p className="ov-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer · Touches 1 à 4</p>
    </div>
  );
}
