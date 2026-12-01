// Regia della presentazione: slide, navigazione, schermi flottanti, ingrandimento.
import { mostra, evidenzia, suSistema, centra3d, SISTEMI, SYS } from './scene3d.js?v=20261201d';

const M = 'media/', SC = 'media/schermate/';
const hex = c => '#' + c.toString(16).padStart(6, '0');
const r = (i) => `class="r" style="--i:${i}"`;

// schermi flottanti: a = davanti, b e c dietro; clic = ingrandisci
function screens(list) {
  return `<div class="stage s${list.length}"><div class="tilt">${list.map((s, i) => `
    <div class="scr ${'abc'[i]}${i ? ' back' : ''}" data-src="${SC + s.src}" data-cap="${s.lab}">
      <span class="lab">${s.lab}</span>
      <div class="fr"><img src="${SC + s.src}" alt="${s.lab}" loading="eager" decoding="async"><div class="gl"></div>
      ${(s.spots || []).map((p, k) => `<span class="spot" data-n="${k + 1}" data-t="${p.t}" style="left:${p.x}%;top:${p.y}%"></span>`).join('')}</div>
    </div>`).join('')}</div><div class="zoomhint">CLIC SU UNO SCHERMO PER INGRANDIRLO</div></div>`;
}

// accesso alla demo (gestionale dimostrativo, azienda fittizia): la password non compare a video, si copia col pulsante
const DEMO = 'https://demo.realhub.it/login';
const OFF = 'https://hubiqueerp.pages.dev/offerta/bfded74b-58b0-4619-9472-a74c27fa8508'; // OFF-2026-010-V1, bozza nel CRM
const ACC = { u: 'Demo', p: atob('MTIzNA==') };
const MAIL = 'mailto:m.campagnoni@hubique.it?subject=' + encodeURIComponent('Possible Studio · foglio visita e pratica tipo per la prova');
const ETI = 'ESEMPIO DIMOSTRATIVO · DATI FITTIZI', DEM = 'SCHERMATE DELLA DEMO · AZIENDA FITTIZIA';

const SLIDES = [
  { id: 'apertura', nome: 'Apertura', scena: 'edificio', off: 2.9, sc: .66, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PROPOSTA PER POSSIBLE STUDIO · PISTOIA</div>
      <h1 class="r" style="--i:1">Dal sopralluogo <em>al foglio visita</em></h1>
      <p class="lead r" style="--i:2">Fogli visita dettati sul posto e pratiche ricorrenti compilate dai documenti, sui modelli dello studio. Il tecnico verifica e firma.</p>
      <div class="legend pe r" style="--i:3">${SISTEMI.map(k => `<button data-sys="${k}" style="--c:${hex(SYS[k].c)}"><i></i>${SYS[k].t}</button>`).join('')}</div>
      <div class="av r" style="--i:4">ALL'ATTENZIONE DELL'ING. TOMMASO GIUSTI E DELL'ING. IACOPO GIUSTI</div>
    </div>
    <div class="hint">PASSA SUI PUNTI DI ISPEZIONE · FRECCE PER AVANZARE</div>` },

  { id: 'obiettivi', nome: 'Obiettivi', scena: 'ambient', bg: M + 'ps-studio.jpg', o: .32, html: `
    <div class="in">
      <div class="kick r" style="--i:0">GLI OBIETTIVI DELLO STUDIO</div>
      <h2 class="r" style="--i:1">Due priorità,<br><em>un solo metodo</em></h2>
      <p class="lead r" style="--i:2">Su questi punti è costruita la proposta.</p>
    </div>
    <div class="probs tre">
      ${[['Fogli visita pronti al rientro in ufficio', 'SOPRALLUOGHI · VOCE · FOTO · BOZZA DA RIVEDERE'],
         ['Pratiche ricorrenti dei grandi committenti compilate dai documenti', 'MODELLI DELLO STUDIO · ALLEGATI · CONTROLLI'],
         ['Nessuna scadenza persa, sito per sito', 'RINNOVI · CONTROLLI PERIODICI · DOCUMENTI DA AGGIORNARE'],
         ['Dopo i primi risultati, lo stesso metodo per la società immobiliare', 'SCHEDE IMMOBILE · CONTRATTI · VERBALI']]
        .map((p, i) => `<div class="prob r" style="--i:${i + 3}"><div class="num">${i + 1}</div><h3>${p[0]}</h3><p>${p[1]}</p></div>`).join('')}
    </div>` },

  { id: 'foglio', nome: 'Foglio visita', scena: 'ambient', bg: M + 'ps-telaio.jpg', o: .14, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PRIORITÀ 1 · IL FOGLIO VISITA A VOCE</div>
      <h2 class="r" style="--i:1">Si detta sul posto, <em>si firma in ufficio</em></h2>
      <ol class="pts num">
        <li ${r(2)}><b>Sul posto</b>: il tecnico detta i rilievi dal telefono e scatta le foto, punto per punto.</li>
        <li ${r(3)}><b>La bozza</b>: rilievi, esiti, prescrizioni e foto vengono proposti nel foglio visita, sul modello dello studio.</li>
        <li ${r(4)}><b>In ufficio</b>: si rilegge accanto a ciò che è stato detto, si corregge, si firma.</li>
        <li ${r(5)}><b>Archivio</b>: il foglio resta legato alla commessa e al committente, in Word o PDF.</li>
      </ol>
      <div class="note r" style="--i:6">IL FOGLIO VISITA SI CONFIGURA SUI VOSTRI MODELLI: ANTINCENDIO, SICUREZZA CANTIERE, STRUTTURE</div>
    </div>
    ${screens([
      { src: 'esempio_foglio.jpg', lab: 'FOGLIO VISITA · ' + ETI, spots: [{ x: 30, y: 36, t: 'Le note dettate sul posto, con l\'ora e le foto collegate.' }, { x: 77, y: 34, t: 'Esito di ogni punto: conforme, non conforme, osservazione, prescrizione. Tutto modificabile fino alla firma.' }] },
      { src: 'demo_evento_proposta.jpg', lab: 'LA DETTATURA NELLA DEMO · DAL VERO' }])}` },

  { id: 'voce', nome: 'La voce, dal vero', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">GIÀ NELLA DEMO · LA VOCE CHE COMPILA</div>
      <h2 class="r" style="--i:1">Si vede cosa è stato detto <em>e cosa è stato capito</em></h2>
      <ul class="pts">
        <li ${r(2)}>Nel gestionale dimostrativo i moduli di cantiere si compilano <b>a voce</b>: giornale dei lavori, eventi critici, SAL, ordini di servizio, varianti, checklist.</li>
        <li ${r(3)}>Accanto alla proposta resta <b>il testo dettato</b>: il tecnico confronta, corregge e salva col pulsante del modulo.</li>
        <li ${r(4)}>Checklist con responsabile e scadenza, ad esempio <b>sicurezza di cantiere e collaudo antincendio</b>.</li>
        <li ${r(5)}>Niente viene salvato senza il vostro clic.</li>
      </ul>
      <div class="note r" style="--i:6">${DEM} · LA PROVA DI DETTATURA NON È STATA SALVATA</div>
    </div>
    ${screens([
      { src: 'demo_evento_proposta.jpg', lab: 'EVENTO CRITICO DETTATO A VOCE', spots: [{ x: 50, y: 18, t: '«Hai detto»: il testo trascritto, parola per parola.' }, { x: 40, y: 31, t: '«Ho capito»: tipo, data e descrizione proposti per il modulo.' }] },
      { src: 'demo_evento_compilato.jpg', lab: 'MODULO COMPILATO · DA SALVARE' },
      { src: 'demo_checklist.jpg', lab: 'CHECKLIST DI CANTIERE' }])}` },

  { id: 'pratiche', nome: 'Pratiche', scena: 'pratica', off: 2.75, sc: .68, kn: .62, bg: M + 'ps-telaio.jpg', o: .1, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PRIORITÀ 2 · LE PRATICHE RICORRENTI</div>
      <h2 class="r" style="--i:1">Dagli allegati <em>alla pratica da firmare</em></h2>
      <ol class="pts num">
        <li ${r(2)}><b>Raccolta</b>: i documenti del committente vengono abbinati alla pratica giusta.</li>
        <li ${r(3)}><b>Estrazione</b>: dati anagrafici, superfici, date e controlli letti dagli allegati, con la fonte di ogni dato.</li>
        <li ${r(4)}><b>Compilazione</b> sul vostro modello, e controllo dei documenti mancanti o scaduti.</li>
        <li ${r(5)}><b>Scadenze</b> di ogni sito del committente, con promemoria per tempo.</li>
        <li ${r(6)}><b>Verifica e firma</b> restano al tecnico dello studio.</li>
      </ol>
    </div>
    <div class="cap3 r" style="--i:7">PASSA SUI DOCUMENTI · CLIC PER RIVEDERE IL PERCORSO</div>` },

  { id: 'pratica', nome: 'Una pratica', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">LE PRATICHE · UN ESEMPIO</div>
      <h2 class="r" style="--i:1">Ogni dato <em>con la sua fonte</em></h2>
      <ul class="pts">
        <li ${r(2)}>A sinistra gli <b>allegati ricevuti</b>: letti, scaduti o mancanti.</li>
        <li ${r(3)}>Al centro <b>il vostro modello</b>: ogni campo proposto dice da quale documento arriva.</li>
        <li ${r(4)}>A destra <b>controlli e scadenze</b> del sito: cosa manca prima del deposito.</li>
        <li ${r(5)}>Si parte dalle pratiche più ripetute dei vostri committenti: le scegliamo insieme.</li>
      </ul>
      <div class="note r" style="--i:6">${ETI} · SI CONFIGURA SUI VOSTRI MODELLI</div>
    </div>
    ${screens([
      { src: 'esempio_pratica.jpg', lab: 'PRATICA · ' + ETI, spots: [{ x: 57, y: 31, t: 'Campo proposto con la fonte: visura, pratica precedente, planimetria, registro dei controlli.' }, { x: 87, y: 20, t: 'Documenti scaduti o mancanti segnalati prima del deposito.' }] }])}` },

  { id: 'come', nome: 'Come lavora', scena: 'ambient', bg: M + 'ps-soci.jpg', o: .3, html: `
    <div class="in">
      <div class="kick r" style="--i:0">COME LAVORA</div>
      <h2 class="r" style="--i:1">Il sistema propone, <em>l'ultima parola resta vostra</em></h2>
      <p class="lead r" style="--i:2">Lo strumento prepara le bozze; firme, valutazioni tecniche e invii restano allo studio.</p>
    </div>
    <div class="tiles">
      ${[['Bozze, mai documenti definitivi', 'Foglio visita e pratica restano bozze finché il tecnico non li rivede e firma.'],
         ['Si vede da dove arriva ogni dato', 'Testo dettato accanto alla proposta, fonte accanto a ogni campo della pratica.'],
         ['Sui modelli dello studio', 'Si parte dai vostri fogli visita e dalle vostre pratiche, non da moduli generici.'],
         ['Nessun invio automatico', 'Niente parte verso committenti o enti senza il vostro clic.'],
         ['Si adatta a ogni tecnico', 'Telefono in sopralluogo, computer in ufficio, stesso archivio.'],
         ['Si misura sul lavoro vero', 'I tempi li misuriamo insieme sulle prime pratiche e sui primi sopralluoghi.']]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n" style="font-size:22px;color:var(--red)">◆</div><h3>${t[0]}</h3><p>${t[1]}</p></div>`).join('')}
    </div>` },

  { id: 'immobiliare', nome: 'Società immobiliare', scena: 'ambient', bg: M + 'ps-villa.jpg', o: .42, html: `
    <div class="in">
      <div class="kick r" style="--i:0">ESTENSIONE · LA SOCIETÀ IMMOBILIARE</div>
      <h2 class="r" style="--i:1">Lo stesso metodo, <em>sugli immobili</em></h2>
      <ul class="pts">
        <li ${r(2)}><b>Scheda di ogni immobile</b>: documenti, planimetrie, certificazioni e pratiche in un solo posto.</li>
        <li ${r(3)}><b>Verbali di sopralluogo</b> sugli immobili, dettati come i fogli visita dello studio.</li>
        <li ${r(4)}><b>Scadenze</b> di contratti, certificazioni e adempimenti, con promemoria.</li>
        <li ${r(5)}><b>Raccolta documentale</b> per acquisti e vendite: cosa c'è, cosa manca.</li>
      </ul>
      <div class="note r" style="--i:6">DA VALUTARE INSIEME DOPO IL PRIMO PROGETTO DELLO STUDIO</div>
    </div>` },

  { id: 'vantaggi', nome: 'Vantaggi', scena: 'ambient', bg: M + 'ps-telaio.jpg', o: .12, html: `
    <div class="in">
      <div class="kick r" style="--i:0">VANTAGGI</div>
      <h2 class="r" style="--i:1">Cosa cambia <em>in concreto</em></h2>
      <p class="lead r" style="--i:2">Niente percentuali promesse: i numeri veri li misuriamo insieme sui vostri lavori, nei primi mesi.</p>
    </div>
    <div class="tiles">
      ${[['Il foglio visita nasce sul posto', 'Al rientro in ufficio c\'è già una bozza da rivedere, con le foto al loro posto.', [1, 0, 0]],
         ['Meno ribattitura', 'I dati scritti una volta negli allegati non si ricopiano a mano nel modello.', [1, 1, 0]],
         ['Documenti mancanti visti prima', 'Scaduti e mancanti emergono prima del deposito, non dopo.', [1, 1, 1]],
         ['Scadenze sotto controllo', 'Per ogni committente e ogni sito, con promemoria per tempo.', [1, 1, 1, 2]],
         ['Archivio ordinato', 'Fogli visita e pratiche legati a commessa e committente, ritrovabili.', [1, 1, 2]],
         ['Firma e responsabilità restano vostre', 'Nessun documento diventa definitivo senza il tecnico.', [1, 2]]]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n" style="font-size:22px;color:var(--red)">◆</div><h3>${t[0]}</h3><p>${t[1]}</p><div class="bar">${t[2].map(b => `<i class="${b === 1 ? 'k' : b === 2 ? 'x' : ''}"></i>`).join('')}</div></div>`).join('')}
    </div>` },

  { id: 'demo', nome: 'Entra nella demo', scena: 'ambient', html: `
    <div class="in">
      <div class="kick r" style="--i:0">ENTRA NELLA DEMO</div>
      <h2 class="r" style="--i:1">Provate <em>la dettatura a voce</em></h2>
      <div class="accesso r" style="--i:2">
        <div class="acc-t">Accesso al gestionale dimostrativo</div>
        <div class="acc-r"><span>Utente</span><code>${ACC.u}</code><button type="button" class="pe" data-copia="u">Copia</button></div>
        <div class="acc-r"><span>Password</span><code>••••</code><button type="button" class="pe" data-copia="p">Copia password</button></div>
        <a class="acc pe" href="${DEMO}" target="_blank" rel="noopener">ENTRA NELLA DEMO ↗</a>
        <div class="nb">Azienda fittizia di impianti, dati dimostrativi che si azzerano ogni notte. Per la voce: Chrome o Edge, con il permesso del microfono.</div>
      </div>
    </div>
    <ol class="percorsi">
      ${[['Checklist di cantiere', 'Gestione Cantieri › C25-036 Scuola primaria › sezione supervisione: sicurezza di cantiere e collaudo antincendio.', 'CIRCA 2 MINUTI'],
         ['Un rilievo dettato a voce', '«Segnala Evento Critico» › «Detta a voce»: descrivete un rilievo come in sopralluogo, poi «Compila» e confrontate.', 'IL PERCORSO PIÙ VICINO AL FOGLIO VISITA'],
         ['Il giornale dei lavori a voce', '«Giornale dei Lavori» › «Nuova Voce» › «Detta a voce»: data, meteo, attività e fase collegata.', 'CIRCA 2 MINUTI'],
         ['Commesse e margini', 'Economato › Commesse: fatturato, costi e margine di ogni commessa.', 'PER LA PARTE AMMINISTRATIVA']]
        .map((p, i) => `<li class="r" style="--i:${i + 3}"><i>${i + 1}</i><b>${p[0]}</b><span>${p[1]}<br><em>${p[2]}</em></span></li>`).join('')}
    </ol>` },

  { id: 'moduli', nome: 'Cosa comprende', scena: 'ambient', bg: M + 'ps-studio.jpg', o: .18, html: `
    <div class="in">
      <div class="kick r" style="--i:0">IL GESTIONALE · COSA COMPRENDE</div>
      <h2 class="r" style="--i:1">Un solo sistema, <em>dalla trattativa alla commessa chiusa</em></h2>
      <p class="lead r" style="--i:2">Versione web, tutte le funzioni comprese nel canone. È la base su cui lavorano fogli visita e pratiche.</p>
      <div class="note r" style="--i:10">LA DETTATURA A VOCE CHE VEDETE NELLA DEMO ENTRA CON IL FOGLIO VISITA SU MISURA</div>
    </div>
    <div class="tiles sette">
      ${[['CRM', 'Committenti e trattative', 'Contatti, opportunità, preventivi con link al cliente, attività e analytics.'],
         ['CANTIERI', 'Commesse in corso', 'Avanzamento per fasi, giornale dei lavori, SAL e varianti.'],
         ['SUPERVISIONE', 'Checklist ed eventi', 'Checklist con responsabile e scadenza, eventi critici, ordini di servizio.'],
         ['ECONOMATO', 'Fatture e banca', 'Tesoreria, fatture emesse e ricevute, pagamenti, riconciliazione bancaria.'],
         ['COMMESSE', 'Margine per commessa', 'Fatturato, incassi, costi e margine di ogni incarico.'],
         ['SERVIZIO', 'Server e assistenza', 'Server, aggiornamenti e assistenza compresi; setup iniziale fatto da noi.']]
        .map((t, i) => `<div class="tile r" style="--i:${i + 3}"><div class="n" style="font-size:clamp(15px,1.25vw,21px);letter-spacing:.12em">${t[0]}</div><h3>${t[1]}</h3><p>${t[2]}</p></div>`).join('')}
    </div>` },

  { id: 'offerta', nome: 'Offerta economica', scena: 'ambient', html: `
    <div class="off">
      <div><div class="kick r" style="--i:0">OFFERTA ECONOMICA</div></div>
      <div class="ofg">
        <div class="ofc r" style="--i:2"><h3>GESTIONALE REALHUB COMPLETO · CANONE ANNUO</h3>
          <div class="pr">3.000 € <small>+ IVA all'anno</small></div><div class="sub">Canone annuale · versione web, tutte le funzioni</div>
          <ul>
            <li><b>CRM e vendite</b>: contatti, trattative, preventivi con link al cliente, analytics.</li>
            <li><b>Gestione cantieri</b>: giornale dei lavori, checklist, eventi critici, SAL, varianti, ordini di servizio.</li>
            <li><b>Economato</b>: tesoreria, banca, fatture, pagamenti, riconciliazione, commesse con margine, finanziamenti.</li>
            <li><b>Server, aggiornamenti, assistenza.</b></li>
          </ul>
          <div class="vc" style="margin-top:10px"><span>Setup iniziale · una tantum</span><b style="color:var(--ink)">500 € + IVA</b></div>
          <div class="vc"><span><b>Totale primo anno</b></span><b>3.500 € + IVA</b></div>
          <div class="vc"><span>Facoltativo · setup avanzato, per configurazioni particolari oltre lo standard · una tantum</span><b style="color:var(--ink)">1.500 € + IVA</b></div>
        </div>
        <div class="ofc r" style="--i:3"><h3>MODULI SU MISURA DELLO STUDIO</h3>
          <div class="vc"><span>Foglio visita a voce sui vostri modelli</span><b>DA DEFINIRE</b></div>
          <div class="vc"><span>Pratiche ricorrenti automatizzate</span><b>DA DEFINIRE</b></div>
          <div class="vc"><span>Estensione alla società immobiliare</span><b>A PARTE</b></div>
          <div class="ex">Gli importi dei moduli su misura si definiscono dopo la prova su un vostro foglio visita e una pratica tipo.</div>
        </div>
      </div>
      <div class="cond r" style="--i:4">
        <p><b>Pagamento</b>: 50% alla conferma, 50% a 30 giorni, bonifico bancario · <b>importi + IVA</b> · <b>Offerta valida fino al 31/12/2026</b></p>
        <a class="acc pe" href="${OFF}" target="_blank" rel="noopener">VEDI E CONFERMA L'OFFERTA →</a>
      </div>
    </div>` },

  { id: 'chiusura', nome: 'Prossimo passo', scena: 'finale', off: 3.2, sc: .66, html: `
    <div class="in">
      <div class="kick r" style="--i:0">PROSSIMO PASSO</div>
      <h2 class="r" style="--i:1">Partiamo<br><em>da un vostro foglio visita</em></h2>
      <ol class="passi">
        <li class="step r" style="--i:2"><i>01</i><span><b>Ci inviate un foglio visita</b> e <b>una pratica tipo</b> con i suoi allegati, anche con i dati oscurati.</span></li>
        <li class="step r" style="--i:3"><i>02</i><span><b>Li configuriamo</b> sul vostro modello e vi mostriamo il risultato, con il preventivo dei moduli su misura.</span></li>
        <li class="step r" style="--i:4"><i>03</i><span><b>Il gestionale</b> si conferma dal link dell'offerta: setup su una commessa vera dello studio.</span></li>
      </ol>
      <div class="azioni r" style="--i:5"><a class="acc pe" href="${MAIL}">INVIA FOGLIO VISITA E PRATICA TIPO →</a> <a class="acc pe" href="${OFF}" target="_blank" rel="noopener" style="background:var(--ind)">VEDI E CONFERMA L'OFFERTA →</a></div>
      <div class="contact r" style="--i:6"><div class="mk">HQ</div><div><div class="who">Michele Campagnoni</div><div class="role">CEO · HUBIQUE</div><a class="pe" href="mailto:m.campagnoni@hubique.it">m.campagnoni@hubique.it</a><a class="pe" href="tel:+393282588293">+39 328 2588293</a></div></div>
    </div>` },
];

// ---------- costruzione ----------
const deck = document.getElementById('deck'), dots = document.getElementById('dots');
SLIDES.forEach((s, i) => {
  const el = document.createElement('section'); el.className = 'slide'; el.id = 's-' + s.id; el.innerHTML = s.html; deck.appendChild(el); s.el = el;
  if (s.scena !== 'ambient') { // schermi stretti: finestra libera nel testo dove si vede la scena 3D
    const v = document.createElement('div'); v.className = 'spazio3d'; const dove = ['edificio', 'finale'].includes(s.scena) ? null : el.querySelector('.in h2');
    if (dove) dove.after(v); else el.querySelector('.in').appendChild(v);
  }
  el.addEventListener('scroll', () => { if (s === SLIDES[cur]) scorri3d(); }, { passive: true });
  const b = document.createElement('button'); b.innerHTML = `<span>${String(i + 1).padStart(2, '0')} ${s.nome.toUpperCase()}</span>`; b.title = s.nome; b.onclick = () => vai(i); dots.appendChild(b);
});

// legenda impianti (slide 1) sincronizzata con la scena
function legenda(active) { document.querySelectorAll('.legend button').forEach(b => b.classList.toggle('on', b.dataset.sys === active)); }
document.querySelectorAll('.legend button').forEach(b => {
  b.onmouseenter = () => { evidenzia(b.dataset.sys); legenda(b.dataset.sys); };
  b.onmouseleave = () => evidenzia(null);
  b.onclick = () => { evidenzia(b.dataset.sys); legenda(b.dataset.sys); };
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
  lb.querySelector('img').src = sc.dataset.src; lb.querySelector('figcaption').textContent = /ESEMPIO|DEMO|DAL VERO/.test(sc.dataset.cap) ? sc.dataset.cap : sc.dataset.cap + ' · DEMO · AZIENDA FITTIZIA'; lb.classList.add('on'); tip.classList.remove('on');
});
lb.onclick = () => lb.classList.remove('on');

// copia credenziali della demo
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copia]'); if (!b) return; e.preventDefault(); e.stopPropagation();
  const t = ACC[b.dataset.copia], old = b.textContent;
  try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
  b.textContent = 'Copiato'; b.classList.add('ok'); setTimeout(() => { b.textContent = old; b.classList.remove('ok'); }, 1600);
});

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
  if (s.scena === 'edificio' || s.scena === 'finale') suSistema(legenda);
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
