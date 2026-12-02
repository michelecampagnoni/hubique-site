// Navigazione tra le slide, indicatore di avanzamento, collegamento con la scena 3D.
const slides = [...document.querySelectorAll('.slide')];
const punti = document.getElementById('punti');
const nSlide = document.getElementById('nSlide');
const nomeSlide = document.getElementById('nomeSlide');
const barra = document.getElementById('avanzamento');
const canvas = document.getElementById('scena');


slides.forEach((s, i) => {
  const b = document.createElement('button');
  b.title = `${String(i + 1).padStart(2, '0')} · ${s.dataset.nome}`;
  b.setAttribute('aria-label', b.title);
  b.addEventListener('click', () => vai(i));
  punti.appendChild(b);
});

let attuale = 0;
function indiceCorrente() {
  const y = window.scrollY + innerHeight * 0.4;
  let k = 0;
  slides.forEach((s, i) => { if (s.offsetTop <= y) k = i; });
  return k;
}
function vai(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  window.scrollTo({ top: slides[i].offsetTop, behavior: 'smooth' });
}
// avanti: se la slide è più alta dello schermo, prima scorre al suo interno
function avanti() {
  const s = slides[attuale];
  const fine = s.offsetTop + s.offsetHeight;
  if (fine > window.scrollY + innerHeight + 8) window.scrollBy({ top: innerHeight * 0.85, behavior: 'smooth' });
  else vai(attuale + 1);
}
function indietro() {
  const s = slides[attuale];
  if (window.scrollY > s.offsetTop + 8) window.scrollTo({ top: s.offsetTop, behavior: 'smooth' });
  else vai(attuale - 1);
}
document.getElementById('avanti').addEventListener('click', avanti);
document.getElementById('indietro').addEventListener('click', indietro);
window.addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input, textarea')) return;
  if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); avanti(); }
  else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); indietro(); }
  else if (e.key === 'Home') { e.preventDefault(); vai(0); }
  else if (e.key === 'End') { e.preventDefault(); vai(slides.length - 1); }
});

let scena = null;
function aggiornaStato() {
  attuale = indiceCorrente();
  nSlide.textContent = String(attuale + 1).padStart(2, '0');
  nomeSlide.textContent = '· ' + slides[attuale].dataset.nome;
  [...punti.children].forEach((b, i) => b.classList.toggle('attivo', i === attuale));
  const max = document.documentElement.scrollHeight - innerHeight;
  barra.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  const s = window.scrollY / innerHeight;
  canvas.style.opacity = (1 - Math.min(1, s) * 0.8).toFixed(3);
  if (scena) scena.setScroll(s);
}
window.addEventListener('scroll', aggiornaStato, { passive: true });
window.addEventListener('resize', aggiornaStato);
aggiornaStato();

// la scena 3D si carica a parte: se il CDN non risponde, le slide funzionano lo stesso
import('./scena.js')
  .then((m) => { scena = m.avviaScena(canvas, document.getElementById('etichette')); aggiornaStato(); })
  .catch((err) => { console.warn('Scena 3D non disponibile:', err); canvas.style.display = 'none'; });
