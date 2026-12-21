// Kartlara fareyle gelindiğinde hafif 3D eğilme ve ışık efekti verir (yalnızca görünüm).
// Tek bir dinleyici tüm sayfayı izler; kart bileşenlerine kod eklemek gerekmez.
// Dokunmatik ekranlarda ve "daha az hareket" tercihinde çalışmaz.
const SELECTOR = '.stat-card, .finance-card, .catalog-card, .report-card';
const MAX_TILT = 5; // derece

export function enableCardTilt() {
  if (typeof window === 'undefined') return;
  if (!window.matchMedia('(hover: hover)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let active = null;

  function reset(card) {
    card.classList.remove('is-tilting');
    card.style.transform = '';
  }

  document.addEventListener('pointermove', (event) => {
    const card = event.target.closest?.(SELECTOR);
    if (active && active !== card) reset(active);
    active = card;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    card.style.setProperty('--mx', `${x * 100}%`);
    card.style.setProperty('--my', `${y * 100}%`);
    card.classList.add('is-tilting');
    card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * MAX_TILT}deg) rotateY(${(x - 0.5) * MAX_TILT}deg) translateY(-3px)`;
  }, { passive: true });

  document.addEventListener('pointerleave', () => { if (active) reset(active); active = null; });
}
