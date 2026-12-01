// Motore 3D della presentazione «Hubique per Possible Studio» · Possible Studio (three r186, locale in vendor/).
// Un solo renderer trasparente sopra il fondo chiaro; ogni slide chiede una scena per nome.
// Il mouse inclina la scena, il trascinamento la gira, il passaggio accende gli oggetti.
import * as THREE from 'three';

const IND = 0x432385, IND2 = 0x8d8d95, RED = 0xf80956, WHITE = 0xffffff;
const FONT = '"Chakra Petch", -apple-system, sans-serif';
const SYS = {
  strutture: { c: 0x432385, t: 'STRUTTURE', d: 'Pilastri, travi, solai: stato di fatto, quadri fessurativi, interventi.' },
  incendi: { c: 0xf80956, t: 'PREVENZIONE INCENDI', d: 'Compartimentazioni, porte REI, vie di esodo, presidi e impianti antincendio.' },
  cantiere: { c: 0xe0a21b, t: 'SICUREZZA CANTIERE', d: 'Ponteggi, parapetti, aree di lavoro, POS e prescrizioni del coordinatore.' },
  edificio: { c: 0x2f86b8, t: 'ARCHITETTURA E VINCOLI', d: 'Coperture, facciate, finiture, aspetti di interesse della Soprintendenza.' },
};
export const SISTEMI = Object.keys(SYS);

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xffffff, 0xdcdcd6, 2.4));
const sun = new THREE.DirectionalLight(0xffffff, 1.7); sun.position.set(6, 10, 7); scene.add(sun);
const root = new THREE.Group(); scene.add(root);
let current = null;

// ---------- utilità ----------
const white = new THREE.Color(WHITE);
const pale = (c, k = .6) => new THREE.Color(c).lerp(white, k);
function lines(geo, color = IND, opacity = .5) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function glassBox(w, h, d, { opacity = .35, edge = .45, color = WHITE, ecolor = IND } = {}) {
  const g = new THREE.Group(); const geo = new THREE.BoxGeometry(w, h, d);
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: .25, metalness: 0, depthWrite: false })));
  g.add(lines(geo, ecolor, edge)); return g;
}
function solid(geo, color = 0xf5f6f7, { rough = .45, metal = .1, emissive = 0 } = {}) {
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive }));
}
function texCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function label(text, { w = 2, h = .28, color = '#432385', size = 70, weight = 700, sub = null } = {}) {
  const t = texCanvas(Math.round(512 * w / h * .5), 256, (x, W, H) => {
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${weight} ${size * 2}px ${FONT}`; x.fillText(text, W / 2, sub ? H * .36 : H / 2);
    if (sub) { x.font = `600 ${size * .55}px ${FONT}`; x.fillStyle = '#8d8d95'; x.fillText(sub, W / 2, H * .74); }
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
const softTex = texCanvas(256, 256, (x, W) => {
  const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  g.addColorStop(0, 'rgba(67,35,133,.22)'); g.addColorStop(.55, 'rgba(67,35,133,.07)'); g.addColorStop(1, 'rgba(67,35,133,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, W);
});
const glowTex = texCanvas(128, 128, (x, W) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, W);
});
function shadowDisc(r = 5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
function circle(r, color = IND, opacity = .25, seg = 128, arc = Math.PI * 2, a0 = 0) {
  const p = []; for (let i = 0; i <= seg; i++) { const a = a0 + arc * i / seg; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function hudRings(rs = [4.2, 5.1, 6.0]) {
  const g = new THREE.Group();
  rs.forEach((r, i) => g.add(circle(r, IND, .16 - i * .03)));
  const arcs = new THREE.Group();
  [[rs[1], .9, 0], [rs[1], .5, 2.6], [rs[2], .35, 4.4]].forEach(([r, a, a0]) => arcs.add(circle(r, RED, .7, 32, a, a0)));
  const ticks = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r0 = rs[0] - (i % 6 ? .06 : .16); ticks.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * rs[0], 0, Math.sin(a) * rs[0]); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
  g.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: IND, transparent: true, opacity: .25 })));
  g.add(arcs); g.userData.arcs = arcs; return g;
}
// percorso a spezzata, parametrizzato sulla lunghezza (getPoint = getPointAt)
class Poly extends THREE.Curve {
  constructor(pts) {
    super(); this.p = pts.map(a => new THREE.Vector3(...a)); this.L = [0];
    for (let i = 1; i < this.p.length; i++) this.L.push(this.L[i - 1] + this.p[i].distanceTo(this.p[i - 1]));
    this.len = this.L[this.L.length - 1];
  }
  getPoint(t, out = new THREE.Vector3()) {
    const d = Math.min(Math.max(t, 0), 1) * this.len; let i = 1; while (i < this.L.length - 1 && this.L[i] < d) i++;
    const k = (d - this.L[i - 1]) / ((this.L[i] - this.L[i - 1]) || 1); return out.lerpVectors(this.p[i - 1], this.p[i], k);
  }
}
const dummy = new THREE.Object3D();
const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });

// ---------- scena 1: edificio in sopralluogo, i punti di ispezione diventano righe del foglio visita ----------
const S = {};
const hexs = c => '#' + c.toString(16).padStart(6, '0');
const PUNTI = [
  { k: 'strutture', p: [-1.0, .55, 1.8], a: 'Pilastro P12 · piano terra', b: 'Fessura capillare: da monitorare', e: 'OSSERV.', d: '«Pilastro P12, piano terra: fessura capillare sul lato nord, da monitorare, foto due.»' },
  { k: 'incendi', p: [.6, 1.75, 0], a: 'Porta REI · vano scala B', b: 'Non si richiude: chiudiporta', e: 'NON CONF.', d: '«Porta REI del vano scala B: non si richiude da sola, chiudiporta da sostituire.»' },
  { k: 'incendi', p: [2.45, .4, -1.2], a: 'Estintore n. 4 · ingresso', b: 'Controllo semestrale scaduto', e: 'NON CONF.', d: '«Estintore numero quattro all\'ingresso: controllo periodico scaduto.»' },
  { k: 'cantiere', p: [3.35, 2.2, .9], a: 'Ponteggio · lato sud', b: 'Parapetto al 3° impalcato', e: 'PRESCR.', d: '«Ponteggio lato sud: integrare il parapetto al terzo impalcato prima della ripresa.»' },
  { k: 'edificio', p: [-1.6, 3.72, -.5], a: 'Copertura · lattoneria', b: 'Scossaline da verificare', e: 'OSSERV.', d: '«In copertura le scossaline sul lato est sono da verificare, foto cinque e sei.»' },
  { k: 'strutture', p: [-2.2, 2.45, .5], a: 'Solaio · piano secondo', b: 'Nessuna anomalia rilevata', e: 'CONFORME', d: '«Solaio del secondo piano: nessuna anomalia.»' },
];
function foglioTex() {
  const c = document.createElement('canvas'); c.width = 640; c.height = 860; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  t.disegna = (n, att) => {
    const W = 640, H = 860; x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.98)'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 20); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(67,35,133,.45)'; x.stroke();
    x.fillStyle = '#432385'; x.beginPath(); x.roundRect(6, 6, W - 12, 118, [20, 20, 0, 0]); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `700 34px ${FONT}`; x.fillText('FOGLIO VISITA', 36, 46); x.font = `600 23px ${FONT}`; x.fillText('BOZZA DA RIVEDERE IN UFFICIO', 36, 90);
    x.fillStyle = '#f80956'; x.fillRect(W - 70, 36, 18, 18);
    x.fillStyle = '#252728'; x.font = `700 30px ${FONT}`; x.fillText('Sopralluogo · edificio di esempio', 36, 160);
    x.fillStyle = '#8d8d95'; x.font = `600 20px ${FONT}`; x.fillText('DETTATO SUL POSTO · FOTO COLLEGATE AI PUNTI', 36, 194);
    for (let i = 0; i < PUNTI.length; i++) {
      const P = PUNTI[i], y = 226 + i * 98, col = hexs(SYS[P.k].c), on = i < n;
      if (i === att && on) { x.fillStyle = 'rgba(248,9,86,.07)'; x.fillRect(20, y - 6, W - 40, 92); x.fillStyle = '#f80956'; x.fillRect(20, y - 6, 5, 92); }
      x.fillStyle = on ? col : '#e6e6ea'; x.beginPath(); x.arc(58, y + 38, 20, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.font = `700 22px ${FONT}`; x.textAlign = 'center'; x.fillText(String(i + 1), 58, y + 39); x.textAlign = 'left';
      if (on) {
        x.fillStyle = '#252728'; x.font = `700 23px ${FONT}`; x.fillText(P.a, 94, y + 22);
        x.fillStyle = '#3d4044'; x.font = `500 21px ${FONT}`; x.fillText(P.b, 94, y + 54);
        x.font = `700 17px ${FONT}`; const w = x.measureText(P.e).width + 20, ec = P.e === 'CONFORME' ? '#1f8a4c' : P.e === 'NON CONF.' ? '#f80956' : P.e === 'PRESCR.' ? '#b7790f' : '#432385';
        x.strokeStyle = ec; x.lineWidth = 2; x.strokeRect(W - 40 - w, y + 8, w, 30); x.fillStyle = ec; x.fillText(P.e, W - 30 - w, y + 24);
        x.fillStyle = '#ececf0'; x.fillRect(W - 40 - 54, y + 46, 54, 34); x.fillStyle = '#8d8d95'; x.font = `600 14px ${FONT}`; x.fillText('FOTO', W - 88, y + 64);
      } else { x.fillStyle = '#efeff2'; x.fillRect(94, y + 14, 300, 16); x.fillRect(94, y + 46, 220, 14); }
      x.fillStyle = 'rgba(67,35,133,.12)'; x.fillRect(36, y + 88, W - 72, 2);
    }
    x.fillStyle = '#8d8d95'; x.font = `600 19px ${FONT}`; x.fillText('L\'ULTIMA PAROLA RESTA AL TECNICO', 36, H - 40);
    t.needsUpdate = true;
  };
  return t;
}
S.edificio = () => {
  const g = new THREE.Group(), pick = [], parts = {}; SISTEMI.forEach(k => parts[k] = []);
  const Y0 = -1.6, FH = 1.2, NF = 3, XS = [-3, -1, 1, 3], ZS = [-1.8, 1.8], W = 6, D = 3.6;
  const bld = new THREE.Group(); bld.position.x = -1.5; g.add(bld);
  // solai e copertura
  for (let f = 0; f <= NF; f++) { const s = glassBox(W + .3, .07, D + .3, { opacity: f === 0 ? .7 : .3, edge: .5 }); s.position.y = Y0 + f * FH; bld.add(s); }
  // telaio in acciaio: pilastri e travi
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dbe2, metalness: .6, roughness: .3 });
  XS.forEach(xx => ZS.forEach(zz => { const c = new THREE.Mesh(new THREE.BoxGeometry(.12, FH * NF, .12), steel); c.position.set(xx, Y0 + FH * NF / 2, zz); bld.add(c); }));
  for (let f = 1; f <= NF; f++) {
    ZS.forEach(zz => { const b = new THREE.Mesh(new THREE.BoxGeometry(W, .1, .1), steel); b.position.set(0, Y0 + f * FH - .07, zz); bld.add(b); });
    XS.forEach(xx => { const b = new THREE.Mesh(new THREE.BoxGeometry(.1, .1, D), steel); b.position.set(xx, Y0 + f * FH - .07, 0); bld.add(b); });
  }
  // controventi a croce sul fondo
  const cv = []; for (let f = 0; f < NF; f++) { const y0 = Y0 + f * FH, y1 = y0 + FH; cv.push(-3, y0, -1.8, -1, y1, -1.8, -3, y1, -1.8, -1, y0, -1.8, 1, y0, -1.8, 3, y1, -1.8, 1, y1, -1.8, 3, y0, -1.8); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cv, 3)); bld.add(new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: IND, transparent: true, opacity: .35 })));
  // vano scala
  const sc = glassBox(1.1, FH * NF + .4, 1.1, { opacity: .25, edge: .55, ecolor: IND }); sc.position.set(1.9, Y0 + (FH * NF + .4) / 2, -.9); bld.add(sc);
  // tramezzi e porta REI al primo piano
  const tr = glassBox(.06, FH - .1, 1.6, { opacity: .3, edge: .35 }); tr.position.set(.6, Y0 + FH + (FH - .1) / 2, -.4); bld.add(tr);
  const porta = solid(new THREE.BoxGeometry(.07, .8, .5), 0xf80956, { rough: .5 }); porta.position.set(.6, Y0 + FH + .42, .65); bld.add(porta); parts.incendi.push(porta);
  const est = solid(new THREE.CylinderGeometry(.07, .07, .32, 16), 0xf80956, { rough: .4 }); est.position.set(2.45, Y0 + .2, -1.5); bld.add(est); parts.incendi.push(est);
  // ponteggio sul lato sud-est
  const pv = [], PX = [2.4, 3.0, 3.6], PZ = 2.15;
  for (const px of PX) pv.push(px, Y0, PZ, px, Y0 + FH * NF + .5, PZ, px, Y0, PZ + .55, px, Y0 + FH * NF + .5, PZ + .55);
  for (let f = 1; f <= NF; f++) { const y = Y0 + f * FH; pv.push(2.4, y, PZ + .55, 3.6, y, PZ + .55, 2.4, y + .45, PZ + .55, 3.6, y + .45, PZ + .55, 2.4, y, PZ, 3.6, y, PZ); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3));
  const pont = new THREE.LineSegments(pg, new THREE.LineBasicMaterial({ color: SYS.cantiere.c, transparent: true, opacity: .8 })); bld.add(pont);
  // parapetto in copertura
  const par = glassBox(W + .3, .25, D + .3, { opacity: .08, edge: .3 }); par.position.y = Y0 + FH * NF + .16; bld.add(par);
  const base = new THREE.Group(); base.position.y = Y0 - .04; base.add(shadowDisc(5.4)); const rings = hudRings([4.4, 5.2, 6.0]); base.add(rings); bld.add(base);

  // punti di ispezione
  const pins = PUNTI.map((P, i) => {
    const col = SYS[P.k].c, pin = new THREE.Group(); pin.position.set(P.p[0], Y0 + P.p[1], P.p[2]);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.11, 20, 14), new THREE.MeshBasicMaterial({ color: col })); pin.add(core);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: glowTex, color: col, transparent: true, depthWrite: false, opacity: .5 })); pin.add(halo);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.2, .014, 6, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true })); pin.add(ring);
    const num = label(String(i + 1), { w: .3, h: .3, color: hexs(col), size: 90 }); num.position.set(0, .3, 0); pin.add(num);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), pickMat); pin.add(hit);
    pin.userData = { i, k: P.k, halo, ring, core }; bld.add(pin); pick.push(pin); parts[P.k].push(pin); return pin;
  });
  // il foglio visita che si compila
  const tex = foglioTex(); tex.disegna(0, -1);
  const doc = new THREE.Group(); const face = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.49), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 4.1), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: .8 })); sh.position.set(.08, -.12, -.1);
  doc.add(sh, face); doc.position.set(4.45, .95, -.6); doc.rotation.y = .12; doc.scale.setScalar(1.2); g.add(doc);
  doc.userData.tip = '<b>IL FOGLIO VISITA</b>Ogni punto dettato sul posto diventa una riga, con la sua foto e l\'esito. In ufficio si rilegge, si corregge e si firma.'; pick.push(doc);
  // filo dal punto attivo alla sua riga
  const filoGeo = new THREE.BufferGeometry(); filoGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6), 3));
  const filo = new THREE.Line(filoGeo, new THREE.LineBasicMaterial({ color: RED, transparent: true, opacity: .85 })); filo.frustumCulled = false; g.add(filo);
  const bead = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: RED })); g.add(bead);
  g.position.y = -.25; g.rotation.y = -.42;

  let att = 0, scritti = 0, forced = null, hovPin = null, lastSwitch = -9, catSel = null;
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  const rigaPos = i => { const v = new THREE.Vector3(-1.05, 3.49 / 2 - (226 + i * 98 + 38) / 860 * 3.49, .02); return doc.localToWorld(v); };
  const api = {
    group: g, pick, cam: [5.2, 3.6, 14.2], look: [.4, .5, 0],
    set(sys) { catSel = sys; forced = sys; if (sys) { const j = PUNTI.findIndex(P => P.k === sys); if (j >= 0) { att = j; scritti = Math.max(scritti, j + 1); tex.disegna(scritti, att); } } },
    update(t, dt) {
      if (hovPin == null && !forced && t - lastSwitch > 2.6) { lastSwitch = t; att = scritti < PUNTI.length ? scritti : (att + 1) % PUNTI.length; scritti = Math.max(scritti, att + 1); tex.disegna(scritti, att); if (api.onSys) api.onSys(PUNTI[att].k); }
      if (forced) lastSwitch = t;
      pins.forEach((p, i) => {
        const u = p.userData, on = i === att, cat = !catSel || u.k === catSel, k = on ? 1 : cat ? .55 : .2;
        u.halo.material.opacity = k * (.45 + .25 * Math.sin(t * 4 + i)); u.halo.lookAt(camera.position);
        u.ring.scale.setScalar(on ? 1 + (t * 1.2 % 1) * 1.4 : 1); u.ring.material.opacity = on ? 1 - (t * 1.2 % 1) : k * .6; u.ring.lookAt(camera.position);
        u.core.scale.setScalar(on ? 1.35 : 1); p.children[3].lookAt(camera.position);
      });
      porta.material.emissive.setRGB(att === 1 ? .35 : 0, 0, att === 1 ? .1 : 0);
      pont.material.opacity = att === 3 ? 1 : .55;
      g.updateMatrixWorld(); pins[att].getWorldPosition(A); B.copy(rigaPos(att)); g.worldToLocal(A); g.worldToLocal(B);
      const pa = filoGeo.attributes.position; pa.setXYZ(0, A.x, A.y, A.z); pa.setXYZ(1, B.x, B.y, B.z); pa.needsUpdate = true;
      bead.position.lerpVectors(A, B, (t * .9) % 1);
      doc.position.y = .95 + Math.sin(t * .9) * .05; rings.userData.arcs.rotation.y = t * .12; g.rotation.y = -.42 + Math.sin(t * .22) * .1;
    },
    hover(o) {
      if (o && o.userData.i != null) { hovPin = o.userData.i; att = hovPin; scritti = Math.max(scritti, att + 1); tex.disegna(scritti, att); if (api.onSys) api.onSys(o.userData.k); const P = PUNTI[att];
        return `<b>${SYS[P.k].t} · PUNTO ${att + 1}</b>${P.d}<br><span style="color:#8d8d95">Diventa la riga ${att + 1} del foglio visita, con foto ed esito da confermare.</span>`; }
      hovPin = null; return o ? o.userData.tip : null;
    },
  };
  return api;
};
S.finale = () => S.edificio();

// ---------- scena 2: allegati → modello → pratica compilata da verificare ----------
function cartaTex(tit, sub, col) {
  return texCanvas(420, 300, (x, W, H) => {
    x.fillStyle = 'rgba(255,255,255,.98)'; x.beginPath(); x.roundRect(5, 5, W - 10, H - 10, 18); x.fill(); x.lineWidth = 3; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.fillRect(5, 30, 10, H - 60);
    x.fillStyle = '#252728'; x.textBaseline = 'middle'; x.font = `700 36px ${FONT}`; x.fillText(tit, 40, 70);
    x.fillStyle = '#8d8d95'; x.font = `600 22px ${FONT}`; x.fillText(sub, 40, 112);
    x.fillStyle = '#efeff2'; for (let i = 0; i < 4; i++) x.fillRect(40, 156 + i * 30, i === 3 ? 180 : 330, 12);
  });
}
function modelloTex() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 820; const x = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const CAMPI = [['Committente', 'Società di esempio S.p.A.'], ['Sito', 'Sede 07 · magazzino'], ['Attività', 'Deposito, cat. B'], ['Superficie', '2.480 m²'], ['Ultimo rinnovo', '14/03/2022'], ['Tecnico', 'da assegnare']];
  t.disegna = n => {
    const W = 600, H = 820; x.clearRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.98)'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 20); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(67,35,133,.45)'; x.stroke();
    x.fillStyle = '#252728'; x.beginPath(); x.roundRect(6, 6, W - 12, 110, [20, 20, 0, 0]); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `700 32px ${FONT}`; x.fillText('IL VOSTRO MODELLO', 36, 44); x.font = `600 21px ${FONT}`; x.fillStyle = '#c9c9d2'; x.fillText('CAMPI PROPOSTI DAGLI ALLEGATI', 36, 84);
    CAMPI.forEach(([a, b], i) => { const y = 160 + i * 98, on = i < n;
      x.fillStyle = '#8d8d95'; x.font = `600 19px ${FONT}`; x.fillText(a.toUpperCase(), 36, y);
      x.strokeStyle = on ? '#432385' : '#dcdce2'; x.lineWidth = 2; x.strokeRect(36, y + 18, W - 72, 46);
      if (on) { x.fillStyle = '#252728'; x.font = `600 24px ${FONT}`; x.fillText(b, 52, y + 42); x.fillStyle = '#432385'; x.beginPath(); x.arc(W - 62, y + 41, 8, 0, 7); x.fill(); } });
    t.needsUpdate = true;
  };
  return t;
}
function tagTex(t, c) {
  const col = '#' + c.toString(16).padStart(6, '0');
  return texCanvas(560, 150, (x, W, H) => {
    x.fillStyle = 'rgba(255,255,255,.97)'; x.beginPath(); x.roundRect(5, 5, W - 10, H - 10, 18); x.fill(); x.lineWidth = 3; x.strokeStyle = col; x.stroke();
    x.fillStyle = col; x.fillRect(5, 28, 12, H - 56);
    x.fillStyle = '#252728'; x.textBaseline = 'middle'; let fs = 54; x.font = `700 ${fs}px ${FONT}`; while (x.measureText(t).width > W - 70) { fs -= 2; x.font = `700 ${fs}px ${FONT}`; } x.textAlign = 'center'; x.fillText(t, W / 2 + 6, H / 2 + 3);
  });
}
S.pratica = () => {
  const g = new THREE.Group(), pick = [];
  const ALL = [
    ['VISURA', 'camerale', IND, 'Ragione sociale, sede, attività: proposti nei campi del modello.'],
    ['PLANIMETRIA', 'PDF o DWG', 0x2f86b8, 'Superfici e destinazioni d\'uso lette dove possibile, da verificare.'],
    ['REGISTRO', 'dei controlli', 0xe0a21b, 'Date dei controlli periodici e presidi: controllate contro le scadenze.'],
    ['CERTIFICAZIONI', 'e dichiarazioni', RED, 'Presenti, mancanti o scadute: segnalate prima che la pratica parta.'],
    ['PRATICA', 'precedente', IND2, 'Numeri, date e dati già noti ripresi dalla pratica dell\'anno prima.'],
  ];
  const carte = ALL.map((a, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.07), new THREE.MeshBasicMaterial({ map: cartaTex(a[0], a[1], hexs(a[2])), transparent: true }));
    m.position.set(-3.6 + (i % 2) * .25, 2.1 - i * 1.02, -.1 * i); m.rotation.y = .28; m.userData.tip = `<b>${a[0]} ${a[1].toUpperCase()}</b>${a[3]}`; g.add(m); pick.push(m); return m;
  });
  const mt = modelloTex(); mt.disegna(0);
  const mod = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 3.14), new THREE.MeshBasicMaterial({ map: mt, transparent: true })); mod.position.set(-.2, .2, .2);
  mod.userData.tip = '<b>IL VOSTRO MODELLO</b>Il modulo che usate già, con i campi proposti dagli allegati. Ogni dato mostra da quale documento arriva.'; g.add(mod); pick.push(mod);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.8), new THREE.MeshBasicMaterial({ transparent: true, map: texCanvas(600, 800, (x, W, H) => {
    x.fillStyle = 'rgba(255,255,255,.98)'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 20); x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(67,35,133,.45)'; x.stroke();
    x.fillStyle = '#432385'; x.beginPath(); x.roundRect(6, 6, W - 12, 110, [20, 20, 0, 0]); x.fill();
    x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.font = `700 32px ${FONT}`; x.fillText('PRATICA', 36, 44); x.font = `600 21px ${FONT}`; x.fillText('BOZZA DA VERIFICARE', 36, 84);
    [['Dati anagrafici', 'ok'], ['Superfici e attività', 'ok'], ['Registro controlli', 'ok'], ['Dichiarazione impianto', '!'], ['Certificazione porta REI', '!'], ['Firma del tecnico', '·']].forEach(([a, s], i) => { const y = 170 + i * 74;
      x.fillStyle = s === 'ok' ? '#1f8a4c' : s === '!' ? '#f80956' : '#8d8d95'; x.beginPath(); x.arc(52, y, 16, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = `700 20px ${FONT}`; x.textAlign = 'center'; x.fillText(s === 'ok' ? '✓' : s, 52, y + 1); x.textAlign = 'left';
      x.fillStyle = '#252728'; x.font = `600 25px ${FONT}`; x.fillText(a, 86, y); x.fillStyle = 'rgba(67,35,133,.12)'; x.fillRect(36, y + 34, W - 72, 2); });
    x.fillStyle = '#f80956'; x.font = `700 22px ${FONT}`; x.fillText('2 DOCUMENTI DA RICHIEDERE', 36, H - 60);
  }) }));
  out.position.set(3.2, .5, .1); out.rotation.y = -.25; out.userData.tip = '<b>LA PRATICA, DA VERIFICARE</b>Compilata sul vostro modello, con i documenti mancanti o scaduti in evidenza. Parte solo dopo la verifica e la firma del tecnico.'; g.add(out); pick.push(out);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .59), new THREE.MeshBasicMaterial({ map: tagTex('SCADENZA 14/03/2027', RED), transparent: true, depthWrite: false })); tag.position.set(3.3, -1.35, .4); tag.rotation.y = -.25;
  tag.userData.tip = '<b>SCADENZE</b>Ogni pratica porta con sé le sue scadenze: rinnovi, controlli, documenti da aggiornare, con promemoria per tempo.'; g.add(tag); pick.push(tag);
  // flussi carte → modello → pratica
  const flussi = carte.map((c, i) => {
    const a = c.position.clone().add(new THREE.Vector3(.72, 0, .1)), b = new THREE.Vector3(-1.35, .2 + 1.2 - i * .6, .2);
    const curve = new THREE.CubicBezierCurve3(a, a.clone().add(new THREE.Vector3(.6, 0, .2)), b.clone().add(new THREE.Vector3(-.6, 0, .2)), b);
    const geo = new THREE.TubeGeometry(curve, 40, .012, 6, false), mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: IND, transparent: true, opacity: .5 })); geo.setDrawRange(0, 0); g.add(mesh);
    const bead = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: ALL[i][2] })); bead.visible = false; g.add(bead);
    return { curve, geo, bead, tot: geo.index.count };
  });
  const c2 = new THREE.CubicBezierCurve3(new THREE.Vector3(.95, .2, .2), new THREE.Vector3(1.5, .2, .3), new THREE.Vector3(1.6, .5, .3), new THREE.Vector3(2.15, .5, .2));
  const g2 = new THREE.TubeGeometry(c2, 30, .02, 6, false), m2 = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ color: RED, transparent: true, opacity: .8 })); g2.setDrawRange(0, 0); g.add(m2);
  const b2 = new THREE.Mesh(new THREE.SphereGeometry(.06, 10, 8), new THREE.MeshBasicMaterial({ color: RED })); g.add(b2);
  const base = new THREE.Group(); base.position.y = -1.9; base.add(shadowDisc(5)); g.add(base);
  g.position.y = -.1;
  let t0 = 0, lastT = 0, campi = -1; const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3);
  return {
    group: g, pick, cam: [1.2, 1.4, 13.5], look: [0, .2, 0],
    update(t) {
      lastT = t; const T = t - t0;
      carte.forEach((c, i) => { const k = ease((T - i * .15) / .6); c.material.opacity = k; c.position.y = 2.1 - i * 1.02 + Math.sin(t + i) * .03; });
      flussi.forEach((f, i) => { const k = ease((T - .8 - i * .2) / .8); f.geo.setDrawRange(0, Math.floor(f.tot * k / 3) * 3); f.bead.visible = k >= 1; if (k >= 1) f.curve.getPoint((t * .5 + i * .2) % 1, f.bead.position); });
      const n = Math.max(0, Math.min(6, Math.floor((T - 1.6) / .45))); if (n !== campi) { campi = n; mt.disegna(n); }
      const k2 = ease((T - 4.4) / .6); g2.setDrawRange(0, Math.floor(g2.index.count * k2 / 3) * 3); b2.visible = k2 >= 1; if (k2 >= 1) c2.getPoint((t * .6) % 1, b2.position);
      const k3 = ease((T - 4.8) / .8); out.material.opacity = k3; out.visible = k3 > .01; tag.material.opacity = ease((T - 5.4) / .6); tag.position.y = -1.35 + Math.sin(t * 1.3) * .03;
    },
    hover(o) { return o ? o.userData.tip : null; },
    click() { t0 = lastT; campi = -1; },
  };
};

// fondo leggero per le slide con le schermate: punti e griglia che respirano
S.ambient = () => {
  const g = new THREE.Group(); const n = 260, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 26; p[i * 3 + 1] = (Math.random() - .5) * 14; p[i * 3 + 2] = (Math.random() - .8) * 14; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: IND, size: .045, transparent: true, opacity: .35, depthWrite: false })); g.add(dots);
  return { group: g, pick: [], cam: [0, 0, 12], look: [0, 0, 0], update(t) { dots.rotation.y = t * .015; dots.position.y = Math.sin(t * .3) * .15; } };
};

// ---------- ciclo, mouse, passaggio ----------
const ray = new THREE.Raycaster(); const mouse = new THREE.Vector2(9, 9);
let mx = 0, my = 0, drag = false, lastX = 0, vel = 0, yaw = 0, moved = 0, hovered = null;
const tip = document.getElementById('tip');
const tStart = performance.now(); let last = performance.now();
const view = { cam: new THREE.Vector3(0, 0, 12), look: new THREE.Vector3(), off: 0, offWanted: 0, offY: 0, k: 1, kn: .72 };
let centro = null; // schermi stretti: la tela è centrata sulla finestra della scena
const look = new THREE.Vector3();

function layout() {
  const w = innerWidth, h = innerHeight, wide = w / h > 1.15 && w > 900;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = wide ? 34 : 46;
  const su = !wide && centro !== null;
  camera.updateProjectionMatrix();
  view.off = wide ? view.offWanted : 0; view.offY = wide || su ? 0 : -2.3; view.k = wide ? 1 : view.kn;
}
addEventListener('resize', layout);

addEventListener('pointermove', e => {
  mx = e.clientX / innerWidth * 2 - 1; my = -(e.clientY / innerHeight) * 2 + 1; mouse.set(mx, my);
  if (drag) { const dx = e.clientX - lastX; vel = dx * .004; yaw += vel; moved += Math.abs(dx); }
  lastX = e.clientX;
  tip.style.left = Math.min(e.clientX + 18, innerWidth - 340) + 'px'; tip.style.top = (e.clientY + 16) + 'px';
});
addEventListener('pointerdown', e => { if (e.target !== canvas && !e.target.closest('.slide') ) return; if (e.target.closest('button,a,.scr,.prob,.tile')) return; drag = true; moved = 0; lastX = e.clientX; });
addEventListener('pointercancel', () => { drag = false; });
addEventListener('pointerup', () => { if (drag && moved < 6 && current && current.click) current.click(hovered); drag = false; });
document.addEventListener('pointerleave', () => mouse.set(9, 9));

function pickLoop() {
  if (!current || !current.pick.length || mouse.x > 2 || document.body.classList.contains('no3d')) { setHover(null); return; }
  ray.setFromCamera(mouse, camera);
  const hits = ray.intersectObjects(current.pick, true);
  let o = hits.length ? hits[0].object : null;
  while (o && !current.pick.includes(o)) o = o.parent;
  setHover(o);
}
function setHover(o) {
  if (o === hovered) return; hovered = o;
  const html = current && current.hover ? current.hover(o) : null;
  if (html) { tip.innerHTML = html; tip.classList.add('on'); } else tip.classList.remove('on');
  document.body.style.cursor = o ? 'pointer' : '';
}

let running = true;
function frame() {
  const now = performance.now(); const dt = Math.min(.05, (now - last) / 1000); last = now; const t = (now - tStart) / 1000;
  if (!drag) { yaw += vel; vel *= .93; }
  root.rotation.y += ((yaw + mx * .32) - root.rotation.y) * .05;
  root.rotation.x += ((-my * .07) - root.rotation.x) * .05;
  root.position.x += (view.off - root.position.x) * .06; root.position.y += (view.offY - root.position.y) * .06;
  const rk = root.scale.x + (view.k - root.scale.x) * .06; root.scale.setScalar(rk);
  camera.position.lerp(view.cam, .05); look.lerp(view.look, .05); camera.lookAt(look);
  if (current) current.update(t - current.t0, dt);
  pickLoop();
  renderer.render(scene, camera);
}
renderer.setAnimationLoop(frame);
document.addEventListener('visibilitychange', () => { const p = document.hidden; if (p === !running) return; running = !p; renderer.setAnimationLoop(p ? null : frame); last = performance.now(); });

function dispose(obj) {
  obj.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = o.material; if (m.map && m.map !== softTex && m.map !== glowTex) m.map.dispose(); if (m !== pickMat) m.dispose(); } });
}
export function mostra(nome, opts = {}) {
  view.offWanted = opts.offsetX || 0; view.kn = opts.kn || .72; layout();
  if (current && current.nome === nome) return current;
  if (current) { root.remove(current.group); dispose(current.group); }
  setHover(null); yaw = 0; vel = 0;
  current = (S[nome] || S.ambient)(opts); current.nome = nome; current.t0 = (performance.now() - tStart) / 1000;
  root.add(current.group); root.rotation.set(0, 0, 0);
  const sc = opts.scale || 1; current.group.scale.multiplyScalar(sc);
  view.cam.set(...current.cam); view.look.set(...current.look);
  if (opts.snap) { camera.position.copy(view.cam); look.copy(view.look); root.position.x = view.off; root.position.y = view.offY; root.scale.setScalar(view.k); }
  return current;
}
export function centra3d(y) { centro = y; layout(); }
export function evidenzia(sys) { if (current && current.set) current.set(sys); }
export function suSistema(cb) { if (current) current.onSys = cb; }
export { SYS };
