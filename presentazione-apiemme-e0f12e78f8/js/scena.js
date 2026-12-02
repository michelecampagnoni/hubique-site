// Scena 3D di apertura: la pianta di una sede aziendale (esempio inventato)
// si disegna a linee, poi le pareti si estrudono in volumi chiari e si arreda.
// Lo showroom è a doppia altezza, vetrato, con luce dall'alto.
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const COL = {
  pianta: 0xa8c94a,    // linee di pianta: verde Apiemme schiarito
  spigolo: 0x9dbb45,
  muro: 0xe9e6df,
  quota: 0xd8d6cc,
  luce: 0xffe2b0,
};

// ---------- pianta (metri, impronta 30 x 18; esempio dimostrativo) ----------
// muro: [x1, z1, x2, z2, spessore, altezza, aperture [[da, a]]]
const HB = 3.6;   // altezza corrente
const HS = 6.4;   // showroom a doppia altezza
const HP = 2.2;   // recinto del patio
const MURI = [
  // perimetro sud (ingresso)
  [-15, 9, 4, 9, 0.4, HB, [[3, 5.2], [11, 15]]],
  [4, 9, 15, 9, 0.4, HS, [[3.5, 7.5]]],
  // perimetro est
  [15, 9, 15, -1, 0.4, HS, [[3, 7]]],
  [15, -1, 15, -9, 0.4, HP, []],
  // perimetro nord
  [15, -9, 4, -9, 0.4, HP, []],
  [4, -9, -15, -9, 0.4, HB, [[3, 5.5], [8.5, 10.5], [13, 15.5]]],
  // perimetro ovest
  [-15, -9, -15, 9, 0.4, HB, [[4, 6], [12, 15]]],
  // blocco servizi a ovest
  [-6, -9, -6, 9, 0.22, HB, [[7.2, 8.4], [12.6, 13.8], [15.5, 16.7]]],
  [-15, -3, -6, -3, 0.18, HB, []],
  [-15, 3, -6, 3, 0.18, HB, []],
  // uffici a nord
  [-6, -3, 4, -3, 0.2, HB, [[1.2, 2.2], [4.6, 5.6], [8, 9]]],
  [-2.67, -9, -2.67, -3, 0.18, HB, []],
  [0.67, -9, 0.67, -3, 0.18, HB, []],
  // showroom
  [4, -1, 4, 9, 0.3, HS, [[1.5, 4.5]]],
];
// vetrata della sala verso il patio (z = -1)
const VETRATA = [4.15, -1, 14.85, -1, HS];

const LOCALI = [
  ['SHOWROOM', 9.5, 4, 'sala'],
  ['RECEPTION', -1, 3.2],
  ['UFFICIO 1', -4.3, -6.2], ['UFFICIO 2', -1, -6.2], ['UFFICIO 3', 2.3, -6.2],
  ['SALA RIUNIONI', -10.5, 6], ['OPEN SPACE', -10.5, 0], ['SERVIZI', -10.5, -6],
  ['GIARDINO', 9.5, -5.2],
];

// arredi: [x, z, larghezza, profondità, altezza, tipo]  (l = legno, b = bianco, c = colore)
const ARREDI = [
  // showroom: espositori e tavoli
  [7, 2.5, 2.2, 1.2, 0.9, 'b'], [12, 2.5, 2.2, 1.2, 0.9, 'b'], [7, 6.5, 1.4, 1.4, 1.1, 'c'], [12, 6.5, 1.4, 1.4, 1.1, 'c'], [9.5, 4.5, 3, 1, 0.75, 'l'],
  // reception
  [-1, 5.5, 4, 0.9, 1.1, 'b'],
  // uffici: scrivanie
  [-4.3, -7.6, 2, 0.9, 0.75, 'l'], [-1, -7.6, 2, 0.9, 0.75, 'l'], [2.3, -7.6, 2, 0.9, 0.75, 'l'],
  // sala riunioni
  [-10.5, 6, 5, 1.6, 0.75, 'l'],
  // open space: due isole di scrivanie
  [-12.3, 0, 1.8, 3.2, 0.75, 'l'], [-8.7, 0, 1.8, 3.2, 0.75, 'l'],
  // divani e tappeti colorati
  [-3.8, 7.6, 2.6, 0.9, 0.7, 'c'], [2, 7.6, 2.6, 0.9, 0.7, 'c'],
  [9.5, 4.5, 6.4, 4.2, 0.03, 'c'], [-10.5, 0, 7, 4.4, 0.03, 'c'],
  [13.6, 1.2, 0.9, 2.6, 0.7, 'c'], [5.4, 1.2, 0.9, 2.6, 0.7, 'c'],
];
const SEDIE = [
  [-12.4, 7.3], [-10.5, 7.3], [-8.6, 7.3], [-12.4, 4.7], [-10.5, 4.7], [-8.6, 4.7],
  [-4.3, -6.6], [-1, -6.6], [2.3, -6.6],
  [-13.6, -0.8], [-13.6, 0.8], [-11, -0.8], [-11, 0.8], [-10, -0.8], [-10, 0.8], [-7.4, -0.8], [-7.4, 0.8],
  [8.2, 4.5], [10.8, 4.5], [-1, 4.4],
];

function seg(a, x1, z1, x2, z2) { a.push(x1, 0, z1, x2, 0, z2); }

// tratti pieni di un muro (fra le aperture), in coordinate lungo l'asse
function pezzi(L, gaps) {
  const out = []; let s0 = 0;
  for (const [g0, g1] of gaps) { if (g0 > s0) out.push([s0, g0]); s0 = g1; }
  if (L > s0) out.push([s0, L]);
  return out;
}

function lineeMuro(a, [x1, z1, x2, z2, t, , gaps]) {
  const lungoX = z1 === z2;
  const L = Math.abs(lungoX ? x2 - x1 : z2 - z1);
  const dir = Math.sign(lungoX ? x2 - x1 : z2 - z1);
  const P = (s, o) => lungoX ? [x1 + dir * s, z1 + o] : [x1 + o, z1 + dir * s];
  const h = t / 2;
  for (const [p0, p1] of pezzi(L, gaps)) {
    for (const o of [-h, h]) { const A = P(p0, o), B = P(p1, o); seg(a, A[0], A[1], B[0], B[1]); }
    for (const s of [p0, p1]) { const A = P(s, -h), B = P(s, h); seg(a, A[0], A[1], B[0], B[1]); }
  }
  // aperture: segno sottile della battuta
  for (const [g0, g1] of gaps) { const A = P(g0, 0), B = P(g1, 0); seg(a, A[0], A[1], B[0], B[1]); }
}

function linee(arr, color, opacity) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const l = new THREE.LineSegments(g, m);
  l.userData.n = arr.length / 3;
  return l;
}

function etichetta(testo, cls) {
  const d = document.createElement('div');
  d.className = 'et3d ' + (cls || '');
  d.textContent = testo;
  return new CSS2DObject(d);
}

const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

export function avviaScena(canvas, host) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const labels = new CSS2DRenderer();
  labels.domElement.className = 'etichette3d';
  host.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0d0e0c, 40, 100);
  renderer.toneMappingExposure = 1.4;
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 300);

  // luci: cielo tenue + sole radente caldo
  scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x2a3020, 1.35));
  const sole = new THREE.DirectionalLight(0xfff1dc, 2.2);
  sole.position.set(-18, 30, 22);
  sole.castShadow = true;
  sole.shadow.mapSize.set(1024, 1024);
  Object.assign(sole.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 90 });
  sole.shadow.bias = -0.0008;
  scene.add(sole);

  // griglia di fondo
  const grid = new THREE.GridHelper(90, 45, 0x2b3122, 0x1b1f16);
  grid.material.transparent = true; grid.material.opacity = 0.6;
  grid.position.y = -0.04;
  scene.add(grid);

  // piano di appoggio che riceve le ombre
  const terra = new THREE.Mesh(new THREE.PlaneGeometry(36, 24), new THREE.ShadowMaterial({ opacity: 0.35 }));
  terra.rotation.x = -Math.PI / 2; terra.position.y = -0.01; terra.receiveShadow = true;
  scene.add(terra);

  // pavimenti dei locali (si accendono con l'estrusione)
  const pavimenti = new THREE.Group();
  const pav = (x0, z0, x1, z1, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0),
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, transparent: true, opacity: 0 }));
    m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.01, (z0 + z1) / 2); m.receiveShadow = true;
    pavimenti.add(m);
  };
  pav(4, -1, 15, 9, 0xd9c7a4);       // showroom: rovere chiaro
  pav(-6, -3, 4, 9, 0xd6d3cb);       // reception: resina chiara
  pav(-6, -9, 4, -3, 0xcdb994);      // uffici: legno
  pav(-15, -9, -6, 9, 0xc9c5ba);     // riunioni, open space, servizi
  pav(4, -9, 15, -1, 0x6f9a3a);      // giardino: prato
  scene.add(pavimenti);

  // ---------- pianta a linee ----------
  const arr = [];
  MURI.forEach((m) => lineeMuro(arr, m));
  seg(arr, VETRATA[0], -1.05, VETRATA[2], -1.05); seg(arr, VETRATA[0], -0.95, VETRATA[2], -0.95);
  // arredo in pianta (tavoli e scrivanie)
  const rett = (x, z, w, d) => { seg(arr, x, z, x + w, z); seg(arr, x + w, z, x + w, z + d); seg(arr, x + w, z + d, x, z + d); seg(arr, x, z + d, x, z); };
  for (const [x, z, w, d] of ARREDI) rett(x - w / 2, z - d / 2, w, d);
  const pianta = linee(arr, COL.pianta, 0.95);
  pianta.position.y = 0.03;
  scene.add(pianta);

  // quote
  const q = [];
  seg(q, -15, 11, 15, 11); seg(q, -15, 10.5, -15, 11.5); seg(q, 15, 10.5, 15, 11.5);
  seg(q, 17, -9, 17, 9); seg(q, 16.5, -9, 17.5, -9); seg(q, 16.5, 9, 17.5, 9);
  const quote = linee(q, COL.quota, 0.7); quote.position.y = 0.03;
  scene.add(quote);

  // ---------- volumi ----------
  const matMuro = new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.8, metalness: 0 });
  const matRecinto = new THREE.MeshStandardMaterial({ color: 0xcfcabd, roughness: 0.9 });
  const matSpigolo = new THREE.LineBasicMaterial({ color: COL.spigolo, transparent: true, opacity: 0.55 });
  const volumi = new THREE.Group();
  const scalabili = []; // {obj, h}
  for (const [x1, z1, x2, z2, t, H, gaps] of MURI) {
    const lungoX = z1 === z2;
    const L = Math.abs(lungoX ? x2 - x1 : z2 - z1);
    const dir = Math.sign(lungoX ? x2 - x1 : z2 - z1);
    for (const [p0, p1] of pezzi(L, gaps)) {
      const len = p1 - p0, mid = (p0 + p1) / 2;
      const geo = new THREE.BoxGeometry(lungoX ? len : t, 1, lungoX ? t : len);
      geo.translate(0, 0.5, 0);
      const mesh = new THREE.Mesh(geo, H === HP ? matRecinto : matMuro);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.position.set(lungoX ? x1 + dir * mid : x1, 0, lungoX ? z1 : z1 + dir * mid);
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(geo), matSpigolo);
      mesh.add(ed);
      volumi.add(mesh);
      scalabili.push({ obj: mesh, h: H });
    }
    // architravi sopra le aperture dei muri alti
    if (H > HP) for (const [g0, g1] of gaps) {
      const len = g1 - g0, mid = (g0 + g1) / 2, hv = H - 2.6;
      const geo = new THREE.BoxGeometry(lungoX ? len : t, 1, lungoX ? t : len);
      geo.translate(0, 0.5, 0);
      const mesh = new THREE.Mesh(geo, matMuro);
      mesh.castShadow = true;
      mesh.position.set(lungoX ? x1 + dir * mid : x1, 0, lungoX ? z1 : z1 + dir * mid);
      mesh.userData.base = 2.6;
      volumi.add(mesh);
      scalabili.push({ obj: mesh, h: hv, base: 2.6 });
    }
  }
  // vetrata a tutta altezza
  const vetro = new THREE.Mesh(new THREE.BoxGeometry(VETRATA[2] - VETRATA[0], 1, 0.06).translate(0, 0.5, 0),
    new THREE.MeshStandardMaterial({ color: 0xbcd3d6, roughness: 0.1, metalness: 0.1, transparent: true, opacity: 0.22 }));
  vetro.position.set((VETRATA[0] + VETRATA[2]) / 2, 0, -1);
  volumi.add(vetro); scalabili.push({ obj: vetro, h: HS });
  // montanti della vetrata
  const mont = [];
  for (let x = VETRATA[0]; x <= VETRATA[2] + 0.01; x += (VETRATA[2] - VETRATA[0]) / 6) mont.push(x, 0, -1, x, 1, -1);
  const montanti = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(mont, 3)),
    new THREE.LineBasicMaterial({ color: 0x8a8f86, transparent: true, opacity: 0.9 }));
  volumi.add(montanti); scalabili.push({ obj: montanti, h: HS });

  // pensilina d'ingresso su due esili pilastri
  const pensilina = new THREE.Group();
  const lastra = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 3.4), matMuro);
  lastra.position.set(-7.9, HB - 0.1, 10.6); lastra.castShadow = true;
  lastra.add(new THREE.LineSegments(new THREE.EdgesGeometry(lastra.geometry), matSpigolo));
  pensilina.add(lastra);
  for (const x of [-11.4, -4.4]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, HB - 0.2, 10), new THREE.MeshStandardMaterial({ color: 0x8f8a80 }));
    p.position.set(x, (HB - 0.2) / 2, 12); p.castShadow = true; pensilina.add(p);
  }
  volumi.add(pensilina);

  // arredo: mobili colorati e alberi del giardino
  const arredo = new THREE.Group();
  const matLegno = new THREE.MeshStandardMaterial({ color: 0xc9a46e, roughness: 0.6 });
  const matBianco = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  const accenti = [0xff7a1a, 0x9cc23a, 0x4fb3d9, 0xffc23d];
  ARREDI.forEach(([x, z, w, d, h, tipo], k) => {
    const mat = tipo === 'b' ? matBianco : tipo === 'c' ? new THREE.MeshStandardMaterial({ color: accenti[k % 4], roughness: 0.55 }) : matLegno;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; arredo.add(b);
  });
  // sedute colorate attorno a tavoli e scrivanie
  const matSedia = accenti.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }));
  SEDIE.forEach(([x, z], k) => {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.75, 16), matSedia[k % 4]);
    c.position.set(x, 0.375, z); c.castShadow = true; arredo.add(c);
  });
  const matChioma = new THREE.MeshStandardMaterial({ color: 0x6f8a3a, roughness: 1, flatShading: true });
  const matTronco = new THREE.MeshStandardMaterial({ color: 0x5b4a3a });
  for (const [x, z, s] of [[7, -6.5, 1], [11.5, -4, 1.15], [13, -7.3, 0.85]]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.6 * s, 6), matTronco);
    t.position.set(x, 0.8 * s, z); t.castShadow = true;
    const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 * s, 0), matChioma);
    c.position.set(x, 2.1 * s, z); c.scale.y = 1.15; c.castShadow = true;
    arredo.add(t, c);
  }
  // vasca d'acqua nel patio
  const vasca = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 1.6), new THREE.MeshStandardMaterial({ color: 0x3e5a5e, roughness: 0.15, metalness: 0.3 }));
  vasca.position.set(7.6, 0.06, -3.1); arredo.add(vasca);
  scene.add(volumi, arredo);

  // luce dall'alto nello showroom
  const fascio = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, HS, 8.6).translate(0, HS / 2, 0),
    new THREE.MeshBasicMaterial({ color: COL.luce, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  fascio.position.set(9.5, 0, 4.2);
  fascio.rotation.z = -0.22;
  scene.add(fascio);
  const lama = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 8.6),
    new THREE.MeshBasicMaterial({ color: COL.luce, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  lama.rotation.x = -Math.PI / 2; lama.position.set(8.2, 0.05, 4.2);
  scene.add(lama);
  const luceSala = new THREE.PointLight(0xffd9a0, 0, 16, 1.6);
  luceSala.position.set(9.5, 5.2, 4);
  scene.add(luceSala);

  // etichette
  const tag = [];
  for (const [t, x, z, cls] of LOCALI) {
    const e = etichetta(t, 'locale' + (cls ? ' ' + cls : ''));
    e.position.set(x, 0.2, z); scene.add(e); tag.push(e);
  }
  const q1 = etichetta('30,00', 'quota'); q1.position.set(0, 0.05, 11.8); scene.add(q1); tag.push(q1);
  const q2 = etichetta('18,00', 'quota'); q2.position.set(18.2, 0.05, 0); scene.add(q2); tag.push(q2);
  const h1 = etichetta('h 6,40', 'quota'); h1.position.set(15.4, HS + 0.5, -1.3); scene.add(h1); tag.push(h1);
  const fasi = etichetta('PIANTA DWG', 'fase'); fasi.position.set(-15.5, 0.1, 10.8); scene.add(fasi);

  // ---------- stato e input ----------
  const stato = {
    t0: performance.now(), scroll: 0, mx: 0, my: 0, sx: 0, sy: 0,
    ridotto: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
  window.addEventListener('pointermove', (e) => {
    stato.mx = (e.clientX / innerWidth) * 2 - 1;
    stato.my = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  function dimensiona() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    labels.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', dimensiona);
  dimensiona();

  let faseTesto = '';
  function aggiorna(now) {
    const sec = (now - stato.t0) / 1000;
    const intro = stato.ridotto ? 1 : Math.min(1, sec / 6);
    const s = Math.min(1.5, stato.scroll);

    // fasi: pianta a linee, estrusione dei volumi, luce nella sala
    const disegno = smooth(intro / 0.3);
    const estr = smooth((intro - 0.3) / 0.42);
    const luce = smooth((intro - 0.68) / 0.3);

    pianta.geometry.setDrawRange(0, Math.floor(pianta.userData.n * disegno / 2) * 2);
    pianta.material.opacity = 0.95 - 0.45 * estr;
    quote.material.opacity = 0.7 * disegno;
    for (const { obj, h, base } of scalabili) {
      const k = Math.max(0.001, h * estr);
      obj.scale.y = k;
      if (base) obj.position.y = base * estr;
      obj.visible = estr > 0.002;
    }
    pensilina.visible = estr > 0.85;
    pensilina.position.y = (1 - smooth((estr - 0.85) / 0.15)) * 2;
    arredo.visible = estr > 0.5;
    arredo.scale.setScalar(Math.max(0.001, smooth((estr - 0.5) / 0.5)));
    arredo.position.set(0, 0, 0);
    pavimenti.children.forEach((m) => { m.material.opacity = 0.9 * estr; });
    fascio.material.opacity = 0.11 * luce;
    lama.material.opacity = 0.28 * luce;
    luceSala.intensity = 22 * luce;
    sole.intensity = 1.5 + 1.3 * estr;

    const nuova = luce > 0.5 ? 'VOLUMI E LUCE' : estr > 0.15 ? 'ESTRUSIONE 3D' : 'PIANTA DWG';
    if (nuova !== faseTesto) { faseTesto = nuova; fasi.element.textContent = nuova; }

    // camera: dall'alto (pianta) a vista prospettica (volumi)
    stato.sx += (stato.mx - stato.sx) * 0.04;
    stato.sy += (stato.my - stato.sy) * 0.04;
    const aspect = camera.aspect;
    const verticale = aspect < 1;
    const fov = verticale ? 52 : 36;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const R = (verticale ? 92 : aspect < 1.5 ? 74 : 62) * (1 - 0.08 * smooth(s));
    scene.fog.near = R * 0.8; scene.fog.far = R * 2;
    const polar = lerp(0.1, 1.02, estr) - stato.sy * 0.08 - 0.12 * smooth(s);
    const az = 2.35 + (stato.ridotto ? 0 : sec * 0.03) + stato.sx * 0.3 + s * 0.6;
    const cy = 2.2 * estr;
    camera.position.set(
      R * Math.sin(polar) * Math.sin(az),
      cy + R * Math.cos(polar),
      R * Math.sin(polar) * Math.cos(az)
    );
    // su schermi larghi l'edificio sta a destra del testo; in verticale sta in alto
    const off = aspect > 1.2 ? (aspect < 1.5 ? -19 : -14) * (1 - smooth(s)) : 0;
    const right = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az));
    const target = new THREE.Vector3(0, cy, 0).addScaledVector(right, off);
    if (aspect <= 1.2) target.y -= (verticale ? 15 : 4) * (1 - smooth(s));
    camera.lookAt(target);

    // etichette: solo sulla prima slide
    const etOp = Math.max(0, 1 - s * 2.2) * smooth((intro - 0.15) / 0.2);
    labels.domElement.style.opacity = etOp.toFixed(3);
    labels.domElement.style.visibility = etOp < 0.01 ? 'hidden' : 'visible';
  }

  let ultimo = 0;
  function ciclo(now) {
    requestAnimationFrame(ciclo);
    if (document.hidden) return;
    if (stato.scroll > 1.2 && now - ultimo < 32) return;
    ultimo = now;
    aggiorna(now);
    renderer.render(scene, camera);
    if (stato.scroll < 1) labels.render(scene, camera);
  }
  requestAnimationFrame(ciclo);

  return {
    setScroll(v) { stato.scroll = v; },
  };
}
