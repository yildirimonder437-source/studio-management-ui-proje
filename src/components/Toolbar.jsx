// Üst çubuğu ve küçük ekranlarda menüyü açıp kapatan düğmeyi gösterir.
import Icon from './Icon.jsx';
import { dateLabel, studioDate } from '../api.js';

export default function Toolbar({ pageLabel, menuOpen, toggleMenu }) {
  return <header className="toolbar">
    <div className="toolbar-title">
      <button id="menu-toggle" type="button" className="icon-button menu-button" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={toggleMenu}>
        <Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      <span className="toolbar-root">Stüdyo</span>
      <span className="toolbar-divider" aria-hidden="true">/</span>
      <strong>{pageLabel}</strong>
    </div>
    <div className="toolbar-end">
      <span className="toolbar-date">{dateLabel(studioDate())}</span>
      <a className="toolbar-program" href="#sessions"><Icon name="calendar" size={17} /> <span>Ders programı</span></a>
    </div>
  </header>;
}
