// Motore 3D della presentazione «HubAgency, tutto in uno» per le agenzie immobiliari (three r186, locale in vendor/).
// Un solo renderer trasparente sopra il fondo; ogni slide chiede una scena per nome.
// Scene: «tutto» (la casa al centro, le funzioni intorno), «zona» (il quartiere e gli annunci dei privati), «social» (calendario editoriale),
// «casa» (una casa che si scompone in planimetria), «ambient» (pulviscolo). Tutto illustrativo: nessun dato reale.
import * as THREE from 'three';

// PALETTE (insieme alle variabili :root di css/stile.css): cambiare solo qui.
const PAL = { primario: 0x40349a, accento: 0xea3558, scuro: 0x05144e, chiaro: 0xa6adec, spento: 0xb4b8cf, terra: [.60, .62, .70], ombra: '17,26,54', primarioCss: '#40349a', scuroCss: '#05144e', emiss: 0x120d3a, suolo: 0xd4d6e4 };
const VIOLA = PAL.primario, ACCENTO = PAL.accento;

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
const piccolo = Math.min(innerWidth, innerHeight) < 600;
const PR = Math.min(devicePixelRatio, 1.75);
renderer.setPixelRatio(PR);
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xffffff, PAL.suolo, 1.35));
const sun = new THREE.DirectionalLight(0xfff6ee, 2.3); sun.position.set(-7, 15, 11); scene.add(sun);
sun.castShadow = true; sun.shadow.mapSize.setScalar(piccolo ? 1024 : 2048); sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 });
const root = new THREE.Group(); scene.add(root);
let current = null;

(function ambiente() { // riflessi morbidi
  const s = new THREE.Scene(); s.background = new THREE.Color(0x55524e);
  const pann = (c, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pann(new THREE.Color(8, 8, 8), 12, 6, -6, 9, 6); pann(new THREE.Color(3, 3, 3), 10, 10, 10, 2, 2);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, .05).texture; scene.environmentIntensity = .35; pm.dispose();
})();

// ---------- utilità ----------
function texCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const softTex = texCanvas(256, 256, (x, W) => {
  const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  g.addColorStop(0, `rgba(${PAL.ombra},.30)`); g.addColorStop(.55, `rgba(${PAL.ombra},.10)`); g.addColorStop(1, `rgba(${PAL.ombra},0)`);
  x.fillStyle = g; x.fillRect(0, 0, W, W);
});
const ease = k => { k = Math.min(1, Math.max(0, k)); return 1 - Math.pow(1 - k, 3); };
const liscio = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
function caso(seme) { let a = seme >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// etichetta su sprite (una o due righe), usata da più scene
function etichettaSprite(riga1, riga2, larg = 2.1) {
  const tx = texCanvas(512, 160, (x, w, h) => {
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.roundRect(6, 20, w - 12, h - 40, 60); x.fill();
    x.strokeStyle = `rgba(${PAL.ombra},.12)`; x.lineWidth = 2; x.stroke();
    x.textAlign = 'center'; x.fillStyle = PAL.scuroCss; x.font = '500 44px Jost, sans-serif';
    if (riga2) { x.fillText(riga1.toUpperCase(), w / 2, 76); x.fillStyle = PAL.primarioCss; x.font = '400 34px Jost, sans-serif'; x.fillText(riga2, w / 2, 118); }
    else x.fillText(riga1.toUpperCase(), w / 2, 96);
  });
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: 0 }));
  sp.scale.set(larg, larg * .3125, 1); return sp;
}
const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

// ---------- scena «tutto»: la casa al centro, le funzioni intorno ----------
const MODULI = [
  ['Gestionale', 'Immobili, clienti, richieste e agenda.'],
  ['Video', 'Il video dell\'immobile dalle foto o dai render.'],
  ['VR e AR', 'Visita immersiva e configuratore.'],
  ['Render e 3D', 'Foto migliorate, arredo virtuale, casa 3D.'],
  ['Social', 'Post, piano editoriale, pubblicazione e sponsorizzate.'],
  ['Valutazioni', 'Valore dell\'immobile e costo dei lavori.'],
  ['Trova lead', 'I privati che vendono, ogni giorno.'],
  ['Agenti AI', 'Rispondono, seguono e cercano contatti.'],
  ['Sito e dossier', 'Il sito dell\'agenzia, brochure e dossier.'],
];
const sceneTutto = { costruisci() {
  const g = new THREE.Group(), pick = [], R = 3.05;
  const om = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: .6 })); om.rotation.x = -Math.PI / 2; om.position.y = -.01; g.add(om);
  // pedana e casa al centro
  const bianco = new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: .7 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.32, .14, 64), bianco); ped.position.y = .07; g.add(ped);
  const casa = new THREE.Group(); g.add(casa);
  const corpo = new THREE.Mesh(new THREE.BoxGeometry(1.1, .78, .9), bianco); corpo.position.y = .14 + .39; casa.add(corpo);
  const tetto = new THREE.Mesh(new THREE.ConeGeometry(.86, .5, 4), new THREE.MeshStandardMaterial({ color: VIOLA, roughness: .45 })); tetto.rotation.y = Math.PI / 4; tetto.scale.set(1, 1, .82); tetto.position.y = .14 + .78 + .25; casa.add(tetto);
  const porta = new THREE.Mesh(new THREE.BoxGeometry(.22, .38, .02), new THREE.MeshStandardMaterial({ color: PAL.scuro, roughness: .6 })); porta.position.set(0, .14 + .19, .46); casa.add(porta);
  [-.33, .33].forEach(x => { const f = new THREE.Mesh(new THREE.BoxGeometry(.2, .18, .02), new THREE.MeshStandardMaterial({ color: PAL.chiaro, roughness: .3 })); f.position.set(x, .14 + .5, .46); casa.add(f); });
  const anello = new THREE.Mesh(new THREE.TorusGeometry(1.55, .012, 8, 128), new THREE.MeshBasicMaterial({ color: ACCENTO, transparent: true, opacity: .8 })); anello.rotation.x = Math.PI / 2; anello.position.y = .16; g.add(anello);
  const onda = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.36, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: VIOLA, transparent: true, depthWrite: false })); onda.position.y = .02; g.add(onda);
  const casaHit = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 1.6, 16), hitMat); casaHit.position.y = .8; casaHit.userData.centro = true; g.add(casaHit); pick.push(casaHit);
  // moduli
  const nodi = MODULI.map((m, i) => {
    const a = -Math.PI / 2 + i / MODULI.length * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R;
    const n = new THREE.Group(); n.position.set(x, 0, z); g.add(n);
    const lastra = new THREE.Mesh(new THREE.BoxGeometry(.62, .12, .62), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5 })); lastra.position.y = .06; n.add(lastra);
    const cubo = new THREE.Mesh(new THREE.BoxGeometry(.3, .3, .3), new THREE.MeshStandardMaterial({ color: VIOLA, roughness: .4, emissive: PAL.emiss, emissiveIntensity: 0 })); cubo.position.y = .3; n.add(cubo);
    const eti = etichettaSprite(m[0], null, 1.55); eti.position.set(0, .95, 0); n.add(eti);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.3, .9), hitMat); hit.position.y = .6; hit.userData.i = i; n.add(hit); pick.push(hit);
    // collegamento al centro con impulso che viaggia verso la casa
    const ge = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x * .44, .08, z * .44), new THREE.Vector3(x * .9, .08, z * .9)]);
    const linea = new THREE.Line(ge, new THREE.LineBasicMaterial({ color: VIOLA, transparent: true, opacity: 0 })); g.add(linea);
    const imp = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 8), new THREE.MeshBasicMaterial({ color: ACCENTO, transparent: true, opacity: 0 })); g.add(imp);
    return { n, cubo, eti, linea, imp, x, z, t0: .35 + i * .14, f: i * .7 };
  });
  let hov = -1;
  const api = {
    group: g, pick, cam: [0, 9.2, 10.6], look: [0, .2, 0], ombre: false,
    update(t) {
      nodi.forEach((o, i) => {
        const k = ease((t - o.t0) / .8);
        o.n.position.y = (1 - k) * -.6; o.n.scale.setScalar(.4 + .6 * k);
        o.eti.material.opacity = k; o.linea.material.opacity = k * .35;
        o.cubo.rotation.y = t * .5 + o.f; o.cubo.position.y = .3 + Math.sin(t * 1.4 + o.f) * .04 + (i === hov ? .12 : 0);
        o.cubo.material.emissiveIntensity = i === hov ? 1 : 0;
        const q = ((t * .45 + o.f * .37) % 1); o.imp.position.set(o.x * (.9 - .46 * q), .08, o.z * (.9 - .46 * q)); o.imp.material.opacity = k * Math.sin(q * Math.PI);
      });
      const kk = (t * .35) % 1; onda.scale.setScalar(1 + kk * 1.9); onda.material.opacity = (1 - kk) * .5;
      anello.rotation.z = t * .2;
      casa.rotation.y = Math.sin(t * .4) * .25;
      g.rotation.y = t * .035;
    },
    hover(o) {
      hov = -1; if (!o) return null;
      if (o.userData.centro) return `<b>HUBAGENCY</b>Un solo strumento: tutte le funzioni lavorano sugli stessi dati.`;
      hov = o.userData.i; const m = MODULI[hov]; return `<b>${m[0].toUpperCase()}</b>${m[1]}<br><span>DENTRO HUBAGENCY</span>`;
    },
  };
  return api;
} };

// ---------- scena «zona»: il quartiere, gli annunci dei privati che si accendono ----------
const sceneZona = { costruisci() {
  const g = new THREE.Group(), pick = [], N = 11, P = .56, rnd = caso(1207);
  const suolo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: .12 })); suolo.rotation.x = -Math.PI / 2; suolo.receiveShadow = true; g.add(suolo);
  const om = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: .5 })); om.rotation.x = -Math.PI / 2; om.position.y = -.01; g.add(om);
  const blocchi = [], c0 = (N - 1) / 2;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (i - c0) * P, z = (j - c0) * P, d = Math.hypot(i - c0, j - c0);
    if (d > c0 + .4 || (i === c0 && j === c0)) continue;
    blocchi.push({ x, z, h: .12 + Math.pow(rnd(), 1.6) * .75 * (1 - d / (c0 * 1.6)), acceso: -99, d });
  }
  const geo = new THREE.BoxGeometry(.4, 1, .4).translate(0, .5, 0);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), blocchi.length); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); pick.push(mesh);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), C = new THREE.Color(), CB = new THREE.Color(0xeeeef5), CV = new THREE.Color(VIOLA);
  // l'agenzia al centro
  const ag = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .9, 24), new THREE.MeshStandardMaterial({ color: ACCENTO, roughness: .4 })); ag.position.y = .45; ag.castShadow = true; g.add(ag);
  const agHit = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 1.1, 8), hitMat); agHit.position.y = .55; agHit.userData.agenzia = true; g.add(agHit); pick.push(agHit);
  const radar = new THREE.Mesh(new THREE.RingGeometry(.2, .24, 96).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: VIOLA, transparent: true, depthWrite: false })); radar.position.y = .01; g.add(radar);
  // segnaposto degli annunci
  const pin = Array.from({ length: 10 }, () => {
    const p = new THREE.Group(); g.add(p);
    const testa = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 12), new THREE.MeshStandardMaterial({ color: VIOLA, roughness: .35 })); testa.position.y = .32; p.add(testa);
    const gambo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .3, 6).translate(0, .15, 0), new THREE.MeshBasicMaterial({ color: VIOLA })); p.add(gambo);
    const anello = new THREE.Mesh(new THREE.RingGeometry(.12, .15, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: VIOLA, transparent: true, depthWrite: false })); p.add(anello);
    p.visible = false; return { p, anello, b: null, t: -99 };
  });
  let nPin = 0, prossimo = .8, hovI = -1;
  const api = {
    group: g, pick, cam: [0, 8.2, 8.4], look: [0, 0, .2], ombre: true,
    update(t) {
      if (t > prossimo) {
        const liberi = blocchi.filter(b => t - b.acceso > 7); const b = liberi[(rnd() * liberi.length) | 0];
        if (b) { b.acceso = t; const o = pin[nPin++ % pin.length]; o.b = b; o.t = t; o.p.visible = true; }
        prossimo = t + .75;
      }
      blocchi.forEach((b, i) => {
        const k = ease((t - b.d * .08) / .8), on = t - b.acceso, lum = on < 0 ? 0 : on < .4 ? on / .4 : on < 5.5 ? 1 : Math.max(0, 1 - (on - 5.5) / 1.2);
        M.compose(V.set(b.x, 0, b.z), Q, S.set(1, Math.max(.001, b.h * k), 1)); mesh.setMatrixAt(i, M);
        C.copy(CB).lerp(CV, lum * (i === hovI ? 1 : .85)); mesh.setColorAt(i, C);
      });
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      pin.forEach(o => {
        if (!o.b) return; const k = t - o.t;
        if (k > 6.7) { o.p.visible = false; o.b = null; return; }
        o.p.position.set(o.b.x, o.b.h + (1 - ease(k / .6)) * .5, o.b.z);
        o.p.scale.setScalar(k > 5.5 ? Math.max(.01, 1 - (k - 5.5) / 1.2) : 1);
        const w = (k * .7) % 1; o.anello.scale.setScalar(1 + w * 2.5); o.anello.material.opacity = (1 - w) * .8;
      });
      const kk = (t * .3) % 1; radar.scale.setScalar(1 + kk * 15); radar.material.opacity = (1 - kk) * .55;
      g.rotation.y = -.35 + Math.sin(t * .1) * .12;
    },
    hover(o, id) {
      hovI = -1; if (!o) return null;
      if (o.userData.agenzia) return `<b>LA TUA AGENZIA</b>Il controllo dei portali parte da qui, ogni giorno.<br><span>SCENA ILLUSTRATIVA</span>`;
      if (id != null && id >= 0) { const b = blocchi[id]; if (b && api._t - b.acceso < 6.5 && api._t - b.acceso > 0) { hovI = id; return `<b>NUOVO ANNUNCIO DI UN PRIVATO</b>Entra nell'elenco di Trova lead, in ordine di interesse.<br><span>ESEMPIO, NESSUN DATO REALE</span>`; } }
      return null;
    },
  };
  const up = api.update; api.update = (t, dt) => { api._t = t; up(t, dt); };
  return api;
} };

// ---------- scena «social»: il calendario editoriale che si riempie e pubblica ----------
const sceneSocial = { costruisci() {
  const g = new THREE.Group(), pick = [], COL = 7, RIG = 4, P = .74, rnd = caso(311);
  const om = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: .55 })); om.rotation.x = -Math.PI / 2; om.position.y = -.02; g.add(om);
  const base = new THREE.Mesh(new THREE.BoxGeometry(COL * P + .3, .08, RIG * P + .3), new THREE.MeshStandardMaterial({ color: 0xfbfaf8, roughness: .8 })); base.position.y = -.04; g.add(base);
  const colori = [VIOLA, ACCENTO, PAL.chiaro, VIOLA];
  const giorni = [];
  for (let r = 0; r < RIG; r++) for (let c = 0; c < COL; c++) {
    const x = (c - (COL - 1) / 2) * P, z = (r - (RIG - 1) / 2) * P, n = giorni.length;
    const cella = new THREE.Mesh(new THREE.BoxGeometry(P - .1, .03, P - .1), new THREE.MeshStandardMaterial({ color: 0xeeedf4, roughness: .7 })); cella.position.set(x, .015, z); g.add(cella);
    const post = rnd() < .62 && n > 0;
    let carta = null;
    if (post) {
      carta = new THREE.Group(); carta.position.set(x, .05, z); g.add(carta);
      const foglio = new THREE.Mesh(new THREE.BoxGeometry(P - .2, .025, P - .2), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .5, transparent: true })); carta.add(foglio);
      const img = new THREE.Mesh(new THREE.BoxGeometry(P - .28, .03, (P - .2) * .55), new THREE.MeshStandardMaterial({ color: colori[n % colori.length], roughness: .5, transparent: true })); img.position.set(0, .01, -.06); carta.add(img);
      carta.userData.mat = [foglio.material, img.material];
    }
    const hit = new THREE.Mesh(new THREE.BoxGeometry(P - .06, .3, P - .06), hitMat); hit.position.set(x, .1, z); hit.userData.g = n; g.add(hit); pick.push(hit);
    giorni.push({ x, z, cella, carta, n, post });
  }
  // canali: tre anelli sospesi dietro il calendario, senza marchi
  const canali = [-1.6, 0, 1.6].map((x, i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 12, 48), new THREE.MeshStandardMaterial({ color: i === 1 ? ACCENTO : VIOLA, roughness: .4 }));
    m.position.set(x, 1.15, -RIG * P / 2 - .45); g.add(m);
    const onda = new THREE.Mesh(new THREE.RingGeometry(.3, .34, 48), new THREE.MeshBasicMaterial({ color: VIOLA, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); onda.position.copy(m.position); g.add(onda);
    return { m, onda, t: -99 };
  });
  const voli = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.3, .02, .3), new THREE.MeshStandardMaterial({ color: VIOLA, roughness: .5, transparent: true })); m.visible = false; g.add(m); return { m, t: -99, da: null, a: null }; });
  let nVolo = 0, oggi = -1, hov = -1;
  const CICLO = 16;
  const api = {
    group: g, pick, cam: [0, 8.4, 8.6], look: [0, .3, 0], ombre: false,
    update(t) {
      const c = t % CICLO, riemp = Math.min(1, c / 7), cur = Math.floor(Math.max(0, c - 7.5) / .28);
      giorni.forEach(d => {
        if (!d.carta) return;
        const k = ease((riemp * giorni.length - d.n) / 1.2);
        d.carta.position.y = .05 + (1 - k) * .7; d.carta.userData.mat.forEach(m => m.opacity = k);
        d.carta.visible = k > .01;
        d.cella.material.color.setHex(d.n === hov ? 0xdcd9ef : (d.n <= cur && c > 7.5 ? 0xe4e2f2 : 0xeeedf4));
      });
      if (c > 7.5 && cur !== oggi && cur < giorni.length) {
        oggi = cur; const d = giorni[cur];
        if (d.post) { const v = voli[nVolo++ % voli.length], ch = canali[(rnd() * 3) | 0]; v.t = t; v.da = d; v.a = ch; v.m.material.color.setHex(colori[d.n % colori.length]); }
      }
      if (c < 7.5) oggi = -1;
      voli.forEach(v => {
        const k = (t - v.t) / 1.1; if (!v.da || k > 1) { v.m.visible = false; return; }
        v.m.visible = true; const e = liscio(k);
        v.m.position.set(v.da.x + (v.a.m.position.x - v.da.x) * e, .1 + Math.sin(e * Math.PI) * .9 + (v.a.m.position.y - .1) * e, v.da.z + (v.a.m.position.z - v.da.z) * e);
        v.m.rotation.x = e * 1.2; v.m.material.opacity = 1 - Math.max(0, (k - .8) / .2);
        if (k > .92 && v.a.t < v.t) v.a.t = t;
      });
      canali.forEach((ch, i) => { const k = (t - ch.t) / .9; ch.onda.material.opacity = k < 0 || k > 1 ? 0 : (1 - k) * .8; ch.onda.scale.setScalar(1 + Math.max(0, k) * 1.4); ch.m.rotation.y = t * .6 + i; });
      g.rotation.y = -.22 + Math.sin(t * .12) * .1;
    },
    hover(o) {
      hov = -1; if (!o) return null; const d = giorni[o.userData.g]; hov = d.n;
      return d.post ? `<b>GIORNO ${d.n + 1} · POST PROGRAMMATO</b>Preparato dai dati dell'immobile, esce all'ora fissata dopo il tuo sì.<br><span>ESEMPIO DIMOSTRATIVO</span>` : `<b>GIORNO ${d.n + 1}</b>Giorno libero nel piano editoriale.<br><span>ESEMPIO DIMOSTRATIVO</span>`;
    },
  };
  return api;
} };

// ---------- scena 2: la casa che si scompone in planimetria ----------
// stanze inventate: nomi e metri quadri compaiono solo con l'etichetta ESEMPIO
const STANZE = [
  { n: 'Living e cucina', mq: 36, x0: 0, z0: 0, x1: 5, z1: 3.6, c: 0xe6d3b5 },
  { n: 'Camera padronale', mq: 15, x0: 5, z0: 0, x1: 8, z1: 3.6, c: 0xe9dcc7 },
  { n: 'Cameretta', mq: 13, x0: 0, z0: 3.6, x1: 3, z1: 6, c: 0xe9dcc7 },
  { n: 'Bagno', mq: 7, x0: 3, z0: 3.6, x1: 5.2, z1: 6, c: 0xd6d9dc },
  { n: 'Studio', mq: 10, x0: 5.2, z0: 3.6, x1: 8, z1: 6, c: 0xe6d3b5 },
];
const MURI = [ // [x1,z1,x2,z2, varchi]
  [0, 0, 8, 0, [[1.2, 3.4], [5.8, 7.2]]], [0, 6, 8, 6, [[.9, 2.1], [3.6, 4.4], [6, 7.2]]], [0, 0, 0, 6, [[1.2, 2.6]]], [8, 0, 8, 6, [[1.4, 2.4], [4.2, 5.2]]],
  [0, 3.6, 8, 3.6, [[1.0, 1.8], [3.5, 4.2], [6.3, 7.0]]], [5, 0, 5, 3.6, [[2.6, 3.4]]], [3, 3.6, 3, 6, []], [5.2, 3.6, 5.2, 6, []],
];
const scene2 = { costruisci() {
  const g = new THREE.Group(), casa = new THREE.Group(), pick = []; g.add(casa); casa.position.set(-4, 0, -3);
  const W = 8, D = 6, H = 2.6, T = .16;
  const bianco = new THREE.MeshStandardMaterial({ color: 0xf7f5f2, roughness: .8 });
  const taglio = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: .7 });
  const zocc = new THREE.Mesh(new THREE.BoxGeometry(W + .8, .22, D + .8), new THREE.MeshStandardMaterial({ color: 0xdedad4, roughness: .9 })); zocc.position.set(W / 2, -.11, D / 2); zocc.receiveShadow = true; casa.add(zocc);
  const om = new THREE.Mesh(new THREE.PlaneGeometry(W * 2.4, D * 2.6), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false })); om.rotation.x = -Math.PI / 2; om.position.set(W / 2, -.21, D / 2); casa.add(om);
  STANZE.forEach(s => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(s.x1 - s.x0 - .02, .04, s.z1 - s.z0 - .02), new THREE.MeshStandardMaterial({ color: s.c, roughness: .75 }));
    f.position.set((s.x0 + s.x1) / 2, .02, (s.z0 + s.z1) / 2); f.receiveShadow = true; f.userData.s = s; casa.add(f); pick.push(f); s.f = f;
  });
  // muri, spezzati nei varchi di porte e finestre; ogni pezzo cresce dal pavimento
  const muri = [];
  MURI.forEach(([x1, z1, x2, z2, varchi]) => {
    const L = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / L, uz = (z2 - z1) / L, tratti = []; let a = 0;
    const vv = varchi.map(v => [Math.abs(ux) ? v[0] - Math.min(x1, x2) : v[0] - Math.min(z1, z2), Math.abs(ux) ? v[1] - Math.min(x1, x2) : v[1] - Math.min(z1, z2)]);
    vv.forEach(v => { tratti.push([a, v[0]]); a = v[1]; }); tratti.push([a, L]);
    tratti.forEach(([s0, s1]) => {
      if (s1 - s0 < .02) return; const l = s1 - s0 + (s0 === 0 || s1 === L ? T / 2 : 0);
      const ge = new THREE.BoxGeometry(Math.abs(ux) ? l : T, 1, Math.abs(uz) ? l : T).translate(0, .5, 0);
      const m = new THREE.Mesh(ge, [bianco, bianco, taglio, bianco, bianco, bianco]); const mid = (s0 + s1) / 2;
      m.position.set(x1 + ux * mid, 0, z1 + uz * mid); m.castShadow = m.receiveShadow = true; casa.add(m); muri.push(m);
    });
  });
  // arredi semplici
  const legno = new THREE.MeshStandardMaterial({ color: 0xc9a77c, roughness: .6 }), tess = new THREE.MeshStandardMaterial({ color: 0xd9d4cd, roughness: .95 }), accento = new THREE.MeshStandardMaterial({ color: ACCENTO, roughness: .7 });
  const mob = (w, h, d, x, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2 + .04, z); b.castShadow = b.receiveShadow = true; casa.add(b); return b; };
  mob(2.2, .45, .9, 1.6, 2.7, tess); mob(.5, .25, .5, 2.6, 2.75, accento); mob(1.4, .75, .8, 3.6, 1.2, legno); mob(.6, .9, 2.6, .4, 1.6, bianco);
  mob(1.6, .5, 2, 6.6, 1.4, tess); mob(1.4, .14, .6, 6.6, 2.1, accento); mob(1.2, .45, 1.9, 1.4, 4.9, tess); mob(.9, .5, .5, 4.4, 5.6, bianco); mob(1.4, .75, .7, 6.6, 5.5, legno);
  // tetto a due falde
  const tetto = new THREE.Group(), coppi = new THREE.MeshStandardMaterial({ color: 0xa9483a, roughness: .85, transparent: true });
  const falda = Math.hypot(D / 2 + .5, 1.5);
  for (const v of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(W + 1, .14, falda), coppi); f.position.set(W / 2, H + .75, D / 2 + v * (D / 4 + .25)); f.rotation.x = v * Math.atan2(1.5, D / 2 + .5); f.castShadow = true; tetto.add(f); }
  const timp = new THREE.Shape(); timp.moveTo(-D / 2, 0); timp.lineTo(D / 2, 0); timp.lineTo(0, 1.45); timp.closePath();
  for (const x of [0, W]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(timp), new THREE.MeshStandardMaterial({ color: 0xf1eee9, side: THREE.DoubleSide, transparent: true })); m.rotation.y = Math.PI / 2; m.position.set(x, H, D / 2); tetto.add(m); }
  casa.add(tetto);
  // etichette della pianta, con quote
  const etichetta = (riga1, riga2) => {
    const tx = texCanvas(512, 160, (x, w, h) => { x.fillStyle = 'rgba(255,255,255,.94)'; x.beginPath(); x.roundRect(6, 20, w - 12, h - 40, 60); x.fill(); x.fillStyle = PAL.scuroCss; x.font = '500 46px Jost, sans-serif'; x.textAlign = 'center'; x.fillText(riga1.toUpperCase(), w / 2, 78); x.fillStyle = PAL.primarioCss; x.font = '400 36px Jost, sans-serif'; x.fillText(riga2, w / 2, 120); });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); sp.scale.set(2.1, .66, 1); return sp;
  };
  const eti = STANZE.map(s => { const e = etichetta(s.n, s.mq + ' m²'); e.position.set((s.x0 + s.x1) / 2, .9, (s.z0 + s.z1) / 2 + .1); casa.add(e); return e; });
  const quota = etichetta('8,00 m', 'esempio'); quota.position.set(W / 2, .5, -.95); quota.scale.set(1.5, .47, 1); casa.add(quota);
  const ql = new THREE.Mesh(new THREE.BoxGeometry(W, .02, .025), new THREE.MeshBasicMaterial({ color: VIOLA, transparent: true, opacity: 0 })); ql.position.set(W / 2, .03, -.5); casa.add(ql);

  let hov = null;
  const api = {
    group: g, pick, cam: [6.5, 9.6, 11.8], look: [0, .4, 0], ombre: true,
    update(t) {
      const c = (t + 2) % 16, p = c < 3 ? 0 : c < 6.5 ? liscio((c - 3) / 3.5) : c < 12.5 ? 1 : c < 15.5 ? 1 - liscio((c - 12.5) / 3) : 0;
      const kr = liscio(p / .45); tetto.position.y = kr * 2.4; coppi.opacity = 1 - kr; tetto.children.forEach(m => { m.material.opacity = 1 - kr; m.visible = kr < .99; m.castShadow = kr < .3; });
      const kw = liscio((p - .3) / .5), h = H * (1 - kw) + .32 * kw; muri.forEach(m => { m.scale.y = h; });
      const ke = liscio((p - .75) / .25); eti.forEach(e => e.material.opacity = ke); quota.material.opacity = ke; ql.material.opacity = ke;
      STANZE.forEach(s => s.f.material.emissive.setHex(hov === s ? PAL.emiss : 0));
      api.ombre = true;
      g.rotation.y = -.25 + Math.sin(t * .12) * .12;
    },
    hover(o) { hov = o ? o.userData.s : null; if (!hov) return null; return `<b>${hov.n.toUpperCase()} · ${hov.mq} m²</b>Dalla planimetria alla casa 3D, stanza per stanza.<br><span>ESEMPIO DIMOSTRATIVO · DATI FITTIZI</span>`; },
  };
  return api;
} };

// fondo leggero per le slide di testo: pulviscolo nel colore principale
const scene3 = { costruisci() {
  const g = new THREE.Group(), n = 140, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 26; p[i * 3 + 1] = (Math.random() - .5) * 14; p[i * 3 + 2] = (Math.random() - .8) * 14; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: VIOLA, size: .03, transparent: true, opacity: .22, depthWrite: false })); g.add(dots);
  return { group: g, pick: [], cam: [0, 0, 12], look: [0, 0, 0], update(t) { dots.rotation.y = t * .012; dots.position.y = Math.sin(t * .3) * .12; } };
} };
const SCENE = { tutto: sceneTutto, zona: sceneZona, social: sceneSocial, casa: scene2, ambient: scene3 }, fatte = {};

// ---------- ciclo, mouse, passaggio ----------
const ray = new THREE.Raycaster(); const mouse = new THREE.Vector2(9, 9);
let mx = 0, my = 0, drag = false, lastX = 0, vel = 0, yaw = 0, hovered = null, hovId = null;
const tip = document.getElementById('tip');
const tStart = performance.now(); let last = performance.now();
const view = { cam: new THREE.Vector3(0, 0, 12), look: new THREE.Vector3(), off: 0, offWanted: 0, offY: 0, k: 1 };
const look = new THREE.Vector3();

function layout() {
  const w = innerWidth, h = innerHeight, wide = w / h > 1.15 && w > 900;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = wide ? 34 : 46; camera.updateProjectionMatrix();
  const kw = Math.min(1, w / h / 1.6); // schermi 4:3: scena e spostamento in proporzione
  view.off = wide ? view.offWanted * kw : 0; view.offY = wide ? 0 : view.offYstretto || 0; view.k = wide ? kw : view.kStretto || .62;
}
addEventListener('resize', layout);

addEventListener('pointermove', e => {
  mx = e.clientX / innerWidth * 2 - 1; my = -(e.clientY / innerHeight) * 2 + 1; mouse.set(mx, my);
  if (drag) { const dx = e.clientX - lastX; vel = dx * .004; yaw += vel; }
  lastX = e.clientX;
  tip.style.left = Math.min(e.clientX + 18, innerWidth - 380) + 'px'; tip.style.top = Math.min(e.clientY + 16, innerHeight - 150) + 'px';
});
addEventListener('pointerdown', e => { if (e.target !== canvas && !e.target.closest('.slide')) return; if (e.target.closest('button,a,.tile,.shot,.card')) return; drag = true; lastX = e.clientX; });
addEventListener('pointerup', () => { drag = false; });
document.addEventListener('pointerleave', () => mouse.set(9, 9));

function pickLoop() {
  if (!current || !current.pick.length || mouse.x > 2 || document.querySelector('.slide.on a:hover, .slide.on .shot:hover')) { setHover(null); return; }
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(current.pick, false);
  setHover(hits.length ? hits[0].object : null, hits.length ? hits[0].instanceId : null);
}
function setHover(o, id = null) {
  if (o === hovered && id === hovId) return; hovered = o; hovId = id;
  const html = current && current.hover ? current.hover(o, id) : null;
  if (html) { tip.innerHTML = html; tip.classList.add('on'); } else tip.classList.remove('on');
  document.body.style.cursor = html ? 'pointer' : '';
}

let running = true, tick = 0;
function frame() {
  const now = performance.now(); const real = Math.min(.6, (now - last) / 1000), dt = Math.min(.05, real), ease2 = 1 - Math.exp(-real * 3.2); last = now; const t = (now - tStart) / 1000;
  if (!drag) { yaw += vel; vel *= .93; }
  root.rotation.y += ((yaw + mx * .22) - root.rotation.y) * ease2;
  root.rotation.x += ((-my * .05) - root.rotation.x) * ease2;
  const vz = current && current.vertZ; // vista dall'alto: lo spostamento verticale sullo schermo è lungo z
  root.position.x += (view.off - root.position.x) * ease2; root.position.y += ((vz ? 0 : view.offY) - root.position.y) * ease2; root.position.z += ((vz ? -view.offY : 0) - root.position.z) * ease2;
  const rk = root.scale.x + (view.k - root.scale.x) * ease2; root.scale.setScalar(rk);
  camera.position.lerp(view.cam, ease2); look.lerp(view.look, ease2); camera.lookAt(look);
  if (current) current.update(t - current.t0, dt);
  pickLoop();
  if (current && current.ombre && (tick++ % 2 === 0)) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);
document.addEventListener('visibilitychange', () => { const p = document.hidden; if (p === !running) return; running = !p; renderer.setAnimationLoop(p ? null : frame); last = performance.now(); });

// le scene si costruiscono una volta sola
export function mostra(nome, opts = {}) {
  view.offWanted = opts.offsetX || 0; view.offYstretto = opts.offY || 0; view.kStretto = opts.kStretto || 0; layout();
  const n = SCENE[nome] ? nome : 'ambient';
  if (current && current.nome === n) { current.group.scale.setScalar(opts.scale || 1); return current; }
  if (current) root.remove(current.group);
  setHover(null); yaw = 0; vel = 0;
  current = fatte[n] || (fatte[n] = SCENE[n].costruisci()); current.nome = n; current.t0 = (performance.now() - tStart) / 1000;
  root.add(current.group); root.rotation.set(0, 0, 0);
  current.group.scale.setScalar(opts.scale || 1);
  view.cam.set(...current.cam); view.look.set(...current.look);
  if (opts.snap) { camera.position.copy(view.cam); look.copy(view.look); root.position.x = view.off; root.position.y = current.vertZ ? 0 : view.offY; root.position.z = current.vertZ ? -view.offY : 0; root.scale.setScalar(view.k); }
  renderer.shadowMap.needsUpdate = true;
  return current;
}
