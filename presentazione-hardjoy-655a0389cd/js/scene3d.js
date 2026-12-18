// Motore 3D della presentazione per Hard Joy Fitness (three r186, locale in vendor/).
// Un solo renderer trasparente sopra il fondo scuro; ogni slide chiede una scena per nome.
// Il mouse inclina la scena, il trascinamento la gira, il passaggio accende gli oggetti.
// I colori vengono dalle variabili CSS in testa a css/stile.css (--acc, --acc2): si cambiano lì.
import * as THREE from 'three';

const css = getComputedStyle(document.documentElement);
const cssCol = (v, d) => new THREE.Color((css.getPropertyValue(v) || '').trim() || d).getHex();
const ACC = cssCol('--acc', '#D70F28'), ACC2 = cssCol('--acc2', '#ffffff');
const ACCS = '#' + new THREE.Color(ACC).getHexString();
const WA = 0x25d366, STEEL = 0xc9ccd1, RUB = 0x1c1c1f, WHITE = 0xffffff, LINE = 0xffffff;
const FONT = '"Chakra Petch", -apple-system, sans-serif';

const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
scene.add(new THREE.HemisphereLight(0xffffff, 0x2a2a2e, 2.0));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(5, 10, 8); scene.add(sun);
const rim = new THREE.DirectionalLight(ACC, 1.6); rim.position.set(-8, 4, -6); scene.add(rim);
const root = new THREE.Group(); scene.add(root);
let current = null;

// ---------- utilità ----------
function lines(geo, color = LINE, opacity = .25) {
  return new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function solid(geo, color = 0x2a2a2e, { rough = .5, metal = .2, emissive = 0 } = {}) {
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, emissive }));
}
function texCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.c = c; t.userData.draw = draw; return t;
}
function label(text, { w = 2, h = .28, color = '#f4f4f2', size = 70, weight = 700, sub = null } = {}) {
  const t = texCanvas(Math.round(512 * w / h * .5), 256, (x, W, H) => {
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `${weight} ${size * 2}px ${FONT}`; x.fillText(text, W / 2, sub ? H * .36 : H / 2);
    if (sub) { x.font = `600 ${size * .55}px ${FONT}`; x.fillStyle = '#9a9a98'; x.fillText(sub, W / 2, H * .74); }
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
const glowTex = texCanvas(128, 128, (x, W) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, W, W);
});
const softTex = texCanvas(256, 256, (x, W) => {
  const c = new THREE.Color(ACC), rgb = `${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0}`;
  const g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
  g.addColorStop(0, `rgba(${rgb},.20)`); g.addColorStop(.55, `rgba(${rgb},.06)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, W, W);
});
function shadowDisc(r = 5) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: softTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; return m;
}
function circle(r, color = LINE, opacity = .2, seg = 128, arc = Math.PI * 2, a0 = 0) {
  const p = []; for (let i = 0; i <= seg; i++) { const a = a0 + arc * i / seg; p.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}
function hudRings(rs = [4.2, 5.1, 6.0]) {
  const g = new THREE.Group();
  rs.forEach((r, i) => g.add(circle(r, LINE, .12 - i * .025)));
  const arcs = new THREE.Group();
  [[rs[1], .9, 0], [rs[1], .5, 2.6], [rs[2], .35, 4.4]].forEach(([r, a, a0]) => arcs.add(circle(r, ACC, .8, 32, a, a0)));
  const ticks = []; for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, r0 = rs[0] - (i % 6 ? .06 : .16); ticks.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * rs[0], 0, Math.sin(a) * rs[0]); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
  g.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: .2 })));
  g.add(arcs); g.userData.arcs = arcs; return g;
}
function glow(color, s = .5) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(s); return sp;
}
const dummy = new THREE.Object3D();
const pickMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
function hit(w, h, d) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pickMat); }

// schermo del telefono: chat WhatsApp disegnata (nessun dato reale)
function phoneDraw(n) {
  return (x, W, H) => {
    x.fillStyle = '#0b141a'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#1f2c34'; x.fillRect(0, 0, W, 150);
    x.fillStyle = WA_S; x.beginPath(); x.arc(70, 86, 38, 0, 7); x.fill();
    x.fillStyle = '#0b141a'; x.font = `700 34px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('AI', 70, 88);
    x.textAlign = 'left'; x.fillStyle = '#e9edef'; x.font = `700 34px ${FONT}`; x.fillText('Agente della palestra', 128, 72);
    x.fillStyle = '#8696a0'; x.font = `500 26px ${FONT}`; x.fillText('online', 128, 110);
    const bub = (y, txt, me, w = 380) => {
      x.fillStyle = me ? '#005c4b' : '#202c33'; const bx = me ? W - w - 26 : 26;
      x.beginPath(); x.roundRect(bx, y, w, 30 + txt.length * 38, 18); x.fill();
      x.fillStyle = '#e9edef'; x.font = `500 28px ${FONT}`; txt.forEach((l, i) => x.fillText(l, bx + 22, y + 34 + i * 38));
    };
    bub(190, ['Ciao! Ho visto la tua richiesta', 'dalla nostra inserzione.'], false, 420);
    bub(320, ['Che orari avete la sera?'], true, 340);
    bub(410, ['Sala pesi aperta fino alle 22.', 'Vuoi provare gratis?'], false, 420);
    bub(540, ['Sì, giovedì dopo le 19'], true, 330);
    bub(630, ['Fissata: giovedì 19:30.', 'Ti aspettiamo!'], false, 380);
    x.fillStyle = ACCS; x.beginPath(); x.roundRect(26, H - 150, W - 52, 100, 20); x.fill();
    x.fillStyle = '#ffffff'; x.font = `700 30px ${FONT}`; x.fillText('NUOVI CONTATTI', 52, H - 112);
    x.font = `700 48px ${FONT}`; x.fillText(String(n), 52, H - 70);
    x.font = `600 24px ${FONT}`; x.textAlign = 'right'; x.fillText('ESEMPIO', W - 50, H - 92); x.textAlign = 'left';
  };
}
const WA_S = '#25d366';

const S = {};
// ---------- scena 1: sala pesi stilizzata, i contatti delle inserzioni volano verso il telefono ----------
S.palestra = () => {
  const g = new THREE.Group(), pick = [];
  const Y0 = -1.3;
  // pedana in gomma con riquadri
  const fl = solid(new THREE.BoxGeometry(7.6, .12, 5.2), RUB, { rough: .9, metal: 0 }); fl.position.set(0, Y0 - .06, 0); g.add(fl);
  const fe = lines(fl.geometry, ACC, .55); fe.position.copy(fl.position); g.add(fe);
  const tl = []; for (let x = -3.8 + 1.0; x < 3.8; x += 1.0) tl.push(x, Y0 + .002, -2.6, x, Y0 + .002, 2.6); for (let z = -2.6 + 1.0; z < 2.6; z += 1.0) tl.push(-3.8, Y0 + .002, z, 3.8, Y0 + .002, z);
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tl, 3)); g.add(new THREE.LineSegments(tg, new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: .07 })));
  // pedana da stacco al centro, in legno chiaro
  const pl = solid(new THREE.BoxGeometry(2.4, .05, 2.0), 0x8a6a48, { rough: .7, metal: 0 }); pl.position.set(-.6, Y0 + .025, .7); g.add(pl);

  // rack per squat
  const rack = new THREE.Group(); rack.position.set(-1.4, Y0, -1.2);
  const post = (x, z) => { const p = solid(new THREE.BoxGeometry(.09, 2.5, .09), 0x2b2b30, { metal: .6, rough: .35 }); p.position.set(x, 1.25, z); rack.add(p); };
  [-1.05, 1.05].forEach(x => [-.4, .4].forEach(z => post(x, z)));
  [-.4, .4].forEach(z => { const b = solid(new THREE.BoxGeometry(2.2, .08, .08), 0x2b2b30, { metal: .6, rough: .35 }); b.position.set(0, 2.46, z); rack.add(b); });
  [-1.05, 1.05].forEach(x => { const b = solid(new THREE.BoxGeometry(.08, .08, .88), 0x2b2b30, { metal: .6, rough: .35 }); b.position.set(x, 2.46, 0); rack.add(b);
    const j = solid(new THREE.BoxGeometry(.12, .06, .14), ACC, { rough: .4 }); j.position.set(x, 1.42, .44); rack.add(j); });
  const rackHit = hit(2.3, 2.6, 1.0); rackHit.position.set(0, 1.3, 0); rack.add(rackHit);
  rackHit.userData.tip = '<b>LA PALESTRA</b>Il cuore resta la sala: l\'agente porta le persone alla prova, lo staff le accoglie.'; pick.push(rackHit);
  g.add(rack);
  // bilanciere con dischi sul rack
  const bar = new THREE.Group(); bar.position.set(-1.4, Y0 + 1.5, -.72);
  const shaft = solid(new THREE.CylinderGeometry(.022, .022, 2.6, 16), STEEL, { metal: .9, rough: .25 }); shaft.rotation.z = Math.PI / 2; bar.add(shaft);
  [-1, 1].forEach(s => {
    const sl = solid(new THREE.CylinderGeometry(.04, .04, .5, 16), STEEL, { metal: .9, rough: .2 }); sl.rotation.z = Math.PI / 2; sl.position.x = s * 1.08; bar.add(sl);
    [[.44, .07, .92, 0x141416], [.36, .05, 1.0, 0x141416]].forEach(([r, t, px, c], k) => {
      const d = solid(new THREE.CylinderGeometry(r, r, t, 40), c, { rough: .6, metal: .1 }); d.rotation.z = Math.PI / 2; d.position.x = s * px; bar.add(d);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r - .02, .012, 6, 48), new THREE.MeshBasicMaterial({ color: k ? WHITE : ACC })); ring.rotation.y = Math.PI / 2; ring.position.x = s * (px + s * t / 2 + .002 * s); bar.add(ring);
    });
  });
  g.add(bar);
  // panca
  const bench = new THREE.Group(); bench.position.set(-1.4, Y0, .7);
  const seat = solid(new THREE.BoxGeometry(.36, .09, 1.3), 0x18181b, { rough: .7 }); seat.position.y = .47; bench.add(seat);
  const se = lines(seat.geometry, ACC, .5); se.position.copy(seat.position); bench.add(se);
  [-.5, .5].forEach(z => { const l = solid(new THREE.BoxGeometry(.3, .42, .07), 0x2b2b30, { metal: .6, rough: .35 }); l.position.set(0, .21, z); bench.add(l); });
  g.add(bench);
  // rastrelliera dei manubri
  const dr = new THREE.Group(); dr.position.set(1.7, Y0, -1.6);
  const frame = solid(new THREE.BoxGeometry(2.6, .06, .5), 0x2b2b30, { metal: .6, rough: .35 }); frame.position.y = .62; dr.add(frame);
  const frame2 = frame.clone(); frame2.position.set(0, .3, .1); dr.add(frame2);
  [-1.25, 1.25].forEach(x => { const l = solid(new THREE.BoxGeometry(.07, .65, .5), 0x2b2b30, { metal: .6, rough: .35 }); l.position.set(x, .32, .05); dr.add(l); });
  const dumbs = [];
  for (let i = 0; i < 6; i++) {
    const r = .07 + i * .012, dbl = new THREE.Group(); dbl.position.set(-1.0 + i * .4, .7 + r, 0);
    const h = solid(new THREE.CylinderGeometry(.018, .018, .3, 10), STEEL, { metal: .9, rough: .25 }); h.rotation.x = Math.PI / 2; dbl.add(h);
    [-1, 1].forEach(s => { const hd = solid(new THREE.CylinderGeometry(r, r, .1, 6), 0x141416, { rough: .5 }); hd.rotation.x = Math.PI / 2; hd.position.z = s * .19; dbl.add(hd); });
    dr.add(dbl); dumbs.push(dbl);
  }
  const drHit = hit(2.7, 1.0, .7); drHit.position.set(0, .5, 0); dr.add(drHit);
  drHit.userData.tip = '<b>CORSI E SALA</b>Orari, corsi e prezzi: l\'agente risponde con le informazioni indicate dalla palestra.'; pick.push(drHit);
  g.add(dr);
  // kettlebell
  [[1.4, .9, .17], [1.9, 1.0, .2], [2.4, .85, .23]].forEach(([x, z, r]) => {
    const k = solid(new THREE.SphereGeometry(r, 24, 18), 0x141416, { rough: .5 }); k.position.set(x, Y0 + r, z); g.add(k);
    const hd = solid(new THREE.TorusGeometry(r * .6, r * .14, 8, 24, Math.PI), ACC, { rough: .4 }); hd.position.set(x, Y0 + r * 1.75, z); g.add(hd);
  });

  // telefono con WhatsApp
  const ph = new THREE.Group(); ph.position.set(4.7, Y0 + 2.0, 1.0); ph.rotation.y = -.35;
  const body = solid(new THREE.BoxGeometry(1.06, 2.1, .09), 0x101012, { rough: .3, metal: .5 }); ph.add(body);
  const be = lines(body.geometry, ACC, .9); ph.add(be);
  let leads = 7; const scrTex = texCanvas(512, 1024, phoneDraw(leads));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.96, 1.98), new THREE.MeshBasicMaterial({ map: scrTex })); scr.position.z = .048; ph.add(scr);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.9, .012, 6, 80), new THREE.MeshBasicMaterial({ color: WA, transparent: true, opacity: 0 })); ring.position.z = -.02; ph.add(ring);
  const phGlow = glow(WA, 3.2); phGlow.material.opacity = .0; phGlow.position.z = -.1; ph.add(phGlow);
  const tag = label('WHATSAPP · AGENTE AI', { w: 1.9, h: .2, size: 52 }); tag.position.set(0, 1.3, 0); ph.add(tag);
  const phHit = hit(1.2, 2.3, .3); ph.add(phHit);
  phHit.userData.tip = '<b>AGENTE AI SU WHATSAPP</b>Scrive subito a chi ha compilato il modulo, risponde alle domande, fissa la prova gratuita e avvisa lo staff.'; pick.push(phHit);
  g.add(ph);
  const phonePos = new THREE.Vector3();

  // inserzioni da cui partono i contatti
  const adDraw = (t) => (x, W, H) => {
    x.fillStyle = 'rgba(22,22,25,.96)'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 26); x.fill();
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.stroke();
    x.fillStyle = ACCS; x.font = `700 30px ${FONT}`; x.textBaseline = 'middle'; x.fillText('INSERZIONE', 34, 50);
    x.fillStyle = '#f4f4f2'; x.font = `700 46px ${FONT}`; x.fillText(t, 34, 104);
    x.fillStyle = 'rgba(255,255,255,.12)'; [160, 222, 284].forEach(y => { x.beginPath(); x.roundRect(34, y, W - 68, 42, 10); x.fill(); });
    x.fillStyle = '#9a9a98'; x.font = `500 24px ${FONT}`; ['Nome', 'Telefono', 'Obiettivo'].forEach((l, i) => x.fillText(l, 52, 181 + i * 62));
    x.fillStyle = ACCS; x.beginPath(); x.roundRect(34, H - 78, 250, 50, 25); x.fill();
    x.fillStyle = '#ffffff'; x.font = `700 24px ${FONT}`; x.fillText('INVIA MODULO', 62, H - 53);
  };
  const ads = [['FACEBOOK', -4.9, 2.1, -1.4], ['INSTAGRAM', -4.6, .6, .9]].map(([t, x, y, z]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.17), new THREE.MeshBasicMaterial({ map: texCanvas(512, 400, adDraw(t)), transparent: true, side: THREE.DoubleSide }));
    m.position.set(x, Y0 + y + 1, z); m.rotation.y = .45; m.userData.tip = `<b>MODULO DELL'INSERZIONE · ${t}</b>Il contatto lascia nome e numero sull'inserzione: da lì parte tutto, in automatico.`;
    g.add(m); pick.push(m); m.userData.y0 = m.position.y; return m;
  });

  // contatti in volo: particelle dalle inserzioni al telefono
  const N = 14, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: ACC }), N); beads.frustumCulled = false; g.add(beads);
  const halos = []; for (let i = 0; i < N; i++) { const h = glow(ACC, .55); g.add(h); halos.push(h); }
  const target = ph.position.clone().add(new THREE.Vector3(-.2, 0, .1));
  const flights = Array.from({ length: N }, (_, i) => ({ t: -i / N * 1.0, a: i % 2, curve: null }));
  const mkCurve = (a) => { const s = ads[a].position.clone(); const mid = s.clone().lerp(target, .5); mid.y += 2.2 + Math.random() * .6; mid.z += (Math.random() - .5) * 1.4; return new THREE.QuadraticBezierCurve3(s, mid, target); };
  flights.forEach(f => f.curve = mkCurve(f.a));
  // badge prova fissata sopra la pedana
  const badgeDraw = (n) => (x, W, H) => {
    x.fillStyle = 'rgba(16,16,18,.95)'; x.beginPath(); x.roundRect(4, 4, W - 8, H - 8, 22); x.fill(); x.strokeStyle = WA_S; x.lineWidth = 4; x.stroke();
    x.fillStyle = WA_S; x.beginPath(); x.arc(64, H / 2, 30, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(50, H / 2); x.lineTo(60, H / 2 + 11); x.lineTo(80, H / 2 - 10); x.stroke();
    x.fillStyle = '#f4f4f2'; x.font = `700 38px ${FONT}`; x.textBaseline = 'middle'; x.fillText('PROVA FISSATA', 116, H / 2 - 18);
    x.fillStyle = '#9a9a98'; x.font = `600 26px ${FONT}`; x.fillText(`staff avvisato · ${n} oggi`, 116, H / 2 + 22);
  };
  let prove = 3; const bTex = texCanvas(512, 140, badgeDraw(prove));
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .52), new THREE.MeshBasicMaterial({ map: bTex, transparent: true, depthWrite: false })); badge.position.set(1.9, Y0 + 2.35, .6); g.add(badge);
  badge.userData.tip = '<b>PROVA GRATUITA FISSATA</b>Giorno e ora concordati in chat; lo staff riceve nome, numero e orario.'; pick.push(badge);
  const toBadge = { t: 2, curve: new THREE.QuadraticBezierCurve3(target.clone(), new THREE.Vector3(3.4, Y0 + 3.4, .9), badge.position.clone().add(new THREE.Vector3(.8, 0, 0))) };
  const bead2 = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 10), new THREE.MeshBasicMaterial({ color: WA })); g.add(bead2); const h2 = glow(WA, .6); g.add(h2);

  const base = new THREE.Group(); base.position.y = Y0 - .13; base.add(shadowDisc(6)); const rings = hudRings([4.9, 5.7, 6.5]); base.add(rings); g.add(base);
  g.position.y = -.35; g.rotation.y = -.42;

  let pulse = 0, bpulse = 0, arrivals = 0;
  const redraw = (tex, draw) => { const c = tex.userData.c; draw(c.getContext('2d'), c.width, c.height); tex.needsUpdate = true; };
  return {
    group: g, pick, cam: [5.5, 4.6, 14.5], look: [0, .4, 0],
    update(t, dt) {
      for (let i = 0; i < N; i++) {
        const f = flights[i]; f.t += dt * .32;
        if (f.t >= 1) { f.t -= 1; f.a = (f.a + 1) % 2; f.curve = mkCurve(f.a); pulse = 1; leads++; arrivals++; redraw(scrTex, phoneDraw(leads)); if (arrivals % 3 === 0) toBadge.t = 0; }
        const k = Math.max(0, f.t), e = k * k * (3 - 2 * k);
        f.curve.getPoint(e, dummy.position); dummy.scale.setScalar(f.t < 0 ? .0001 : (.6 + Math.sin(k * Math.PI) * .6)); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix);
        halos[i].position.copy(dummy.position); halos[i].material.opacity = f.t < 0 ? 0 : Math.sin(k * Math.PI) * .9;
      }
      beads.instanceMatrix.needsUpdate = true;
      if (toBadge.t < 1) { toBadge.t += dt * .6; const k = Math.min(1, toBadge.t); toBadge.curve.getPoint(k, bead2.position); h2.position.copy(bead2.position); bead2.visible = h2.visible = true; if (toBadge.t >= 1) { prove++; bpulse = 1; redraw(bTex, badgeDraw(prove)); } }
      else bead2.visible = h2.visible = false;
      pulse = Math.max(0, pulse - dt * 1.6); bpulse = Math.max(0, bpulse - dt * 1.2);
      ring.material.opacity = pulse * .9; ring.scale.setScalar(1 + (1 - pulse) * .5); phGlow.material.opacity = pulse * .5;
      badge.scale.setScalar(1 + bpulse * .08);
      ads.forEach((a, i) => a.position.y = a.userData.y0 + Math.sin(t * .9 + i * 2) * .08);
      ph.position.y = Y0 + 2.0 + Math.sin(t * .8) * .06;
      bar.rotation.x = Math.sin(t * .6) * .02;
      rings.userData.arcs.rotation.y = t * .12; g.rotation.y = -.42 + Math.sin(t * .22) * .1;
    },
    hover(o) { return o ? o.userData.tip : null; },
  };
};
S.finale = () => S.palestra();

// ---------- scena 2: il percorso del contatto nella Fase 1 ----------
const TAPPE = [
  { k: 'modulo', t: 'MODULO', s: 'inserzione Meta', d: 'Il contatto compila il modulo dell\'inserzione su Facebook o Instagram: nome, telefono, cosa cerca.' },
  { k: 'agente', t: 'AGENTE AI', s: 'scrive subito', d: 'L\'agente riceve il contatto e gli scrive subito su WhatsApp, a nome della palestra.' },
  { k: 'chat', t: 'RISPOSTE', s: 'orari · corsi · prezzi', d: 'Risponde alle domande con le informazioni indicate dalla palestra: orari, corsi, prezzi.' },
  { k: 'prova', t: 'PROVA', s: 'gratuita, fissata', d: 'Propone la prova gratuita e la fissa negli orari che la palestra mette a disposizione.' },
  { k: 'staff', t: 'STAFF', s: 'avvisato + numeri', d: 'Lo staff riceve nome, numero e orario. Tutto finisce nella dashboard: lead per campagna, risposte, prove, iscritti.' },
];
function icona(x, k, cx, cy, s, col) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 6; x.lineJoin = 'round'; x.lineCap = 'round';
  if (k === 'modulo') { x.strokeRect(-30, -40, 60, 80); [-18, -2, 14].forEach(y => { x.beginPath(); x.moveTo(-18, y); x.lineTo(18, y); x.stroke(); }); x.fillRect(-18, 26, 22, 6); }
  if (k === 'agente') { x.strokeRect(-34, -26, 68, 54); x.beginPath(); x.moveTo(0, -26); x.lineTo(0, -42); x.stroke(); x.beginPath(); x.arc(0, -46, 6, 0, 7); x.fill(); x.beginPath(); x.arc(-14, 0, 7, 0, 7); x.arc(14, 0, 7, 0, 7); x.fill(); x.fillRect(-14, 14, 28, 5); }
  if (k === 'chat') { x.beginPath(); x.roundRect(-38, -32, 58, 38, 10); x.stroke(); x.beginPath(); x.roundRect(-14, 0, 54, 34, 10); x.fill(); }
  if (k === 'prova') { x.strokeRect(-34, -28, 68, 62); x.fillRect(-34, -28, 68, 14); x.fillRect(-22, -40, 6, 16); x.fillRect(16, -40, 6, 16); x.beginPath(); x.moveTo(-14, 10); x.lineTo(-3, 21); x.lineTo(18, -2); x.stroke(); }
  if (k === 'staff') { x.beginPath(); x.arc(-14, -14, 12, 0, 7); x.fill(); x.beginPath(); x.arc(-14, 26, 22, Math.PI, 0); x.fill(); x.fillRect(10, -2, 8, 30); x.fillRect(22, -16, 8, 44); x.fillRect(34, 6, 8, 22); }
  x.restore();
}
function tappaDraw(p, on) {
  return (x, W, H) => {
    x.fillStyle = on ? 'rgba(28,28,31,.98)' : 'rgba(20,20,22,.92)'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 26); x.fill();
    x.lineWidth = on ? 5 : 3; x.strokeStyle = on ? ACCS : 'rgba(255,255,255,.22)'; x.stroke();
    icona(x, p.k, W / 2, 120, 1.2, on ? ACCS : '#d8d8d6');
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillStyle = '#f4f4f2'; x.font = `700 46px ${FONT}`; x.fillText(p.t, W / 2, 232);
    x.fillStyle = on ? ACCS : '#9a9a98'; x.font = `600 27px ${FONT}`; x.fillText(p.s.toUpperCase(), W / 2, 282);
  };
}
S.flusso = () => {
  const g = new THREE.Group(), pick = [];
  const pts = TAPPE.map((_, i) => new THREE.Vector3((i - 2) * 2.3, (i % 2 ? .3 : -.1), -Math.abs(i - 2) * .3));
  const tiles = TAPPE.map((p, i) => {
    const tex = texCanvas(420, 340, tappaDraw(p, false));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    m.position.copy(pts[i]); m.lookAt(new THREE.Vector3(pts[i].x * .55, pts[i].y + 1.2, 14)); m.userData = { tip: `<b>${String(i + 1).padStart(2, '0')} · ${p.t}</b>${p.d}`, i, tex, on: false, y0: pts[i].y };
    g.add(m); pick.push(m); return m;
  });
  // linea di collegamento e particelle
  const curve = new THREE.CatmullRomCurve3(pts.map(p => p.clone().add(new THREE.Vector3(0, -.95, 0))));
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, .02, 8, false), new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: .25 })); g.add(tube);
  const nodes = pts.map(p => { const n = new THREE.Mesh(new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshBasicMaterial({ color: WHITE })); n.position.copy(p).add(new THREE.Vector3(0, -.95, 0)); g.add(n); const h = glow(ACC, .7); h.position.copy(n.position); h.material.opacity = 0; g.add(h); return { n, h }; });
  const N = 9, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: ACC }), N); beads.frustumCulled = false; g.add(beads);
  const base = new THREE.Group(); base.position.y = -1.6; base.add(shadowDisc(5.5)); const rings = hudRings([4.4, 5.1, 5.8]); base.add(rings); g.add(base);
  g.position.set(0, -.1, -1);
  let hov = null, t0 = 0;
  const redraw = (m, on) => { if (m.userData.on === on) return; m.userData.on = on; const c = m.userData.tex.userData.c; c.getContext('2d').clearRect(0, 0, c.width, c.height); tappaDraw(TAPPE[m.userData.i], on)(c.getContext('2d'), c.width, c.height); m.userData.tex.needsUpdate = true; };
  return {
    group: g, pick, cam: [0, 2.4, 12.5], look: [0, -.1, 0],
    update(t) {
      const tt = t - t0, cyc = 7.5, k = (tt % cyc) / cyc, act = hov != null ? hov : Math.min(4, Math.floor(k * 5.6));
      tiles.forEach((m, i) => { const on = i === act; redraw(m, on); m.position.y += ((m.userData.y0 + (on ? .18 : 0)) - m.position.y) * .1; m.scale.setScalar(m.scale.x + ((on ? 1.08 : 1) - m.scale.x) * .1); nodes[i].h.material.opacity += ((on ? 1 : 0) - nodes[i].h.material.opacity) * .1; });
      for (let i = 0; i < N; i++) { curve.getPointAt((i / N + tt * .07) % 1, dummy.position); dummy.scale.setScalar(1); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); }
      beads.instanceMatrix.needsUpdate = true;
      rings.userData.arcs.rotation.y = t * .12;
    },
    hover(o) { hov = o ? o.userData.i : null; return o ? o.userData.tip : null; },
    click() { t0 = (performance.now() - tStart) / 1000 - current.t0; },
  };
};


// ---------- scena 3: il ciclo settimanale di lavoro ----------
const METODO = [
  { k: 'call', t: 'CALL', s: '45 min · ogni settimana', d: 'Call settimanale di 45 minuti: decidete voi le priorità, noi prendiamo appunti.' },
  { k: 'mail', t: 'RIEPILOGO', s: 'entro la giornata', d: 'Entro la giornata arriva la mail di riepilogo: cosa faremo, tempi e ore. Tutto scritto.' },
  { k: 'fare', t: 'REALIZZIAMO', s: 'il team al lavoro', d: 'Il team realizza quello che avete deciso, nell\'ordine che avete deciso.' },
  { k: 'mostra', t: 'VI MOSTRIAMO', s: 'risultato e modifiche', d: 'Vi mostriamo il risultato e come si modifica, così restate autonomi.' },
  { k: 'ok', t: 'APPROVATE', s: 'o correggete', d: 'Approvate o correggete: si passa al passo dopo, e la settimana dopo si riparte dalla call.' },
];
function iconaM(x, k, cx, cy, s, col) {
  x.save(); x.translate(cx, cy); x.scale(s, s); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 6; x.lineJoin = 'round'; x.lineCap = 'round';
  if (k === 'call') { x.beginPath(); x.arc(-14, -14, 13, 0, 7); x.fill(); x.beginPath(); x.arc(-14, 28, 24, Math.PI, 0); x.fill(); x.beginPath(); x.roundRect(10, -36, 34, 26, 7); x.stroke(); }
  if (k === 'mail') { x.strokeRect(-36, -24, 72, 50); x.beginPath(); x.moveTo(-36, -24); x.lineTo(0, 6); x.lineTo(36, -24); x.stroke(); }
  if (k === 'fare') { x.beginPath(); x.moveTo(-20, -30); x.lineTo(-40, 0); x.lineTo(-20, 30); x.stroke(); x.beginPath(); x.moveTo(20, -30); x.lineTo(40, 0); x.lineTo(20, 30); x.stroke(); x.beginPath(); x.moveTo(8, -36); x.lineTo(-8, 36); x.stroke(); }
  if (k === 'mostra') { x.strokeRect(-40, -30, 80, 50); x.fillRect(-14, 26, 28, 6); x.beginPath(); x.moveTo(-8, -16); x.lineTo(14, -5); x.lineTo(-8, 6); x.closePath(); x.fill(); }
  if (k === 'ok') { x.beginPath(); x.arc(0, 0, 36, 0, 7); x.stroke(); x.beginPath(); x.moveTo(-16, 0); x.lineTo(-4, 13); x.lineTo(18, -12); x.stroke(); }
  x.restore();
}
function metodoDraw(p, i, on) {
  return (x, W, H) => {
    x.clearRect(0, 0, W, H);
    x.fillStyle = on ? 'rgba(30,20,22,.98)' : 'rgba(20,20,22,.92)'; x.beginPath(); x.roundRect(6, 6, W - 12, H - 12, 26); x.fill();
    x.lineWidth = on ? 5 : 3; x.strokeStyle = on ? ACCS : 'rgba(255,255,255,.22)'; x.stroke();
    x.fillStyle = on ? ACCS : '#8e8e8b'; x.font = `700 30px ${FONT}`; x.textBaseline = 'middle'; x.fillText(String(i + 1).padStart(2, '0'), 40, 52);
    iconaM(x, p.k, W / 2, 118, 1.15, on ? '#ffffff' : '#d8d8d6');
    x.textAlign = 'center';
    x.fillStyle = '#f4f4f2'; x.font = `700 44px ${FONT}`; x.fillText(p.t, W / 2, 228);
    x.fillStyle = on ? '#ff6b7c' : '#9a9a98'; x.font = `600 26px ${FONT}`; x.fillText(p.s.toUpperCase(), W / 2, 278);
  };
}
S.ciclo = () => {
  const g = new THREE.Group(), pick = [], RX = 2.95, RY = 1.95;
  const ang = i => Math.PI / 2 - i * Math.PI * 2 / METODO.length;
  const pts = METODO.map((_, i) => new THREE.Vector3(Math.cos(ang(i)) * RX, Math.sin(ang(i)) * RY, 0));
  const tiles = METODO.map((p, i) => {
    const tex = texCanvas(420, 330, metodoDraw(p, i, false));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.34), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
    m.position.copy(pts[i]).add(new THREE.Vector3(0, 0, .05)); m.userData = { tip: `<b>${String(i + 1).padStart(2, '0')} · ${p.t}</b>${p.d}`, i, tex, on: false };
    g.add(m); pick.push(m); return m;
  });
  const curve = new THREE.EllipseCurve(0, 0, RX, RY, 0, Math.PI * 2, true, -Math.PI / 2 * 0);
  const ring = curve.getPoints(200).map(v => new THREE.Vector3(v.x, v.y, -.05));
  const rg = new THREE.BufferGeometry().setFromPoints(ring); g.add(new THREE.Line(rg, new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: .22 })));
  const arcs = new THREE.Group(); g.add(arcs);
  [[0, .7], [2.2, .45], [4.1, .3]].forEach(([a0, a]) => { const p = []; for (let k = 0; k <= 30; k++) { const t = a0 + a * k / 30; p.push(new THREE.Vector3(Math.cos(t) * (RX + .35), Math.sin(t) * (RY + .35), -.1)); } arcs.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: ACC, transparent: true, opacity: .8 }))); });
  const mid = label('OGNI SETTIMANA', { w: 2.8, h: .4, size: 60, sub: null }); mid.position.set(0, .2, 0); g.add(mid);
  const mid2 = label('VOI DECIDETE · NOI REALIZZIAMO', { w: 3.4, h: .3, size: 44, color: '#ff6b7c' }); mid2.position.set(0, -.25, 0); g.add(mid2);
  const N = 12, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: ACC }), N); beads.frustumCulled = false; g.add(beads);
  const halos = []; for (let i = 0; i < N; i++) { const h = glow(ACC, .4); g.add(h); halos.push(h); }
  const head = glow(ACC, 1.1); g.add(head);
  let hov = null;
  const redraw = (m, on) => { if (m.userData.on === on) return; m.userData.on = on; const c = m.userData.tex.userData.c; metodoDraw(METODO[m.userData.i], m.userData.i, on)(c.getContext('2d'), c.width, c.height); m.userData.tex.needsUpdate = true; };
  return {
    group: g, pick, cam: [0, .3, 11.5], look: [0, 0, 0],
    update(t) {
      const per = 9, k = (t % per) / per; // un giro completo in 9 secondi, in senso orario dalla call
      const a = Math.PI / 2 - k * Math.PI * 2;
      head.position.set(Math.cos(a) * RX, Math.sin(a) * RY, .02);
      const act = hov != null ? hov : Math.floor(((k * METODO.length) + .5) % METODO.length);
      tiles.forEach((m, i) => { const on = i === act; redraw(m, on); const sc = m.scale.x + ((on ? 1.1 : 1) - m.scale.x) * .1; m.scale.setScalar(sc); });
      for (let i = 0; i < N; i++) { const b = a + (i + 1) * .09; dummy.position.set(Math.cos(b) * RX, Math.sin(b) * RY, 0); dummy.scale.setScalar(1 - i / N); dummy.updateMatrix(); beads.setMatrixAt(i, dummy.matrix); halos[i].position.copy(dummy.position); halos[i].material.opacity = .6 * (1 - i / N); }
      beads.instanceMatrix.needsUpdate = true;
      arcs.rotation.z = -t * .15;
    },
    hover(o) { hov = o ? o.userData.i : null; return o ? o.userData.tip : null; },
  };
};

// fondo leggero per le slide con le schermate: punti che respirano
S.ambient = () => {
  const g = new THREE.Group(); const n = 260, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 26; p[i * 3 + 1] = (Math.random() - .5) * 14; p[i * 3 + 2] = (Math.random() - .8) * 14; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color: ACC, size: .045, transparent: true, opacity: .4, depthWrite: false })); g.add(dots);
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
  camera.updateProjectionMatrix();
  view.off = wide ? view.offWanted : 0; view.offY = wide || centro !== null ? 0 : -2.3; view.k = wide ? 1 : view.kn;
}
addEventListener('resize', layout);

addEventListener('pointermove', e => {
  const rc = canvas.getBoundingClientRect();
  mx = (e.clientX - rc.left) / rc.width * 2 - 1; my = -((e.clientY - rc.top) / rc.height) * 2 + 1;
  mouse.set(mx, my);
  if (drag) { const dx = e.clientX - lastX; vel = dx * .004; yaw += vel; moved += Math.abs(dx); }
  lastX = e.clientX;
  tip.style.left = Math.min(e.clientX + 18, innerWidth - 340) + 'px'; tip.style.top = (e.clientY + 16) + 'px';
});
addEventListener('pointerdown', e => { if (e.target !== canvas && !e.target.closest('.slide')) return; if (e.target.closest('button,a,.scr,.prob,.tile,.ofc')) return; drag = true; moved = 0; lastX = e.clientX; });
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
  root.rotation.y += ((yaw + mx * .28) - root.rotation.y) * .05;
  root.rotation.x += ((-my * .06) - root.rotation.x) * .05;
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
