// Regia della presentazione «HubAgency, tutto in uno» per le agenzie immobiliari: slide, navigazione.
import { mostra } from './scene3d.js';

const M = 'media/';
const r = (i) => `class="r" style="--i:${i}"`;
const ETI = 'ESEMPIO DIMOSTRATIVO · DATI FITTIZI';
const DEMO = {
  sito: 'https://hubique.it/demo-agenzie-prlw36v1/sito/',
  dossier: 'https://hubique.it/demo-agenzie-prlw36v1/dossier/',
  casa3d: 'https://hubique.it/demo-agenzie-prlw36v1/dossier/casa3d.html',
  ristruttura: 'https://hubique.it/demo-agenzie-prlw36v1/dossier/dossier.html',
};
const host = u => u.replace(/^https:\/\//, '').replace(/[#?].*$/, '').replace(/\/[^/]*\.html$/, '').replace(/\/$/, '');
const apri = (url, lab, sec) => `<a class="apri pe${sec ? ' sec' : ''}" href="${url}" target="_blank" rel="noopener">${lab} <span aria-hidden="true">&#8599;</span></a>`;

// slide di una funzione: cosa fa, tre punti, schermata (con o senza demo)
function funz({ kick, titolo, em, cosa, vant, nota, url, lab = 'Apri la demo', url2, lab2, img, alt, eti = ETI, barra }) {
  const shot = `
      <span class="barra"><i></i><i></i><i></i><b class="lab">${url ? host(url) : barra}</b></span>
      <img src="${M}${img}" alt="${alt}">
      <span class="eti">${eti}</span>`;
  return `
    <div class="in demo-t">
      <div class="kick r" style="--i:0">${kick}</div>
      <h2 class="r" style="--i:1">${titolo} <em>${em}</em></h2>
      <p class="lead r" style="--i:2">${cosa}</p>
      <ul class="vant">
        ${vant.map((v, i) => `<li ${r(i + 3)}><i>${v[0]}</i><span>${v[1]}</span></li>`).join('')}
      </ul>
      ${url ? `<div class="azioni r" style="--i:6">${apri(url, lab)}${url2 ? apri(url2, lab2, true) : ''}</div>` : ''}
      <p class="nota r" style="--i:7">${nota}</p>
    </div>
    ${url
      ? `<a class="shot r pe" style="--i:3" href="${url}" target="_blank" rel="noopener" aria-label="${lab}: ${kick}">${shot}</a>`
      : `<div class="shot r" style="--i:3">${shot}</div>`}`;
}
const tiles = (cls, arr, da = 3) => `
    <div class="tiles ${cls}">
      ${arr.map((t, i) => `<div class="tile r" style="--i:${i + da}"><i>${t[2] || i + 1}</i><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}
    </div>`;
const elenco = (cls, arr, da = 2) => `
      <ol class="obi ${cls}">
        ${arr.map((p, i) => `<li ${r(i + da)}><i>${i + 1}</i><div><b>${p[0]}</b><span>${p[1]}</span></div></li>`).join('')}
      </ol>`;

const SLIDES = [
  { id: 'apertura', nome: 'Apertura', scena: 'tutto', off: 2.9, sc: .86, offY: -2.6, kStretto: .5, html: `
    <div class="in">
      <div class="kick r" style="--i:0">HubAgency by Hubique · Agenzie immobiliari</div>
      <h1 class="r" style="--i:1">Con HubAgency <em>fai tutto quanto</em></h1>
      <p class="lead r" style="--i:2">Un solo strumento con dentro tutte le funzioni dell'agenzia: gestionale, video, visite in 3D e VR, render, social, valutazioni, ricerca dei privati che vendono e agenti AI. Non serve più avere nient'altro.</p>
    </div>
    <div class="hint">Passa sui moduli intorno alla casa · Frecce per avanzare</div>` },

  { id: 'unico', nome: 'Un solo strumento', lunga: true, scena: 'tutto', off: 3.1, sc: .8, offY: -2.6, kStretto: .5, html: `
    <div class="in">
      <div class="kick r" style="--i:0">Un solo strumento</div>
      <h2 class="r" style="--i:1">Tutto in un posto, <em>al posto di tanti programmi</em></h2>
      ${elenco('', [
        ['Un accesso, un archivio', 'Immobili, clienti, foto, video e contenuti stanno nello stesso posto: ogni funzione usa i dati che hai già inserito.'],
        ['Niente da copiare da un programma all\'altro', 'La foto migliorata entra nel video, il video nel post, il contatto della sponsorizzata nel CRM.'],
        ['Dal computer e dal telefono', 'In ufficio, in visita o in macchina lavori sugli stessi immobili e sugli stessi clienti.']])}
    </div>` },

  { id: 'gestionale', nome: 'Gestionale', scena: 'ambient', html: `
    <div class="in stretta">
      <div class="kick r" style="--i:0">Funzione 1 · Gestionale</div>
      <h2 class="r" style="--i:1">Il gestionale <em>dell'agenzia</em></h2>
      <p class="lead r" style="--i:2">Immobili, clienti, richieste e agenda in un unico archivio, condiviso da tutta l'agenzia, da computer e da telefono.</p>
    </div>
    ${tiles('sei', [
      ['Immobili', 'Scheda completa con foto, planimetrie, documenti, stato dell\'incarico e pubblicazione sul sito.'],
      ['Clienti e CRM', 'Acquirenti e proprietari, trattative, storico dei contatti e delle attività di ognuno.'],
      ['Richieste e immobili compatibili', 'Per ogni richiesta gli immobili adatti; per ogni immobile i clienti interessati, con avviso.'],
      ['Agenda e visite', 'Appuntamenti, visite e promemoria; gli orari in cui ricevi li decidi tu.'],
      ['Attività e notifiche', 'Cosa fare oggi, cosa è arrivato, chi va richiamato: sul computer e sul telefono.'],
      ['Un archivio per tutta l\'agenzia', 'I colleghi lavorano sugli stessi immobili e sugli stessi contatti, senza doppioni.']])}` },

  { id: 'video', nome: 'Video', scena: 'ambient', html: funz({
    kick: 'Funzione 2 · Video dell\'immobile', titolo: 'Il video dell\'immobile,', em: 'in due minuti',
    cosa: 'Scegli le foto o i render dell\'immobile: HubAgency monta il video con movimenti di camera, transizioni, titolo, caratteristiche e contatti dell\'agenzia. Lo ritocchi nell\'editor e lo esporti.',
    vant: [['Formati', 'Orizzontale per portali e sito, verticale per reel e storie, quadrato per i post.'],
      ['Camera', 'Avvicinamenti e spostamenti lenti di stanza in stanza; con la casa 3D la camera entra negli ambienti.'],
      ['Utilizzo', 'Si scarica, si condivide e resta nella galleria dell\'immobile, pronto per il post.']],
    nota: 'Schermata dell\'editor video. Le immagini generate con l\'AI sono segnalate anche nel video.',
    img: 'video-editor.jpg', alt: 'Editor del video dell\'immobile: foto, sequenza e anteprima', eti: 'ESEMPIO DIMOSTRATIVO · IMMAGINI AI', barra: 'HubAgency · Video dell\'immobile' }) },

  { id: 'vr', nome: 'VR e AR', lunga: true, scena: 'casa', off: 3.6, sc: .58, offY: -2.2, kStretto: .5, html: `
    <div class="in demo-t">
      <div class="kick r" style="--i:0">Funzione 3 · VR, AR e configuratore</div>
      <h2 class="r" style="--i:1">La casa da visitare <em>e da configurare</em></h2>
      <p class="lead r" style="--i:2">Dalla planimetria nasce la casa in 3D. Il cliente la visita dal telefono o dal computer, ci entra con un visore, la vede in scala sul tavolo e la cambia mentre la guarda.</p>
      <ul class="vant">
        ${[['VR', 'Visita in prima persona, stanza per stanza, anche con un visore.'],
           ['AR', 'La casa in scala sul tavolo dell\'ufficio, inquadrata con il telefono.'],
           ['Configura', 'Finiture, pavimenti, colori e arredo cambiano sotto gli occhi del cliente.']]
          .map((v, i) => `<li ${r(i + 3)}><i>${v[0]}</i><span>${v[1]}</span></li>`).join('')}
      </ul>
      <div class="azioni r" style="--i:6">${apri(DEMO.casa3d, 'Guarda una casa 3D d\'esempio')}</div>
      <p class="nota r" style="--i:7">Il cliente vede come può diventare la casa prima di comprarla o di ristrutturarla. Passa sulle stanze della scena.</p>
    </div>` },

  { id: 'render', nome: 'Render e casa 3D', scena: 'ambient', html: funz({
    kick: 'Funzione 4 · Render, foto e casa 3D', titolo: 'Foto migliori,', em: 'case arredate e in 3D',
    cosa: 'Le foto dell\'immobile migliorano in nitidezza e luce, le stanze vuote si arredano in modo virtuale e dalla planimetria catastale nasce la casa 3D arredata, con le viste da usare come render.',
    vant: [['Foto', 'Più nitide e luminose, pronte per portali, sito e social.'],
      ['Arredo', 'Stanze vuote arredate nello stile scelto; ogni immagine è segnalata come generata con l\'AI.'],
      ['Casa 3D', 'Dalla catastale alla casa 3D arredata, con i mobili che si spostano, in pochi minuti.']],
    nota: 'Nella demo dati e foto sono d\'esempio. Dalla casa 3D nascono anche la brochure e il dossier dell\'immobile.',
    url: DEMO.dossier, img: 'demo-dossier.jpg', alt: 'Casa 3D generata dalla planimetria catastale' }) },

  { id: 'social', nome: 'Social', lunga: true, scena: 'social', off: 3.2, sc: .8, offY: -2.4, kStretto: .5, html: `
    <div class="in demo-t">
      <div class="kick r" style="--i:0">Funzione 5 · Social e sponsorizzate</div>
      <h2 class="r" style="--i:1">I social dell'agenzia, <em>dal post al piano editoriale</em></h2>
      <p class="lead r" style="--i:2">L'AI vede i tuoi immobili, ti propone i contenuti e li prepara per i tuoi canali. Tu approvi; HubAgency pubblica.</p>
      ${elenco('fitta', [
        ['Il singolo post', 'Testo e immagini presi dall\'annuncio, con pubblicazione automatica.'],
        ['Il piano editoriale', 'Il calendario del mese: nuovi immobili, venduti, consigli, la tua zona.'],
        ['Calendarizzazione', 'Ogni contenuto ha il suo giorno e la sua ora, ed esce da solo.'],
        ['Approvi e, se vuoi, sponsorizzi', 'Nulla esce senza il tuo sì; scegli tu quali post spingere.'],
        ['I contatti finiscono nel CRM', 'Chi risponde alla sponsorizzata entra in HubAgency con la fonte tracciata.']], 3)}
    </div>` },

  { id: 'valutazioni', nome: 'Valutazioni', scena: 'ambient', html: funz({
    kick: 'Funzione 6 · Valutazioni e ristrutturazione', titolo: 'Quanto vale,', em: 'quanto costa sistemarla',
    cosa: 'La valutazione parte dai valori di zona e dagli annunci simili sul mercato. La stima della ristrutturazione dà la spesa a forchetta, voce per voce, con il costo al metro quadro e le settimane di cantiere.',
    vant: [['Valore', 'Valori di zona e immobili simili, in un documento da portare al proprietario.'],
      ['Lavori', 'Rinfrescata, parziale o completa; finitura base, media o alta; ogni cifra con la sua fonte.'],
      ['Incarico', 'Numeri, non impressioni, con il proprietario e con chi chiede «quanto devo spenderci?».']],
    nota: 'Stima dei lavori indicativa con fonti dichiarate, non è un preventivo: serve sempre il sopralluogo di un\'impresa.',
    url: DEMO.ristruttura, lab: 'Apri l\'esempio', img: 'demo-ristr.jpg', alt: 'Pagina «Quanto costerebbe ristrutturarlo» del dossier' }) },

  { id: 'lead', nome: 'Trova lead', lunga: true, scena: 'zona', off: 3.05, sc: .76, offY: -2.4, kStretto: .5, html: `
    <div class="in">
      <div class="kick r" style="--i:0">Funzione 7 · Trova lead</div>
      <h2 class="r" style="--i:1">I privati che vendono, <em>ogni giorno</em></h2>
      <p class="lead r" style="--i:2">HubAgency legge ogni giorno gli annunci dei privati sui principali portali della tua zona e te li mette in ordine: i più recenti e i più interessanti in cima.</p>
      ${elenco('', [
        ['Ricerche salvate per zona', 'Comune, quartiere, tipologia e prezzo: il controllo riparte da solo e ti avvisa dei nuovi annunci.'],
        ['Solo privati, senza doppioni', 'Lo stesso immobile su più portali compare una volta; gli annunci ritirati escono dall\'elenco.'],
        ['Dall\'annuncio all\'incarico', 'Ogni opportunità si apre, si annota e si segue; l\'elenco si esporta anche in Excel.']], 3)}
    </div>
    <div class="hint">Passa sugli immobili accesi · Scena illustrativa, nessun dato reale</div>` },

  { id: 'agenti', nome: 'Agenti AI', scena: 'ambient', html: `
    <div class="in stretta">
      <div class="kick r" style="--i:0">Funzione 8 · Agenti AI</div>
      <h2 class="r" style="--i:1">Agenti AI <em>che lavorano per l'agenzia</em></h2>
      <p class="lead r" style="--i:2">Rispondono, richiamano e cercano: tre lavori che oggi portano via ore, fatti ogni giorno con le regole della tua agenzia.</p>
      <p class="nota r" style="--i:3">Quando serve una persona, la conversazione passa all'agente con il riassunto di quanto detto.</p>
    </div>
    ${tiles('tre', [
      ['Rispondono ai contatti', 'Su WhatsApp e per email, a qualsiasi ora: fanno le domande giuste, propongono solo immobili in zona e nel budget, fissano la visita negli orari liberi dell\'agenda.', 'Inbound'],
      ['Seguono cedenti e clienti', 'Richiamano chi non ha risposto, tengono aggiornato il proprietario, riprendono il cliente che aspettava l\'immobile giusto.', 'Follow-up'],
      ['Cercano nuove opportunità', 'Ogni giorno partono le sequenze di messaggi verso i nuovi contatti, a cominciare dai privati che vendono.', 'Outbound']])}` },

  { id: 'sito', nome: 'Sito e dossier', scena: 'ambient', html: funz({
    kick: 'Compresi · Sito e dossier', titolo: 'Il sito dell\'agenzia', em: 'e il dossier dell\'immobile',
    cosa: 'Il sito si fa in un\'ora: scegli uno dei 30 modelli e cambi testi, foto, colore e logo. Gli annunci entrano con un interruttore e le richieste arrivano nel CRM.',
    vant: [['Sito', 'Un indirizzo dell\'agenzia, senza webmaster e senza doppio lavoro sugli annunci.'],
      ['Brochure', 'PDF A4 con foto, planimetrie, casa 3D e logo dell\'agenzia.'],
      ['Dossier', 'La presentazione dell\'immobile che aiuta ad acquisire l\'incarico; si stampa o si invia come link.']],
    nota: 'Anteprima dimostrativa, senza pubblicazione reale. Da aprire da computer o tablet.',
    url: DEMO.sito, lab: 'Apri il sito d\'esempio', url2: DEMO.ristruttura, lab2: 'Apri il dossier', img: 'demo-sito.jpg', alt: 'Galleria dei modelli di sito' }) },

  { id: 'tutto', nome: 'In sintesi', scena: 'ambient', html: `
    <div class="in stretta">
      <div class="kick r" style="--i:0">In sintesi</div>
      <h2 class="r" style="--i:1">Hai tutto <em>lì dentro</em></h2>
      <p class="lead r" style="--i:2">Un solo strumento al posto di tanti: gli stessi dati, un solo accesso, dal computer e dal telefono.</p>
    </div>
    ${tiles('nove', [
      ['Gestionale', 'Immobili, CRM, richieste, agenda.'],
      ['Video', 'Dalle foto o dai render, in due minuti.'],
      ['VR, AR e configuratore', 'La casa da visitare e da cambiare.'],
      ['Render e casa 3D', 'Foto migliorate, arredo, catastale in 3D.'],
      ['Social', 'Post, piano editoriale, pubblicazione, sponsorizzate.'],
      ['Valutazioni', 'Valore dell\'immobile e costo dei lavori.'],
      ['Trova lead', 'I privati che vendono, ogni giorno.'],
      ['Agenti AI', 'Inbound, follow-up, outbound.'],
      ['Sito e dossier', 'Il sito dell\'agenzia, brochure e dossier.']])}` },

  { id: 'chiusura', nome: 'Prossimo passo', scena: 'tutto', off: 3.3, sc: .78, offY: -3.2, kStretto: .5, html: `
    <div class="in lungo">
      <div class="kick r" style="--i:0">Prossimo passo</div>
      <h2 class="r" style="--i:1">Vediamolo insieme, <em>nella tua agenzia</em></h2>
      <p class="lead r" style="--i:2">Un incontro in agenzia per vedere tutto dal vivo sui tuoi immobili, dal gestionale ai social, e decidere da cosa partire.</p>
      <div class="contact r" style="--i:3">
        <div class="who">Michele Campagnoni</div><div class="role">HubAgency by Hubique</div>
        <div class="cc"><a class="pe" href="tel:+393282588293">328 2588293</a><a class="pe" href="mailto:info@hubagency.it">info@hubagency.it</a></div>
        <div class="leg">Hubique S.r.l. · Via Ennio 6A, 20137 Milano · P.IVA 12588200969</div>
      </div>
    </div>` },
];

// ---------- costruzione ----------
const deck = document.getElementById('deck'), dots = document.getElementById('dots');
SLIDES.forEach((s, i) => {
  const el = document.createElement('section'); el.className = 'slide'; el.id = 's-' + s.id; el.innerHTML = s.html; deck.appendChild(el); s.el = el;
  const b = document.createElement('button'); b.innerHTML = `<span>${s.nome}</span>`; b.title = s.nome; b.setAttribute('aria-label', s.nome); b.onclick = () => vai(i); dots.appendChild(b);
});

// ---------- navigazione ----------
let cur = -1; const count = document.getElementById('count'), bar = document.getElementById('bar'), tip = document.getElementById('tip');
function vai(n) {
  n = Math.max(0, Math.min(SLIDES.length - 1, n)); if (n === cur) return;
  const first = cur < 0;
  if (SLIDES[cur]) SLIDES[cur].el.classList.remove('on');
  cur = n; const s = SLIDES[n];
  s.el.querySelectorAll('.r').forEach(x => { x.style.animation = 'none'; void x.offsetWidth; x.style.animation = ''; });
  s.el.classList.add('on'); s.el.scrollTop = 0;
  const stretto = innerWidth <= 900 || innerWidth / innerHeight <= 1; // su schermi stretti le slide lunghe tengono solo il pulviscolo
  mostra(stretto && s.lunga ? 'ambient' : s.scena, { offsetX: s.off || 0, scale: s.sc || 1, snap: first, offY: s.offY, kStretto: s.kStretto });
  tip.classList.remove('on');
  count.textContent = String(n + 1).padStart(2, '0') + ' / ' + String(SLIDES.length).padStart(2, '0');
  bar.style.width = ((n + 1) / SLIDES.length * 100) + '%';
  dots.querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === n));
  history.replaceState(null, '', '#' + (n + 1));
}
addEventListener('keydown', e => {
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); vai(cur + 1); }
  if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); vai(cur - 1); }
  if (e.key === 'Home') vai(0); if (e.key === 'End') vai(SLIDES.length - 1);
  if (e.key === 'f' || e.key === 'F') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
});
let wheelLock = 0;
addEventListener('wheel', e => {
  const sl = SLIDES[cur].el; if (sl.scrollHeight > sl.clientHeight + 4) return; // su schermi stretti la slide scorre
  const now = Date.now(); if (now < wheelLock || Math.abs(e.deltaY) < 18) return; wheelLock = now + 900; vai(cur + (e.deltaY > 0 ? 1 : -1));
}, { passive: true });
let tx = null; addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 60) vai(cur + (dx < 0 ? 1 : -1)); tx = null; });
document.getElementById('prev').onclick = () => vai(cur - 1);
document.getElementById('next').onclick = () => vai(cur + 1);

Promise.all(['300 60px Jost', '400 18px Jost', '500 18px Jost'].map(f => document.fonts.load(f, 'Aa€'))).catch(() => { }).then(() => vai(Math.max(0, (parseInt(location.hash.slice(1)) || 1) - 1)));
