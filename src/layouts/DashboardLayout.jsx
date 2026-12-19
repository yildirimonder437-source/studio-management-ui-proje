// Ortak menü, üst çubuk ve alt bilgiyi korur; children içine o anki sayfa gelir.
import { useEffect, useRef, useState } from 'react';
import Sidebar, { navigation } from '../components/Sidebar.jsx';
import Toolbar from '../components/Toolbar.jsx';
import AppFooter from '../components/AppFooter.jsx';

export default function DashboardLayout({ page, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const contentRef = useRef(null);
  const pageLabel = navigation.find(([id]) => id === page)?.[1] || 'Sayfa bulunamadı';

  function closeMenu(restoreFocus = false) {
    setMenuOpen(false);
    if (restoreFocus) document.getElementById('menu-toggle')?.focus();
  }

  useEffect(() => {
    if (!menuOpen) return;
    document.querySelector('#main-navigation [aria-current="page"]')?.focus();
    function handleKey(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        document.getElementById('menu-toggle')?.focus();
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      contentRef.current?.focus();
    }}>İçeriğe geç</a>
    <Sidebar page={page} open={menuOpen} onNavigate={() => {
      if (menuOpen) {
        closeMenu();
        contentRef.current?.focus();
      }
    }} />
    {menuOpen && <button type="button" tabIndex={-1} className="menu-backdrop" aria-label="Menüyü kapat" onClick={() => closeMenu(true)} />}
    <div className="workspace">
      <Toolbar pageLabel={pageLabel} menuOpen={menuOpen} toggleMenu={() => menuOpen ? closeMenu(true) : setMenuOpen(true)} />
      <main ref={contentRef} id="main-content" tabIndex={-1}>{children}</main>
      <AppFooter />
    </div>
  </div>;
}
