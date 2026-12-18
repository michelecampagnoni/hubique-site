// Regia della presentazione: slide, navigazione, schermi flottanti, ingrandimento.
// Prezzi, sconto, acconto e link dell'offerta: js/offerta.js. Colori: variabili in testa a css/stile.css.
import { mostra, centra3d } from './scene3d.js?v=20261218b';
import { OFFERTA } from './offerta.js?v=20261218b';

// cliente: per usare il logo vero metti il file in media/ e scrivi qui il percorso (es. 'media/logo-hardjoy.png')
const CLIENTE = { nome: 'Hard Joy Fitness', luogo: 'MILANO', logo: 'media/logo-hardjoy-largo.png' };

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
      ${marchio.replace('class="marchio', 'class="r marchio')}
      <div class="kick r" style="--i:1">PROPOSTA PER ${CLIENTE.nome.toUpperCase()} · ${CLIENTE.luogo}</div>
      <h1 class="r" style="--i:2">Il vostro <em>team digitale</em></h1>
      <p class="lead r" style="--i:3">Consulenza, affiancamento e assistenza, ogni settimana. Si parte da un agente AI per i contatti delle campagne Meta e da strumenti su misura, che crescono con la palestra.</p>
      <div class="av r" style="--i:4">ALL'ATTENZIONE DI CIRO SANTUCCI</div>
    </div>
    <div class="hint">MUOVI IL MOUSE SULLA SALA · PASSA SU TELEFONO E INSERZIONI · FRECCE PER AVANZARE</div>` },

  { id: 'obiettivi', nome: 'Obiettivi', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">GLI OBIETTIVI</div>
      <h2 class="r" style="--i:1">Tre obiettivi,<br><em>un solo team</em></h2>
      <p class="lead r" style="--i:2">Su questi punti è costruita la proposta.</p>
    </div>
    <div class="probs tre">
      ${[['Non perdere nessun contatto delle campagne Meta', 'FACEBOOK · INSTAGRAM · WHATSAPP · PROVA GRATUITA'],
         ['Strumenti digitali che crescono con la palestra', 'SITO · AREA ABBONATI · PAGAMENTI · APP'],
         ['Un team che esegue quello che decidete voi', 'PRIORITÀ VOSTRE · LAVORO NOSTRO']]
        .map((p, i) => `<div class="prob r" style="--i:${i + 3}"><div class="num">${i + 1}</div><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}
    </div>` },

  { id: 'team', nome: 'Team digitale', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">IL VOSTRO TEAM DIGITALE</div>
      <h2 class="r" style="--i:1">Un team a vostra disposizione, <em>per 12 mesi</em></h2>
      <div class="ore r" style="--i:2"><b>96</b><span>ORE A DISPOSIZIONE<br>IN 6 MESI</span></div>
      <p class="lead r" style="--i:3">Le usate per quello che serve alla palestra in quel momento: decidete voi come.</p>
    </div>
    <div class="tiles">
      ${[['MODIFICHE', 'Cambiare quello che c\'è', 'Testi, schermate, regole dell\'agente, flussi.'],
         ['IDEE NUOVE', 'Provarle in fretta', 'Un\'idea emersa in call diventa una proposta concreta.'],
         ['NUOVE FUNZIONI', 'Aggiungere strumenti', 'Quando la palestra ne ha bisogno, non prima.'],
         ['CONTENUTI', 'Sito e app aggiornati', 'Corsi, orari, promozioni, novità.'],
         ['STRUMENTI AI', 'Le novità utili', 'Valutate e messe in funzione quando servono davvero.'],
         ['FORMAZIONE', 'Per voi e lo staff', 'Come si usano e come si cambiano gli strumenti.']]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n mod">${t[0]}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join('')}
      <div class="guasti r" style="--i:9"><b>Assistenza sui guasti sempre compresa</b>, senza consumare ore.</div>
    </div>` },

  { id: 'metodo', nome: 'Come lavoriamo', scena: 'ciclo', off: 2.45, sc: .66, kn: .6, html: `
    <div class="in">
      <div class="kick r" style="--i:0">COME LAVORIAMO INSIEME</div>
      <h2 class="r" style="--i:1">Decidete voi, <em>ogni settimana</em></h2>
      <ol class="pts num">
        <li ${r(2)}><b>Call settimanale di 45 minuti</b>: decidete voi le priorità, noi prendiamo appunti.</li>
        <li ${r(3)}><b>Entro la giornata, la mail di riepilogo</b> con cosa faremo, tempi e ore: niente si perde, tutto è scritto.</li>
        <li ${r(4)}><b>Realizziamo.</b></li>
        <li ${r(5)}><b>Vi mostriamo il risultato</b> e come si modifica.</li>
        <li ${r(6)}><b>Approvate o correggete</b>, e si passa al passo dopo.</li>
      </ol>
    </div>
    <div class="cap3 r" style="--i:7">PASSA SUL CICLO · OGNI SETTIMANA SI RIPARTE DALLA CALL</div>` },

  { id: 'chiaro', nome: 'Tutto visibile', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">COME LAVORIAMO INSIEME</div>
      <h2 class="r" style="--i:1">Tutto scritto, <em>tutto visibile</em></h2>
      <p class="lead r" style="--i:2">Poche regole chiare, perché il vostro tempo e il vostro budget vadano dove servono.</p>
    </div>
    <div class="tiles cinque">
      ${[['UN SOLO ELENCO', 'Le richieste in un posto', 'Ogni idea entra nello stesso elenco: niente si perde e sapete sempre a che punto è.'],
         ['DASHBOARD DELLE ORE', 'Ore usate e rimaste', 'Sempre visibili: trasparenza completa e un costo prevedibile.'],
         ['STIMA PRIMA', 'Per i lavori grandi', 'Oltre mezza giornata ricevete prima la stima, e decidete voi se e quando.'],
         ['RISPOSTA RAPIDA', 'Entro un giorno lavorativo', 'Per ogni richiesta, anche fuori dalla call.'],
         ['ORE IN PIÙ', 'Solo quando servono', `Pacchetti da ${O.dopo.pacchettoOre} ore, se il lavoro cresce.`]]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n mod">${t[0]}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join('')}
    </div>` },

  { id: 'agente', nome: 'Agente AI', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">SUBITO · AGENTE AI SU WHATSAPP</div>
      <h2 class="r" style="--i:1">Ogni contatto delle inserzioni, <em>seguito fino alla prova</em></h2>
      <ol class="pts num">
        <li ${r(2)}>Il contatto compila il <b>modulo dell'inserzione</b> su Facebook o Instagram.</li>
        <li ${r(3)}>L'agente gli manda subito il <b>primo messaggio su WhatsApp</b> e risponde con le informazioni indicate dalla palestra.</li>
        <li ${r(4)}><b>Fissa la prova gratuita</b> negli orari disponibili.</li>
        <li ${r(5)}><b>Avvisa lo staff</b> con nome, numero e orario.</li>
        <li ${r(6)}>La <b>dashboard</b> mostra contatti, risposte, prove e iscritti per campagna.</li>
      </ol>
      <div class="note r" style="--i:7">ESEMPIO DIMOSTRATIVO · DATI FITTIZI</div>
    </div>
    ${screens([
      { src: 'esempio_chat.png', lab: 'CHAT WHATSAPP · ESEMPIO DIMOSTRATIVO', spots: [{ x: 30, y: 30, t: 'Il primo messaggio parte appena arriva il modulo dell\'inserzione.' }, { x: 74, y: 40, t: 'L\'avviso allo staff: nome, numero, campagna e orario della prova.' }] },
      { src: 'esempio_dashboard.png', lab: 'DASHBOARD CONTATTI · ESEMPIO DIMOSTRATIVO' }])}` },

  { id: 'sviluppo', nome: 'Sviluppo su misura', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">SVILUPPO SU MISURA</div>
      <h2 class="r" style="--i:1">Il punto di partenza, <em>non il punto d'arrivo</em></h2>
      <p class="lead r" style="--i:2">Quattro pacchetti di funzionalità compresi. Ognuno ve lo consegniamo mostrandovi come cambiarlo nel tempo.</p>
      <div class="note r" style="--i:3">COLLEGATI AL GESTIONALE CHE USATE GIÀ PER TORNELLI E ABBONAMENTI, SENZA DOPPIONI</div>
    </div>
    <div class="tiles quattro">
      ${[['01', 'Sito vetrina', 'Corsi, orari, sala, staff e contatti, con la richiesta di prova collegata all\'agente.'],
         ['02', 'Area abbonati e prenotazioni', 'Profilo dell\'abbonato, tessera digitale, prenotazione dei corsi con posti e lista d\'attesa.'],
         ['03', 'Abbonamenti e pagamenti online', 'Acquisto e rinnovo di abbonamenti e pacchetti, con pagamento online.'],
         ['04', 'App con il marchio della palestra', 'iOS e Android, con le notifiche per corsi, scadenze e avvisi.']]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n">${t[0]}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join('')}
    </div>` },

  { id: 'offerta', nome: 'Offerta economica', scena: 'ambient', html: `
    <div class="off">
      <div><div class="kick r" style="--i:0">OFFERTA ECONOMICA · ${O.titolo.toUpperCase()}</div></div>
      <div class="r" style="--i:1">${banner}</div>
      <div class="ofg tre">
        <div class="ofc ag r" style="--i:2"><h3>SEMPRE COMPRESO</h3>
          <div class="nm">${AG.nome}</div>
          <div class="pr">${eur(AG.prezzo)} <small>+ IVA</small></div>
          <div class="riga">Acconto<b>${eur(AG.acconto)} + IVA</b><span>${AG.quandoAcconto}</span></div>
          <div class="riga">Saldo<b>${eur(AG.saldo)} + IVA</b><span>${AG.quandoSaldo}</span></div>
          <div class="totf">Parte subito<span>Contatti delle campagne Meta seguiti su WhatsApp fino alla prova, con la dashboard.</span></div>
        </div>
        ${O.formule.map((f, i) => `<div class="ofc ${f.consigliata ? 'tot' : 'ess'} r" style="--i:${3 + i}"><h3>${f.nome}${f.consigliata && O.formule.length > 1 ? ' · CONSIGLIATA' : ''}</h3>
          <div class="pr">${f.prezzoPieno ? `<s>${eur(f.prezzoPieno)}</s> ` : ''}${eur(f.prezzo)} <small>+ IVA${f.prezzoPieno ? ` · sconto ${O.sconto.percentuale}%` : ' · prezzo pieno'}</small></div>
          <ul>${f.voci.map(v => `<li>${v}</li>`).join('')}</ul>
          <div class="totf">Totale offerta con l'agente<b>${f.prezzoPieno ? `<s>${eur(totPieno(f))}</s> ` : ''}${eur(tot(f))} + IVA</b>${f.prezzoPieno ? `<span>sconto ${O.sconto.percentuale}% su tutta l'offerta firmando entro ${O.sconto.entro}</span>` : '<span>prezzo pieno</span>'}</div>
        </div>`).join('')}
      </div>
      <div class="cond r" style="--i:5">
        <p><b>Dal secondo anno</b>: servizio di manutenzione e hosting applicativo ${eur(O.dopo.servizio)} + IVA/anno · ore in più ${eur(O.dopo.oreExtra)} + IVA ogni ${O.dopo.pacchettoOre} ore.<br><span class="terzi">${O.terzi}</span></p>
        ${acc()}
      </div>
    </div>` },

  { id: 'chiusura', nome: 'Prossimo passo', scena: 'finale', off: 2.6, sc: .7, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PROSSIMO PASSO</div>
      <h2 class="r" style="--i:1">Partiamo<br><em>dalla prima call</em></h2>
      <ol class="passi">
        <li class="step r" style="--i:2"><i>01</i><span><b>Componete e accettate l'offerta</b> dal link, con ${eur(AG.acconto)} + IVA di acconto.</span></li>
        <li class="step r" style="--i:3"><i>02</i><span><b>Prima call</b>: mettiamo in funzione l'agente con orari, corsi e prezzi della palestra.</span></li>
        <li class="step r" style="--i:4"><i>03</i><span><b>Ogni settimana</b>: le vostre priorità, il nostro lavoro, la vostra approvazione.</span></li>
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
