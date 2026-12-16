// Regia della presentazione: slide, navigazione, schermi flottanti, ingrandimento.
// Prezzi, sconto, acconto e link dell'offerta: js/offerta.js. Colori: variabili in testa a css/stile.css.
import { mostra, centra3d } from './scene3d.js';
import { OFFERTA } from './offerta.js';

// cliente: per usare il logo vero metti il file in media/ e scrivi qui il percorso (es. 'media/logo-hardjoy.png')
const CLIENTE = { nome: 'Hard Joy Fitness', luogo: 'MILANO', logo: 'media/logo-hardjoy.png' };

const SC = 'media/schermate/';
const r = (i) => `class="r" style="--i:${i}"`;
const eur = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' €';

// schermi flottanti: a = davanti, b e c dietro; clic = ingrandisci
function screens(list) {
  return `<div class="stage s${list.length}"><div class="tilt">${list.map((s, i) => `
    <div class="scr ${'abc'[i]}${i ? ' back' : ''}" data-src="${SC + s.src}" data-cap="${s.lab}">
      <span class="lab">${s.lab}</span>
      <div class="fr"><img src="${SC + s.src}" alt="${s.lab}" loading="eager" decoding="async"><div class="gl"></div>
      ${(s.spots || []).map((p, k) => `<span class="spot" data-n="${k + 1}" data-t="${p.t}" style="left:${p.x}%;top:${p.y}%"></span>`).join('')}</div>
    </div>`).join('')}</div><div class="zoomhint">CLIC SU UNO SCHERMO PER INGRANDIRLO</div></div>`;
}

// conti dell'offerta, tutti dall'oggetto OFFERTA
const O = OFFERTA, AG = O.agente;
const tot = f => AG.prezzo + f.prezzo;
const totPieno = f => AG.prezzo + (f.prezzoPieno || f.prezzo);
const banner = `<div class="banner"><b class="pct">−${O.sconto.percentuale}%</b><span>${O.sconto.banner}</span></div>`;
const marchio = CLIENTE.logo ? `<img class="marchio-img" src="${CLIENTE.logo}" alt="${CLIENTE.nome}">`
  : `<div class="marchio" title="Segnaposto: logo del cliente da inserire (CLIENTE.logo in js/app.js)"><b>HARD JOY</b><span>FITNESS</span></div>`;
const acc = (txt = 'COMPONI E ACCETTA L\'OFFERTA →') => `<a class="acc pe" href="${O.link}" target="_blank" rel="noopener">${txt}</a>`;

const SLIDES = [
  { id: 'apertura', nome: 'Apertura', scena: 'palestra', off: 2.2, sc: .78, html: `
    <div class="in">
      ${marchio.replace('class="marchio', 'class="r marchio').replace('class="marchio-img', 'class="r marchio-img')}
      <div class="kick r" style="--i:1">PROPOSTA PER ${CLIENTE.nome.toUpperCase()} · ${CLIENTE.luogo}</div>
      <h1 class="r" style="--i:2">Contatti, abbonati <em>e app 2027</em></h1>
      <p class="lead r" style="--i:3">Un agente AI su WhatsApp per i contatti delle campagne Meta, poi sito, app, abbonamenti e prenotazioni online per gli abbonati.</p>
      <div class="av r" style="--i:4">ALL'ATTENZIONE DI CIRO SANTUCCI</div>
    </div>
    <div class="hint">MUOVI IL MOUSE SULLA SALA · PASSA SU TELEFONO E INSERZIONI · FRECCE PER AVANZARE</div>` },

  { id: 'obiettivi', nome: 'Obiettivi', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">GLI OBIETTIVI</div>
      <h2 class="r" style="--i:1">Tre obiettivi,<br><em>un solo percorso</em></h2>
      <p class="lead r" style="--i:2">Su questi punti è costruita la proposta.</p>
    </div>
    <div class="probs tre">
      ${[['Portare i contatti delle campagne Meta a una prova in palestra, senza perderne nessuno', 'FACEBOOK · INSTAGRAM · WHATSAPP · PROVA GRATUITA'],
         ['Dare agli abbonati sito, app, prenotazioni e pagamenti online', 'SITO · AREA PRIVATA · APP · ABBONAMENTI'],
         ['Vedere i numeri', 'CONTATTI PER CAMPAGNA · PROVE · ISCRITTI · RINNOVI']]
        .map((p, i) => `<div class="prob r" style="--i:${i + 3}"><div class="num">${i + 1}</div><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}
    </div>` },

  { id: 'fase1', nome: 'Fase 1 · agente', scena: 'flusso', off: 2.9, sc: .74, kn: .62, html: `
    <div class="in">
      <div class="kick r" style="--i:0">COME LAVORA · FASE 1</div>
      <h2 class="r" style="--i:1">L'agente AI <em>su WhatsApp</em></h2>
      <ol class="pts num">
        <li ${r(2)}>Il contatto compila il <b>modulo dell'inserzione</b> su Facebook o Instagram.</li>
        <li ${r(3)}>L'agente lo <b>contatta subito su WhatsApp</b>.</li>
        <li ${r(4)}><b>Risponde alle domande</b> su orari, corsi e prezzi, con le informazioni indicate dalla palestra.</li>
        <li ${r(5)}><b>Propone e fissa la prova gratuita</b> negli orari disponibili.</li>
        <li ${r(6)}><b>Avvisa lo staff</b> con nome, numero e orario della prova.</li>
      </ol>
      <div class="note r" style="--i:7">LE RISPOSTE SI BASANO SULLE INFORMAZIONI CHE DECIDE LA PALESTRA</div>
    </div>
    <div class="cap3 r" style="--i:8">PASSA SULLE TAPPE · CLIC PER RIVEDERE IL PERCORSO</div>` },

  { id: 'chat', nome: 'Chat e dashboard', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">FASE 1 · CHAT E DASHBOARD</div>
      <h2 class="r" style="--i:1">Dalla chat <em>ai numeri della campagna</em></h2>
      <ul class="pts">
        <li ${r(2)}>La conversazione su WhatsApp, <b>a nome della palestra</b>, fino alla prova fissata.</li>
        <li ${r(3)}>Lo staff riceve <b>l'avviso</b> con i dati del contatto e l'orario.</li>
        <li ${r(4)}>La dashboard mostra, campagna per campagna, <b>contatti, risposte, prove fissate e iscritti</b>.</li>
      </ul>
      <div class="note r" style="--i:5">ESEMPIO DIMOSTRATIVO · DATI FITTIZI</div>
    </div>
    ${screens([
      { src: 'esempio_chat.png', lab: 'CHAT WHATSAPP · ESEMPIO DIMOSTRATIVO', spots: [{ x: 30, y: 30, t: 'Il primo messaggio parte appena arriva il modulo dell\'inserzione.' }, { x: 74, y: 40, t: 'L\'avviso allo staff: nome, numero, campagna e orario della prova.' }] },
      { src: 'esempio_dashboard.png', lab: 'DASHBOARD CONTATTI · ESEMPIO DIMOSTRATIVO' }])}` },

  { id: 'fase2', nome: 'Fase 2 · sito e app', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">COME LAVORA · FASE 2</div>
      <h2 class="r" style="--i:1">Sito, area abbonati <em>e app</em></h2>
      <p class="lead r" style="--i:2">Gli abbonati trovano tutto in un posto solo: tessera, abbonamento, corsi, pagamenti. La palestra vede tutto da un pannello.</p>
    </div>
    <div class="tiles sette">
      ${[['SITO', 'Sito vetrina', 'Corsi, orari, sala, staff e contatti, con la richiesta di prova collegata all\'agente.'],
         ['AREA PRIVATA', 'Tessera digitale QR', 'Ogni abbonato ha il suo profilo e la tessera da mostrare all\'ingresso.'],
         ['PAGAMENTI', 'Abbonamenti online', 'Acquisto e rinnovo di abbonamenti e pacchetti, con pagamento online.'],
         ['CORSI', 'Prenotazioni', 'Posti disponibili per ogni lezione e lista d\'attesa quando il corso è pieno.'],
         ['APP', 'iOS e Android', 'Le stesse funzioni nell\'app, con le notifiche per corsi, scadenze e avvisi.'],
         ['PANNELLO', 'Per la palestra', 'Abbonati, rinnovi, presenze ai corsi e statistiche.']]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n mod">${t[0]}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join('')}
    </div>` },

  { id: 'app', nome: 'App abbonati', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">FASE 2 · APP E PANNELLO</div>
      <h2 class="r" style="--i:1">L'abbonato prenota, <em>la palestra vede</em></h2>
      <ul class="pts">
        <li ${r(2)}><b>Tessera digitale</b> con QR, abbonamento attivo e scadenza.</li>
        <li ${r(3)}><b>Prenotazione del corso</b> con i posti rimasti; se è pieno, lista d'attesa.</li>
        <li ${r(4)}><b>Rinnovo e pacchetti</b> pagati dall'app.</li>
        <li ${r(5)}>Nel <b>pannello</b>: abbonati attivi, rinnovi in scadenza, riempimento dei corsi.</li>
      </ul>
      <div class="note r" style="--i:6">ESEMPIO DIMOSTRATIVO · DATI FITTIZI</div>
    </div>
    ${screens([
      { src: 'esempio_app.png', lab: 'APP ABBONATO · ESEMPIO DIMOSTRATIVO', spots: [{ x: 50, y: 62, t: 'Posti rimasti in tempo reale; a corso pieno si entra in lista d\'attesa.' }] },
      { src: 'esempio_pannello.png', lab: 'PANNELLO DELLA PALESTRA · ESEMPIO DIMOSTRATIVO' }])}` },

  { id: 'vantaggi', nome: 'Vantaggi', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">VANTAGGI</div>
      <h2 class="r" style="--i:1">Cosa cambia <em>in concreto</em></h2>
      <p class="lead r" style="--i:2">Niente percentuali promesse: i numeri li leggiamo insieme sulle vostre campagne, nei primi mesi.</p>
    </div>
    <div class="tiles">
      ${[['Ogni contatto riceve una risposta subito', 'Anche la sera e nel fine settimana, appena arriva il modulo.', [1, 0, 0]],
         ['Le risposte le decidete voi', 'Orari, corsi e prezzi sono quelli che indica la palestra.', [1, 1, 0]],
         ['Lo staff riceve le prove già fissate', 'Nome, numero e orario: c\'è solo da accogliere la persona.', [1, 1, 1]],
         ['Si vede quale campagna porta iscritti', 'Non solo quanti contatti: quante prove e quante iscrizioni.', [1, 1, 1, 2]],
         ['Gli abbonati fanno da sé', 'Prenotano, pagano e rinnovano dal telefono, quando vogliono.', [1, 1, 2]],
         ['Un solo sistema', 'Sito, app, abbonamenti e numeri sugli stessi dati, della palestra.', [1, 2]]]
        .map((t, i) => `<div class="tile r" style="--i:${i + 2}"><div class="n dia">◆</div><h3>${t[0]}</h3><p>${t[1]}</p><div class="bar">${t[2].map(b => `<i class="${b === 1 ? 'k' : b === 2 ? 'x' : ''}"></i>`).join('')}</div></div>`).join('')}
    </div>` },

  { id: 'offerta', nome: 'Offerta economica', scena: 'ambient', html: `
    <div class="off">
      <div><div class="kick r" style="--i:0">OFFERTA ECONOMICA · ${O.titolo.toUpperCase()}</div></div>
      <div class="r" style="--i:1">${banner}</div>
      <div class="ofg tre">
        <div class="ofc ag r" style="--i:2"><h3>SEMPRE INCLUSO</h3>
          <div class="nm">${AG.nome}</div>
          <div class="pr">${eur(AG.prezzo)} <small>+ IVA</small></div>
          <div class="riga">Acconto<b>${eur(AG.acconto)} + IVA</b><span>entro ${AG.scadenzaAcconto}</span></div>
          <div class="riga">Saldo<b>${eur(AG.saldo)} + IVA</b><span>${AG.quandoSaldo}</span></div>
          <div class="totf">Parte subito, prima di sito e app<span>Contatti delle campagne Meta gestiti su WhatsApp, prove fissate, dashboard con i numeri.</span></div>
        </div>
        ${O.formule.map((f, i) => `<div class="ofc ${f.id === 'completo' ? 'tot' : 'ess'} r" style="--i:${3 + i}"><h3>SITO E APP · ${f.nome}</h3>
          <div class="pr">${f.prezzoPieno ? `<s>${eur(f.prezzoPieno)}</s> ` : ''}${eur(f.prezzo)} <small>+ IVA · ${f.nota}</small></div>
          <ul>${f.voci.map(v => `<li>${v}</li>`).join('')}</ul>
          <div class="totf">Totale offerta con l'agente<b>${f.prezzoPieno ? `<s>${eur(totPieno(f))}</s> ` : ''}${eur(tot(f))} + IVA</b>${f.prezzoPieno ? `<span>sconto ${O.sconto.percentuale}% su tutta l'offerta, con l'acconto entro ${AG.scadenzaAcconto}</span>` : '<span>prezzo pieno, senza sconto</span>'}</div>
        </div>`).join('')}
      </div>
      <div class="cond r" style="--i:5">
        <p>Scelta unica tra le due formule · <b>${O.canone.dal}: canone ${eur(O.canone.prezzo)} + IVA/anno</b> (${O.canone.cosa})</p>
        ${acc()}
      </div>
    </div>` },

  { id: 'chiusura', nome: 'Prossimo passo', scena: 'finale', off: 2.6, sc: .7, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PROSSIMO PASSO</div>
      <h2 class="r" style="--i:1">Partiamo<br><em>dalla prossima campagna</em></h2>
      <ol class="passi">
        <li class="step r" style="--i:2"><i>01</i><span><b>Componete e accettate l'offerta</b> dal link.</span></li>
        <li class="step r" style="--i:3"><i>02</i><span><b>Acconto di ${eur(AG.acconto)} + IVA entro ${AG.scadenzaAcconto}</b>: configuriamo l'agente con orari, corsi e prezzi della palestra.</span></li>
        <li class="step r" style="--i:4"><i>03</i><span><b>Fase 2</b>: sito, area abbonati, pagamenti, prenotazioni e app.</span></li>
      </ol>
      <div class="r" style="--i:5">${banner}</div>
      <div class="azioni r" style="--i:6">${acc()}</div>
      <div class="contact r" style="--i:7"><div class="mk">HQ</div><div><div class="who">Michele Campagnoni</div><div class="role">CEO · HUBIQUE</div><a class="pe" href="mailto:m.campagnoni@hubique.it">m.campagnoni@hubique.it</a><a class="pe" href="tel:+393282588293">+39 328 2588293</a></div></div>
    </div>` },
];


// ---------- costruzione ----------
const deck = document.getElementById('deck'), dots = document.getElementById('dots');
SLIDES.forEach((s, i) => {
  const el = document.createElement('section'); el.className = 'slide'; el.id = 's-' + s.id; el.innerHTML = s.html; deck.appendChild(el); s.el = el;
  if (s.scena !== 'ambient') { // schermi stretti: finestra libera nel testo dove si vede la scena 3D
    const v = document.createElement('div'); v.className = 'spazio3d'; const dove = ['palestra', 'finale'].includes(s.scena) ? null : el.querySelector('.in h2');
    if (dove) dove.after(v); else el.querySelector('.in').appendChild(v);
  }
  el.addEventListener('scroll', () => { if (s === SLIDES[cur]) scorri3d(); }, { passive: true });
  const b = document.createElement('button'); b.innerHTML = `<span>${String(i + 1).padStart(2, '0')} ${s.nome.toUpperCase()}</span>`; b.title = s.nome; b.onclick = () => vai(i); dots.appendChild(b);
});

// schermi: inclinazione col mouse, punti con spiegazione, clic = ingrandisci
const tip = document.getElementById('tip'), lb = document.getElementById('lb');
addEventListener('pointermove', e => {
  const s = SLIDES[cur]; if (!s) return;
  const t = s.el.querySelector('.tilt'); if (!t) return;
  const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
  t.style.setProperty('--ry', (-6 + x * 10).toFixed(2) + 'deg'); t.style.setProperty('--rx', (3 - y * 6).toFixed(2) + 'deg');
});
document.querySelectorAll('.spot').forEach(sp => {
  sp.onmouseenter = () => { tip.innerHTML = `<b>PUNTO ${sp.dataset.n}</b>${sp.dataset.t}`; tip.classList.add('on'); };
  sp.onmouseleave = () => tip.classList.remove('on');
});
document.querySelectorAll('.scr').forEach(sc => sc.onclick = () => {
  lb.querySelector('img').src = sc.dataset.src; lb.querySelector('figcaption').textContent = sc.dataset.cap.includes('ESEMPIO') ? sc.dataset.cap : sc.dataset.cap + ' · DATI DIMOSTRATIVI'; lb.classList.add('on'); tip.classList.remove('on');
});
lb.onclick = () => lb.classList.remove('on');

// fondo con l'immagine della slide (due livelli in dissolvenza)
const bgA = document.getElementById('bgA'), bgB = document.getElementById('bgB'); let bgFront = bgA, bgUrl = null;
function sfondo(url, o) {
  if (url === bgUrl) return; bgUrl = url;
  const next = bgFront === bgA ? bgB : bgA;
  if (url) { next.style.backgroundImage = `url("${url}")`; next.style.setProperty('--o', o); next.classList.add('on'); }
  bgFront.classList.remove('on'); bgFront = next; if (!url) next.classList.remove('on');
}

// numeri che contano
function conta(el) {
  el.querySelectorAll('.cnt').forEach(c => { const v = +c.dataset.v; const t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 1400); c.textContent = Math.round(v * (1 - Math.pow(1 - k, 3))).toLocaleString('it-IT') + ' €'; if (k < 1) requestAnimationFrame(step); };
    setTimeout(step, 700); });
}

// su schermi stretti la scena 3D sta nella sua finestra dentro al testo e scorre con la slide
const gl = document.getElementById('gl');
const stringe = () => innerWidth <= 900 || innerWidth / innerHeight <= 1;
let centroY = null;
function scorri3d() { gl.style.transform = centroY === null ? '' : `translateY(${centroY - innerHeight / 2 - SLIDES[cur].el.scrollTop}px)`; }
function stretto() {
  const v = SLIDES[cur].el.querySelector('.spazio3d'); let y = null;
  if (stringe() && v) { y = v.offsetHeight / 2; for (let e = v; e && e !== SLIDES[cur].el; e = e.offsetParent) y += e.offsetTop; }
  centroY = y; centra3d(y); scorri3d();
}
addEventListener('resize', () => cur >= 0 && stretto());

// ---------- navigazione ----------
let cur = -1; const count = document.getElementById('count'), bar = document.getElementById('bar');
function vai(n) {
  n = Math.max(0, Math.min(SLIDES.length - 1, n)); if (n === cur) return;
  const first = cur < 0;
  if (SLIDES[cur]) SLIDES[cur].el.classList.remove('on');
  cur = n; const s = SLIDES[n];
  s.el.querySelectorAll('.r').forEach(x => { x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; });
  s.el.classList.add('on'); s.el.scrollTop = 0;
  mostra(s.scena, { offsetX: s.off || 0, scale: s.sc || 1, kn: s.kn, snap: first });
  stretto();
  sfondo(s.bg || null, s.o || .4); conta(s.el);
  lb.classList.remove('on'); tip.classList.remove('on');
  count.textContent = String(n + 1).padStart(2, '0') + ' / ' + SLIDES.length;
  bar.style.width = ((n + 1) / SLIDES.length * 100) + '%';
  dots.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === n));
  history.replaceState(null, '', '#' + (n + 1));
}
addEventListener('keydown', e => {
  if (e.key === 'Escape') { lb.classList.remove('on'); return; }
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); vai(cur + 1); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); vai(cur - 1); }
  if (e.key === 'Home') vai(0); if (e.key === 'End') vai(SLIDES.length - 1);
  if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
});
let wheelLock = 0;
addEventListener('wheel', e => {
  if (lb.classList.contains('on')) return;
  const sl = SLIDES[cur].el; if (sl.scrollHeight > sl.clientHeight + 4) return; // su schermi stretti la slide scorre
  const now = Date.now(); if (now < wheelLock || Math.abs(e.deltaY) < 18) return; wheelLock = now + 900; vai(cur + (e.deltaY > 0 ? 1 : -1));
}, { passive: true });
let tx = null; addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) vai(cur + (dx < 0 ? 1 : -1)); tx = null; });
document.getElementById('prev').onclick = () => vai(cur - 1);
document.getElementById('next').onclick = () => vai(cur + 1);

document.fonts.load('700 40px "Chakra Petch"').catch(() => { }).then(() => vai(Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1)));
