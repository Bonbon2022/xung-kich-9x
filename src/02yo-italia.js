/* ==========================================================================
   ITALIA : village italien asymétrique reconstruit d'après la topologie de
   cs_italy (voir ITALIA-DOI-CHIEU-CS-ITALY.md côté fork). Alpha/CT part du
   bas, au sud, devant la fourche autour d'une maison étroite ; à gauche la
   rampe et les escaliers vers l'appartement et le Long Hall, à droite la
   ruelle vers le marché puis le tunnel. Bravo/T tient le haut, au nord :
   maison des otages deux niveaux, cour de départ collée à la maison, balcon
   et fenêtre de sniper sur le Mid, et vraie cave à vin sous le plateau,
   reliée à la maison et au Long Hall. Aucun élément graphique ou géométrique
   externe : tout vient du kit du jeu, seuls le plan, les proportions et les
   couleurs suivent la référence.
   V3 (2026-12-14) : la capture de référence fait foi pour la fourche — maison
   étroite et lointaine au centre (une fenêtre, plaque au lys), maisons de
   premier plan qui cadrent la rue à gauche et à droite, rampe de pavés à
   gauche, ruelle basse à droite, pavés larges gris-brun occupant la moitié
   basse du cadre. Tout le village est simplifié : enduit beige/crème nu,
   soubassement de moellons gris irréguliers (drystone), fenêtres rares et
   sombres, volets bruns/verts fermés ou entrouverts, presque aucune enseigne,
   ni linge, ni plantes grimpantes, ni lampadaires modernes.
   ========================================================================== */
const IT_TINTS = [ // enduit beige/crème pâle, presque désaturé
  [0.97, 0.94, 0.88], [0.96, 0.92, 0.84], [0.98, 0.95, 0.89], [0.95, 0.91, 0.84],
  [0.97, 0.93, 0.87], [0.94, 0.90, 0.83], [0.96, 0.93, 0.88], [0.95, 0.92, 0.86],
];
const GROUND_ITALIA = { base: 'cobble', l1: 'drystone', l2: 'pavers', l3: 'asphalt', pom: [0.04, 0, 0.02, 0], dirt: [0.58, 0.55, 0.50], mul: 0.12, env: 0.30 };
const IT_SHUTTERS = [ // brun foncé et vert mousse éteints
  [0.28, 0.19, 0.12], [0.19, 0.28, 0.21], [0.34, 0.23, 0.15], [0.23, 0.25, 0.19],
  [0.31, 0.21, 0.14], [0.18, 0.27, 0.24], [0.37, 0.27, 0.17], [0.25, 0.21, 0.16],
];
const IT_COBBLE = [0.40, 0.39, 0.37]; // pavés gris-brun, contraste franc
const IT_STONE = [0.58, 0.58, 0.56]; // moellons gris, à peine chauds
const IT_ROOF = [0.63, 0.49, 0.44]; // tuiles rouge-brun éteintes
const IT_SIGNS = { alimentari: 0, trattoria: 1, forno: 2, caffe: 3, mercato: 4, gelateria: 5, farmacia: 6, enoteca: 7 };
let IT_SIGN_N = 0;

/* Fin de matinée méditerranéenne pâle : ciel bleu tirant sur le violet comme
   la capture de référence, soleil jaune, brume chaude très légère. */
const ATMO_ITALIA = Object.assign({}, ATMO_DEFAULT, {
  // ciel bleu-violet pâle et nuages doux de la capture, soleil moins dur
  sun: [-0.18, 0.80, 0.58], sunColor: 0xffe9c4, sunI: 1.95, vmSun: 0xffe9c4,
  fog: [0.82, 0.83, 0.94], fogD: 0.0014,
  hemi: [0xd2d9f6, 0xe2d0b0, 0.86], vmHemi: [0xd8def8, 0xdcc8a8],
  sky: {
    zen: [0.67, 0.69, 0.92], mid: [0.80, 0.81, 0.96], hor: [0.93, 0.91, 0.98], gnd: [0.58, 0.55, 0.51],
    glow: [1.0, 0.91, 0.72], halo: [1.0, 0.94, 0.82], disk: [20, 16, 10], cloudLo: [0.93, 0.92, 0.97], cloudHi: [1.24, 1.23, 1.20], cloud: [0.58, 0.88, 0.38],
    ridge: [0, 0, 0], ridgeSnow: [1, 1, 1], ridgeRock: [0.5, 0.5, 0.5],
  },
  envGround: 0xdcc8a8, hdri: 'sky',
  bounce: [1.08, 1.0, 0.86], dust: [0.80, 0.75, 0.66], motes: [1.2, 1.08, 0.86],
  grade: { lo: [0.98, 0.99, 1.03], hi: [1.04, 1.01, 0.94], exp: 0.88 }, rays: [1.0, 0.90, 0.68],
  impact: [0.70, 0.66, 0.58], wind: [210, 0.055],
  bloom: [0.2, 0.5, 1.5], aoFloor: 0.60, raysThr: 2.0, raysCap: 6, satExp: 0.78, interior: [1.7, 0.55, 0.65],
  volOpen: true,
});

/* Enseignes italiennes fictives, dessinées au chargement (1024², 8 panneaux).
   Volontairement rares et petites sur les façades : la référence n'en porte
   presque pas hors du marché. */
function itSignAtlas() {
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  const g = c.getContext('2d'), R = rngOf(20261214);
  const serif = '"Liberation Serif", Georgia, "DejaVu Serif", serif';
  const P = [ // palette éteinte : les rares enseignes restantes ne crient pas
    ['#e9dcbc', '#3d4a3a', 'ALIMENTARI', 'PRODOTTI DEL PAESE'],
    ['#6e3a2c', '#eee0c4', 'TRATTORIA', 'CUCINA CASALINGA'],
    ['#c9a45c', '#4a3420', 'FORNO', 'PANE FRESCO'],
    ['#3d4a3a', '#eee0c4', 'CAFFÈ', 'BAR · GELATI'],
    ['#eee0c4', '#7a4433', 'MERCATO', 'FRUTTA E VERDURA'],
    ['#e3c8bc', '#5d4038', 'GELATERIA', 'GUSTI DEL GIORNO'],
    ['#e6e8dc', '#3d5a44', 'FARMACIA', 'CROCE VERDE'],
    ['#4a3830', '#e2d2ac', 'ENOTECA', 'VINI LOCALI'],
  ];
  P.forEach(([bg, fg, l1, l2], i) => {
    const x = (i % 2) * 512, y = Math.floor(i / 2) * 256;
    g.fillStyle = bg; g.fillRect(x, y, 512, 256);
    g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(x + 15, y + 15, 482, 226);
    g.lineWidth = 2; g.strokeRect(x + 28, y + 28, 456, 200);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = l1.length > 9 ? 64 : 78;
    g.font = `bold ${size}px ${serif}`;
    size = Math.min(size, (size * 424) / g.measureText(l1).width);
    g.font = `bold ${size}px ${serif}`; g.fillText(l1, x + 256, y + 104);
    g.font = `bold 30px ${serif}`; g.fillText(l2, x + 256, y + 176);
    for (let k = 0; k < 650; k++) {
      g.fillStyle = `rgba(${R() < 0.55 ? '255,250,235' : '70,50,32'},${R() * 0.08})`;
      g.fillRect(x + R() * 512, y + R() * 256, 1 + R() * 4, 1 + R() * 3);
    }
    const gr = g.createLinearGradient(0, y, 0, y + 256);
    gr.addColorStop(0, 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(70,45,25,0.16)');
    g.fillStyle = gr; g.fillRect(x, y, 512, 256);
  });
  const t = canvasOnce(new THREE.CanvasTexture(c)); t.encoding = THREE.SRGBEncoding; t.anisotropy = 8; t.flipY = false;
  return { map: t, normal: null };
}
function itSignBoard(M, xc, y, w, h, idx) {
  const i = idx === undefined ? IT_SIGN_N++ % 8 : idx;
  const u0 = (i % 2) * 0.5, v0 = Math.floor(i / 2) * 0.25, B = M.buf('signs6', xc, y, 0.05), z = 0.075;
  M.save().color([1, 1, 1]);
  const a = M.v(B, xc - w / 2, y, z, 0, 0, 1, u0, v0 + 0.25), b = M.v(B, xc + w / 2, y, z, 0, 0, 1, u0 + 0.5, v0 + 0.25);
  const c = M.v(B, xc + w / 2, y + h, z, 0, 0, 1, u0 + 0.5, v0), d = M.v(B, xc - w / 2, y + h, z, 0, 0, 1, u0, v0);
  M.quadI(B, a, b, c, d);
  M.color([0.36, 0.25, 0.16]).local(1); lbox(M, 'paintwood', xc - w / 2 - 0.035, xc + w / 2 + 0.035, y - 0.035, y + h + 0.035, 0, z - 0.002);
  M.restore();
}
/* Plaque au lys de la maison de la fourche, dessinée au code (aucun asset
   externe) : pierre claire, bordure sombre, fleur de lys stylisée. */
function itPlaqueAtlas() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), R = rngOf(20261215);
  g.fillStyle = '#e8ddc2'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '96,78,56'},${R() * 0.10})`; g.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 3); }
  g.strokeStyle = '#5a4632'; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228);
  g.lineWidth = 3; g.strokeRect(30, 30, 196, 196);
  g.fillStyle = '#4c3a28'; g.strokeStyle = '#4c3a28';
  const petal = (cx, cy, w, h, ang) => { // pétale en goutte tournée de ang
    g.save(); g.translate(cx, cy); g.rotate(ang);
    g.beginPath(); g.moveTo(0, -h);
    g.bezierCurveTo(w, -h * 0.45, w * 0.72, h * 0.35, 0, h * 0.55);
    g.bezierCurveTo(-w * 0.72, h * 0.35, -w, -h * 0.45, 0, -h);
    g.fill(); g.restore();
  };
  petal(128, 104, 30, 62, 0); // pétale central
  petal(88, 126, 24, 50, -0.72); petal(168, 126, 24, 50, 0.72); // pétales latéraux
  g.fillRect(82, 158, 92, 15); // bandeau
  petal(128, 196, 20, 34, Math.PI); // pied
  g.beginPath(); g.arc(128, 52, 7, 0, Math.PI * 2); g.fill();
  const t = canvasOnce(new THREE.CanvasTexture(c)); t.encoding = THREE.SRGBEncoding; t.anisotropy = 8; t.flipY = false;
  return { map: t, normal: null };
}
function itMaterials(M) {
  M('signs6', { tex: 'signs6', rough: 0.5, env: 0.55, macro: 0.05, scale: 1, noNormal: true });
  M('itplaque', { tex: 'itplaque', rough: 0.7, env: 0.4, macro: 0.05, scale: 1, noNormal: true });
  // pavés et moellons à grande échelle : tuile de 3,6-3,8 m, pierres de 35-55 cm
  M('cobble', { tex: 'cobble', scale: 3.6, dust: 0.25, macro: 0.22, pom: 0.05 });
  M('drystone', { tex: 'drystone', scale: 3.8, grime: 0.45, dust: 0.4, macro: 0.28, pom: 0.045 });
  M('cyfol', { tex: 'cyfol', cut: 0.42, rough: 0.8, env: 0.35, macro: 0.25, scale: 1, noNormal: true });
  makeWind(MAT.cyfol, WIND_AMP.cyfol, { leaf: true, cards: true });
}

/* Maison pleine du kit, posée sur un niveau de rue baseY. Par défaut le rez
   est aveugle et habillé d'un soubassement de moellons haut (1,8 à 2,6 m)
   comme la capture de référence ; o.shop rouvre les boutiques du marché.
   Les enseignes automatiques sont filtrées : une sur trois, en petit. */
function itSolid(x0, x1, z0, z1, h, faces, tint, o = {}) {
  const baseY = o.baseY || 0, stoneH = o.stoneH !== undefined ? o.stoneH : 2.2;
  const M = DECOR;
  M.save().move(0, baseY, 0);
  building(x0, x1, z0, z1, h, {
    tint: IT_TINTS[tint % IT_TINTS.length], style: 'colonial', faces, pitched: true,
    noGround: !o.shop, plainWindows: true, plain: true, bay: o.bay || 4.6,
    bands: false, quoins: false, lintels: false, plinth: false, roofTint: IT_ROOF,
    shutters: IT_SHUTTERS[tint % IT_SHUTTERS.length], frame: [0.30, 0.21, 0.14],
    signBoard: () => {}, // aucune enseigne automatique : enduit nu
    chimney: o.chimney !== undefined ? o.chimney : ((Math.round(x0 + z0 + tint) % 3) !== 0),
  });
  M.restore();
  if (stoneH > 0.05) { // soubassement de moellons gris irréguliers, haut d'environ un tiers de la maison
    const st = IT_STONE, e = 0.07, cap = [0.80, 0.77, 0.70];
    box('drystone', x0 - e, x1 + e, baseY - 0.05, baseY + stoneH, z0 - e, z0 + 0.10, { tint: st, collide: false });
    box('drystone', x0 - e, x1 + e, baseY - 0.05, baseY + stoneH, z1 - 0.10, z1 + e, { tint: st, collide: false });
    box('drystone', x0 - e, x0 + 0.10, baseY - 0.05, baseY + stoneH, z0, z1, { tint: st, collide: false });
    box('drystone', x1 - 0.10, x1 + e, baseY - 0.05, baseY + stoneH, z0, z1, { tint: st, collide: false });
    box('ashlar', x0 - e - 0.03, x1 + e + 0.03, baseY + stoneH, baseY + stoneH + 0.09, z0 - e - 0.03, z0 + 0.12, { tint: cap, collide: false });
    box('ashlar', x0 - e - 0.03, x1 + e + 0.03, baseY + stoneH, baseY + stoneH + 0.09, z1 - 0.12, z1 + e + 0.03, { tint: cap, collide: false });
    box('ashlar', x0 - e - 0.03, x0 + 0.12, baseY + stoneH, baseY + stoneH + 0.09, z0, z1, { tint: cap, collide: false });
    box('ashlar', x1 - 0.12, x1 + e + 0.03, baseY + stoneH, baseY + stoneH + 0.09, z0, z1, { tint: cap, collide: false });
  }
}
function itFacade(face, x0, x1, z0, z1, fn) { inFrame(facadeFrame(face, x0, x1, z0, z1), fn); }
/* Habillage d'une vraie fenêtre percée, dans le repère de sa façade. */
function itWindow(M, xc, y0, y1, w, tint, state, ground = false, pot = false) {
  const op = { x0: xc - w / 2, x1: xc + w / 2, y0, y1 };
  sill(M, op); lintel(M, op);
  if (state) shutters(M, op, tint, state, rngOf(Math.round(xc * 17 + y0 * 31)));
  if (ground) grille(M, op);
  if (pot) M.place(PF.cyPot(Math.abs(Math.round(xc + y0)) % 4), xc + w * 0.24, y0 + 0.01, 0.10, xc, { nocol: true });
}
function itRug(x, y, z, rot = 0) { DECOR.place(PF.rugFloor(), x, y + 0.012, z, rot, { nocol: true }); }
function itChair(x, y, z, rot, tint = [0.62, 0.34, 0.24]) { DECOR.dyn('chair', x, y, z, rot, { tint }); }
function itWardrobe(x, y, z, rot = 0) {
  const w = rot ? 0.65 : 1.7, d = rot ? 1.7 : 0.65;
  box('wood', x - w / 2, x + w / 2, y, y + 2.15, z - d / 2, z + d / 2, { tint: [0.48, 0.34, 0.22] });
  box('paintwood', x - w / 2 + 0.06, x + w / 2 - 0.06, y + 2.15, y + 2.24, z - d / 2 + 0.04, z + d / 2 - 0.04, { tint: [0.38, 0.26, 0.17], collide: false });
}
function itBed(x, y, z, rot = 0, blanket = [0.58, 0.30, 0.24]) {
  const w = rot ? 1.05 : 2.05, d = rot ? 2.05 : 1.05;
  box('wood', x - w / 2, x + w / 2, y, y + 0.42, z - d / 2, z + d / 2, { tint: [0.50, 0.36, 0.24] });
  box('canvas', x - w / 2 + 0.06, x + w / 2 - 0.06, y + 0.42, y + 0.58, z - d / 2 + 0.06, z + d / 2 - 0.06, { tint: [0.88, 0.84, 0.74], collide: false });
  const bx0 = rot ? x - w / 2 + 0.06 : x - w / 2 + 0.55, bz0 = rot ? z - d / 2 + 0.55 : z - d / 2 + 0.06;
  box('canvas', bx0, x + w / 2 - 0.06, y + 0.58, y + 0.66, bz0, z + d / 2 - 0.06, { tint: blanket, collide: false });
}
function itBeams(x0, x1, z0, z1, y, alongX = true) {
  const n = Math.max(2, Math.round((alongX ? z1 - z0 : x1 - x0) / 2.2));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (alongX) box('timber', x0, x1, y - 0.16, y, lerp(z0, z1, t) - 0.09, lerp(z0, z1, t) + 0.09, { tint: [0.42, 0.30, 0.19], collide: false });
    else box('timber', lerp(x0, x1, t) - 0.09, lerp(x0, x1, t) + 0.09, y - 0.16, y, z0, z1, { tint: [0.42, 0.30, 0.19], collide: false });
  }
}
/* Dalle de rue : dessus pavé à y, tranche de moellons dessous. Ne remplit
   pas jusqu'au sol, pour laisser la cave respirer sous le plateau. */
function itDeck(x0, x1, z0, z1, y, key = 'cobble', tint = IT_COBBLE) {
  box('drystone', x0, x1, y - 0.55, y - 0.07, z0, z1, { tint: IT_STONE });
  box(key, x0, x1, y - 0.07, y, z0, z1, { tint });
}
function itSlab(x0, x1, z0, z1, y, key = 'wood', tint = [0.72, 0.58, 0.42]) {
  box(key, x0, x1, y - 0.18, y, z0, z1, { tint });
}
function itStall(x, y, z, rot, color) {
  DECOR.place(PF.stall(color), x, y, z, rot, { nocol: true });
  const w = rot ? 1.2 : 2.4, d = rot ? 2.4 : 1.2;
  WORLD.col({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + 0.95, z0: z - d / 2, z1: z + d / 2 }, 'wood');
}
function itCrate(x, y, z, s = 1.1, rot = 0) {
  DECOR.dyn('crate', x, y, z, rot, { a: [s], tint: [0.90, 0.82, 0.68] });
}
function itBarrel(x, y, z, tint = [0.52, 0.38, 0.25]) {
  DECOR.place(PF.barrel(), x, y, z, (x * 0.37 + z * 0.19) % TAU, { tint: { paint: tint } });
}
/* Tonneau de cave couché sur chantier, axe le long de X (rot) ou de Z. */
function itWineBarrel(x, y, z, rot = 0) {
  const M = DECOR;
  M.save().move(x, y + 0.46, z).rotY(rot).color([0.50, 0.36, 0.23]).local(1);
  M.save().rotZ(Math.PI / 2); M.cyl('wood', 0.46, 1.15, 14); M.restore();
  M.color([0.24, 0.22, 0.20]); M.cls = 1;
  for (const dx of [-0.42, 0, 0.42]) { M.save().move(dx, 0, 0).rotZ(Math.PI / 2); M.cyl('steel', 0.475, 0.05, 14, { caps: '' }); M.restore(); }
  M.restore();
  box('wood', x - 0.55, x + 0.55, y, y + 0.16, z - 0.34, z + 0.34, { tint: [0.44, 0.32, 0.21] });
  const w = rot ? 0.95 : 1.2, d = rot ? 1.2 : 0.95;
  WORLD.col({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + 0.92, z0: z - d / 2, z1: z + d / 2 }, 'wood');
}
function itTable(x, y, z, rot = 0) {
  const w = rot ? 1.0 : 2.2, d = rot ? 2.2 : 1.0;
  box('wood', x - w / 2, x + w / 2, y + 0.72, y + 0.82, z - d / 2, z + d / 2, { tint: [0.58, 0.42, 0.28] });
  for (const dx of [-w / 2 + 0.12, w / 2 - 0.12]) for (const dz of [-d / 2 + 0.12, d / 2 - 0.12]) {
    box('wood', x + dx - 0.05, x + dx + 0.05, y, y + 0.72, z + dz - 0.05, z + dz + 0.05, { tint: [0.45, 0.32, 0.20] });
  }
  WORLD.col({ x0: x - w / 2, x1: x + w / 2, y0: y, y1: y + 0.82, z0: z - d / 2, z1: z + d / 2 }, 'wood');
}
function itFountain(x, y, z) {
  DECOR.place(PF.fountain(), x, y, z, 0, { nocol: true });
  WORLD.col({ x0: x - 1.35, x1: x + 1.35, y0: y, y1: y + 0.82, z0: z - 1.35, z1: z + 1.35 }, 'concrete');
  pondAdd({ shape: 'disc', x, y: y + 0.62, z, r: 1.13, seg: 8, rings: 5, rot: Math.PI / 8, jet: 0.6, bed: 0.32, vis: 0.55, calm: 0.8, foam: 0.6 });
  pondAdd({ shape: 'disc', x, y: y + 1.505, z, r: 0.47, seg: 16, rings: 4, jet: 1, bed: 0.04, vis: 1, foam: 0.5 });
}
/* Mur de soutènement en moellons avec couronnement, le long d'un axe. */
function itRetain(axis, fixed, a0, a1, y0, y1) {
  if (axis === 'x') {
    box('drystone', a0, a1, y0, y1, fixed - 0.22, fixed + 0.22, { tint: IT_STONE });
    box('ashlar', a0, a1, y1, y1 + 0.09, fixed - 0.28, fixed + 0.28, { tint: [0.80, 0.77, 0.70], collide: false });
  } else {
    box('drystone', fixed - 0.22, fixed + 0.22, y0, y1, a0, a1, { tint: IT_STONE });
    box('ashlar', fixed - 0.28, fixed + 0.28, y1, y1 + 0.09, a0, a1, { tint: [0.80, 0.77, 0.70], collide: false });
  }
}
/* Garde-corps en bois (terrasse de la rampe, comme le segment de la capture) :
   poteaux et deux lisses en timber, collision fine sur toute la longueur. */
function itWoodRail(x, z0, z1, y) {
  const tint = [0.42, 0.30, 0.19];
  for (let z = z0; z <= z1 + 0.01; z += 1.15) box('timber', x - 0.05, x + 0.05, y, y + 1.0, z - 0.05, z + 0.05, { tint, collide: false });
  box('timber', x - 0.045, x + 0.045, y + 0.92, y + 1.02, z0, z1, { tint, collide: false });
  box('timber', x - 0.035, x + 0.035, y + 0.48, y + 0.56, z0, z1, { tint, collide: false });
  WORLD.col({ x0: x - 0.07, x1: x + 0.07, y0: y, y1: y + 1.02, z0, z1 }, 'wood');
}

/* Îlots pleins : le village est un tissu serré de maisons de deux niveaux,
   soubassement de moellons, enduit crème, toit de tuiles. Aucun clocher :
   la référence n'en fait pas un repère. */
function itBlocks() {
  // pourtour ouest et est, en segments décalés
  for (const [z0, z1, h, t] of [[-40, -22, 7.6, 0], [-22, -4, 6.8, 1], [-4, 14, 7.8, 2], [14, 30, 7.0, 3], [30, 40, 7.4, 4]])
    itSolid(-32, -29, z0, z1, h, 'e', t, { stoneH: 2.2 });
  for (const [z0, z1, h, t] of [[-40, -24, 7.2, 5], [28, 40, 7.0, 6]])
    itSolid(29, 32, z0, z1, h, 'w', t, { stoneH: 2.0 });
  // rangées sud et nord derrière les départs
  itSolid(-32, -14, 38, 40, 7.6, 'n', 1, { stoneH: 2.2 });
  itSolid(-14, 2, 38, 40, 6.9, 'n', 2, { stoneH: 2.4 });
  itSolid(2, 16, 38, 40, 7.5, 'n', 3, { stoneH: 2.2 });
  itSolid(16, 32, 38, 40, 7.1, 'n', 4, { stoneH: 2.0 });
  itSolid(-32, -10, -40, -38.6, 6.8, 's', 5, { baseY: 3.4, stoneH: 1.2 });
  itSolid(25, 32, -40, -24, 7.0, 'ws', 6, { baseY: 3.4, stoneH: 1.2 });

  // maison étroite de la fourche (v3) : reculée et resserrée pour tenir au
  // centre du cadre comme sur la capture ; pignon sud presque nu — une seule
  // fenêtre sombre au centre, plaque au lys au-dessus, soubassement de
  // moellons gris sur un tiers de la hauteur, ni enseigne ni plante ni tuyau.
  itSolid(-1.6, 3.4, 10, 20, 6.2, 'new', 2, { stoneH: 2.1, chimney: false });
  itFacade('s', -1.6, 3.4, 10, 20, (M) => {
    const xc = 2.5, y0 = 3.55, y1 = 4.95, w = 1.0; // fenêtre unique, centrée
    M.save().color([0.07, 0.06, 0.05]).local(1);
    lbox(M, 'dark', xc - w / 2, xc + w / 2, y0, y1, 0.01, 0.05);
    M.color([0.26, 0.18, 0.11]);
    lbox(M, 'paintwood', xc - w / 2 - 0.07, xc - w / 2, y0 - 0.02, y1 + 0.07, 0.01, 0.09);
    lbox(M, 'paintwood', xc + w / 2, xc + w / 2 + 0.07, y0 - 0.02, y1 + 0.07, 0.01, 0.09);
    lbox(M, 'paintwood', xc - w / 2 - 0.07, xc + w / 2 + 0.07, y1, y1 + 0.07, 0.01, 0.09);
    lbox(M, 'paintwood', xc - 0.03, xc + 0.03, y0, y1, 0.03, 0.07);
    lbox(M, 'paintwood', xc - w / 2, xc + w / 2, (y0 + y1) / 2 - 0.025, (y0 + y1) / 2 + 0.025, 0.03, 0.07);
    M.color([0.80, 0.77, 0.70]);
    lbox(M, 'ashlar', xc - w / 2 - 0.12, xc + w / 2 + 0.12, y0 - 0.09, y0 - 0.01, 0.0, 0.14);
    M.restore();
    M.place(PF.cyPot(1), xc + 0.28, y0 - 0.01, 0.10, 0.4, { nocol: true }); // petit pot sur l'appui
    // plaque au lys au-dessus de la fenêtre
    const B = M.buf('itplaque', xc, 5.55, 0.04), pw = 0.34;
    M.save().color([1, 1, 1]);
    const a = M.v(B, xc - pw, 5.22, 0.045, 0, 0, 1, 0, 1), b = M.v(B, xc + pw, 5.22, 0.045, 0, 0, 1, 1, 1);
    const c = M.v(B, xc + pw, 5.90, 0.045, 0, 0, 1, 1, 0), d = M.v(B, xc - pw, 5.90, 0.045, 0, 0, 1, 0, 0);
    M.quadI(B, a, b, c, d);
    M.color([0.55, 0.50, 0.43]).local(1); lbox(M, 'ashlar', xc - pw - 0.03, xc + pw + 0.03, 5.19, 5.93, 0.0, 0.035);
    M.restore();
  });
  // maisons de premier plan qui cadrent la rue du départ (v3) : à gauche,
  // enduit beige et garde-corps en bois sur la terrasse de la rampe ; à
  // droite, maison haute collée à l'axe du départ, fenêtres brunes rares.
  itSolid(-14, -6.2, 25, 38, 7.0, 'en', 0, { stoneH: 2.4 });
  itSolid(6.2, 14, 25, 38, 7.6, 'wn', 4, { stoneH: 2.6 });
  itSolid(-14, -9.5, 19.5, 25, 6.6, 'en', 3, { stoneH: 2.2 }); // fond gauche, derrière la terrasse (dégage la porte de l'appartement z 17-18,6)
  // sud-ouest : dos de la rampe gauche et de l'appartement
  itSolid(-29, -14, 22, 38, 7.8, 'en', 0, { stoneH: 2.4 });
  // sud-est : maisons au sud du marché, dos de la ruelle droite
  itSolid(14, 29, 28, 38, 7.2, 'nw', 4, { stoneH: 2.0 });
  // est du marché et de la rue droite
  itSolid(28, 32, 10, 28, 7.6, 'w', 1, { stoneH: 1.4 });
  itSolid(17, 32, -24, 10, 7.4, 'wns', 3, { stoneH: 2.1 });
  // bloc entre Long Hall, rue gauche et Mid
  itSolid(-25, -14, -22, 2, 7.2, 'esn', 5, { stoneH: 2.2 });
  // nord-ouest au-dessus de la cave : maisons du plateau T
  itSolid(-29, -10, -38.6, -26, 6.8, 'se', 6, { baseY: 3.4, stoneH: 1.2 });
  // dos sud du Mid, entre appartement et tunnel : rangée de petites fenêtres
  // sombres en fond de la fourche, comme sur la capture
  itSolid(-8, 11, 5, 10, 6.2, 'nse', 7, { stoneH: 2.2 });
}

/* Rues, places, tunnel, pont : les niveaux montent du départ CT (0,4)
   au marché et au Mid (0,8), puis au plateau T (3,4). */
function itStreets() {
  // départ CT et fourche (v3) : rue de pavés entre les deux maisons de
  // premier plan, rampe presque continue à gauche, ruelle basse à droite
  itDeck(-6.2, 6.2, 25, 38, 0.4);
  ramp(-6.2, -1.6, 9, 25, 'z', 1.6, 0.4, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.06 });
  { // peau de pavés inclinée sur les marches : la rampe se lit comme une pente continue, la collision RAMPS reste la même
    const M = DECOR, ang = Math.atan2(1.2, 16), len = Math.hypot(16, 1.2);
    M.save().move(-3.9, 1.03, 17).rotX(-ang).color(IT_COBBLE).world(1);
    M.box('cobble', 4.6, 0.07, len + 0.1);
    M.restore();
  }
  itDeck(-9.5, -6.2, 13, 25, 1.15); // terrasse au garde-corps de bois, au-dessus de la rampe
  itRetain('z', -6.35, 13, 25, 0.3, 1.15);
  itWoodRail(-6.45, 13.4, 24.6, 1.15);
  itDeck(3.4, 9, 10, 25, 0.52); // ruelle droite, plus basse, vers le marché (0,8)
  itDeck(-8, -6.2, 9, 13, 1.6); // raccord haut de rampe -> rue gauche
  // rue gauche en terrasses vers le Mid et le plateau
  itDeck(-14, -8, 10, 18, 1.6);
  itDeck(-14, -8, 2, 10, 2.0);
  itDeck(-14, -8, -6, 2, 2.4);
  itDeck(-14, -8, -14, -6, 2.8);
  itDeck(-14, -8, -18, -14, 3.0);
  // Mid et sa terrasse nord, sous le pont
  itDeck(-8, 11, -12, 5, 0.8);
  itDeck(-8, 11, -18, -12, 1.2);
  itRetain('x', -12, -8, -4, 0.4, 1.2);
  itRetain('x', -12, 8, 11, 0.4, 1.2);
  // escaliers du Mid et de la rue droite vers le plateau T
  ramp(-2, 2, -24, -18, 'z', 3.4, 1.2, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.14 });
  ramp(13, 17, -24, -18, 'z', 3.4, 1.6, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.14 });
  itRetain('x', -24, -10, -2, 1.4, 3.4);
  itRetain('x', -24, 2, 13, 1.4, 3.4);
  itRetain('x', -24, 17, 27, 1.8, 3.4);
  // rue droite en terrasses
  itDeck(11, 17, -18, -12, 1.6);
  itDeck(11, 17, -12, -2, 1.2);
  itDeck(11, 17, -2, 2, 0.8);
  // marché : cour pavée resserrée, fontaine décalée, étals, coin poubelles
  itDeck(9, 28, 12, 28, 0.8);
  itFountain(19, 0.8, 21);
  itStall(13.5, 0.8, 16, 0, [0.55, 0.40, 0.32]);
  itStall(15, 0.8, 25, Math.PI / 2, [0.46, 0.49, 0.41]);
  itStall(24, 0.8, 16.5, Math.PI / 2, [0.63, 0.56, 0.43]);
  itStall(24.5, 0.8, 25, 0, [0.50, 0.46, 0.41]);
  DECOR.place(PF.dumpster(), 26.6, 0.8, 14.2, -0.2, { tint: { paint: [0.36, 0.39, 0.36] } }); // coin poubelles à l'est, hors de l'axe de la fourche
  for (const [x, z, r] of [[25.4, 15.4, 0.4], [27.0, 15.8, 1.2], [25.0, 13.6, 2.1]])
    DECOR.place(PF.trashBag(), x, 0.8, z, r, { nocol: true });
  for (const [x, z, r, t] of [[12.5, 20, 0.2, [0.72, 0.48, 0.26]], [21.5, 14, -0.3, [0.62, 0.34, 0.26]], [26, 20.5, 0.5, [0.52, 0.58, 0.34]], [16, 27, 0.1, [0.74, 0.66, 0.40]]])
    DECOR.place(PF.fruitCrate(), x, 0.8, z, r, { nocol: true, tint: t });
  // tunnel couvert marché -> rue droite : voûte, portails en arc, fenêtres
  itDeck(11, 17, 2, 12, 0.8); // tunnel plat, même niveau que le marché 'cobble', [0.64, 0.61, 0.55], { mat: 'cobble' });
  const tunTint = [0.93, 0.84, 0.68];
  wallOpen('plaster', 'z', 11.18, 0.36, 2, 12, 0.4, 4.2, [
    { a0: 5.2, a1: 6.6, b0: 2.2, b1: 3.6 }, { a0: 8.6, a1: 10.0, b0: 2.2, b1: 3.6 },
  ], { tint: tunTint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', 16.82, 0.36, 2, 12, 0.4, 4.2, [
    { a0: 5.2, a1: 6.6, b0: 2.2, b1: 3.6 }, { a0: 8.6, a1: 10.0, b0: 2.2, b1: 3.6 },
  ], { tint: tunTint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('drystone', 'x', 12.18, 0.36, 10.8, 17.2, 0.4, 4.2, [
    { a0: 12.0, a1: 16.0, b0: 0.4, b1: 3.7, arch: 0.9 },
  ], { tint: [0.82, 0.78, 0.68], frameMat: 'ashlar', frameTint: PAL.stone, frameW: 0.16 });
  wallOpen('drystone', 'x', 1.82, 0.36, 10.8, 17.2, 0.4, 4.2, [
    { a0: 12.0, a1: 16.0, b0: 0.4, b1: 3.7, arch: 0.9 },
  ], { tint: [0.82, 0.78, 0.68], frameMat: 'ashlar', frameTint: PAL.stone, frameW: 0.16 });
  itSlab(10.8, 17.2, 1.8, 12.2, 4.6, 'plaster', tunTint);
  pitchedRoof(10.8, 17.2, 1.8, 12.2, 4.6, tunTint, rngOf(5511), { chimney: false, roofTint: IT_ROOF });
  DECOR.place(PF.hangLamp(false), 14, 4.35, 5, 0, { nocol: true });
  DECOR.place(PF.hangLamp(false), 14, 4.35, 9, 0, { nocol: true });
  // pont du Mid : tablier au-dessus du passage nord-sud, rampes des deux côtés
  itDeck(-4, 8, -14, -11, 3.2);
  ramp(-8, -4, -14, -11, 'x', 2.8, 3.2, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.14 });
  ramp(8, 14, -14, -11, 'x', 3.2, 1.2, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.14 });
  box('drystone', -4, -3.4, 0.8, 3.2, -14, -11, { tint: IT_STONE });
  box('drystone', 7.4, 8, 0.8, 3.2, -14, -11, { tint: IT_STONE });
  wallOpen('drystone', 'x', -11.18, 0.36, -4, 8, 0.8, 2.4, [
    { a0: -1.5, a1: 5.5, b0: 0, b1: 2.25, arch: 0.7 },
  ], { tint: [0.82, 0.78, 0.68], frameMat: 'ashlar', frameTint: PAL.stone, frameW: 0.14 });
  railing(-14.05, -14.05, 3.2, -4, 8, 'x', null, [0.20, 0.19, 0.18]);
  railing(-10.95, -10.95, 3.2, -4, 8, 'x', null, [0.20, 0.19, 0.18]);
  // couvertures basses décalées des axes de route
  for (const [x, y, z, s, r] of [
    [-5.4, 0.4, 35.5, 1.0, 0.2], [5.4, 0.4, 35.5, 1.0, -0.1], [-13, 1.6, 13, 1.0, 0.1],
    [-6.8, 0.8, 3.5, 1.1, 0], [9.8, 0.8, -8, 1.0, 0.15], [-6.8, 1.2, -16.5, 1.0, 0],
    [15.8, 1.2, -6, 1.0, 0.1], [12.2, 1.6, -15, 1.0, 0], [26.5, 0.8, 13.5, 1.0, 0.2],
  ]) itCrate(x, y, z, s, r);
  for (const [x, y, z] of [[-12.8, 2.0, 6], [9.8, 0.8, 3.5], [15.8, 0.8, 0.5], [-6.8, 2.8, -9], [26.5, 0.8, 26.5]])
    itBarrel(x, y, z);
}

/* Long Hall : couloir long et étroit côté ouest, voûtes et fenêtres sur la
   rue gauche, palier vers l'appartement, escalier de cave au nord. */
function itLongHall() {
  const tint = [0.94, 0.85, 0.69], inner = [0.98, 0.93, 0.84];
  // sol du couloir, percé au-dessus de l'escalier de cave (x -29..-26,5)
  itDeck(-26.5, -25, -26, 12, 2.6, 'pavers', [0.72, 0.68, 0.60]);
  itDeck(-29, -26.5, -17, 12, 2.6, 'pavers', [0.72, 0.68, 0.60]);
  itDeck(-29, -26.5, -26, -24, 2.6, 'pavers', [0.72, 0.68, 0.60]);
  ramp(-29, -26.5, -24, -17, 'z', 0.2, 2.6, 'pavers', [0.70, 0.66, 0.58], { mat: 'stone' });
  railing(-26.45, -26.45, 2.6, -22.6, -18.4, 'z', [0.75, 2.05], [0.22, 0.20, 0.18]);
  // mur ouest plein, mur est percé de fenêtres et des portes palier/corridor
  wallOpen('plaster', 'z', -28.82, 0.36, -26, 12, 2.6, 3.4, [
    { a0: -18, a1: -16.6, b0: 1.1, b1: 2.5 }, { a0: -6, a1: -4.6, b0: 1.1, b1: 2.5 }, { a0: 4, a1: 5.4, b0: 1.1, b1: 2.5 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -25.18, 0.36, -24, 2, 2.6, 3.4, [
    { a0: -20, a1: -18.6, b0: 1.1, b1: 2.5 }, { a0: -10, a1: -8.6, b0: 1.1, b1: 2.5 }, { a0: -2, a1: -0.6, b0: 1.1, b1: 2.5 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', -25.82, 0.36, -29, -26.5, 2.6, 3.4, [], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', 11.82, 0.36, -29, -25, 2.6, 3.4, [], { tint, frameTint: [0.38, 0.28, 0.18] });
  itSlab(-29, -25, -26, 12, 6.0, 'plaster', inner);
  pitchedRoof(-29, -25, -26, 12, 6.0, tint, rngOf(5512), { chimney: false, roofTint: IT_ROOF });
  itBeams(-28.8, -25.2, -25.6, 11.6, 5.82, true);
  for (const z of [-20, -10, 0, 7]) DECOR.place(PF.hangLamp(false), -27, 5.82, z, 0, { nocol: true });
  itCrate(-28.2, 2.6, 11.0, 0.95, 0.2); itBarrel(-25.8, 2.6, -14);
  // corridor nord vers le plateau T
  itDeck(-25, -8, -26, -22, 3.0, 'cobble');
  ramp(-10, -8, -26, -22, 'x', 3.4, 3.0, 'cobble', IT_COBBLE, { mat: 'cobble', stepH: 0.14 });
  itRetain('x', -22, -25, -14, 2.2, 3.0);
}

/* Appartement : deux niveaux praticables entre rue gauche et Long Hall.
   Rez cuisine/séjour, escalier le long du mur ouest avec palier sur le
   Long Hall, chambre à l'étage et balcon sur la rue gauche. */
function itApartment() {
  const tint = [0.94, 0.85, 0.69], inner = [0.99, 0.94, 0.86];
  itDeck(-25, -14, 2, 22, 1.2, 'pavers', [0.74, 0.70, 0.62]);
  // murs extérieurs en deux registres
  wallOpen('plaster', 'z', -14.18, 0.36, 2, 22, 0.8, 3.2, [
    { a0: 5.0, a1: 6.4, b0: 1.3, b1: 2.7 }, { a0: 11.0, a1: 12.4, b0: 1.3, b1: 2.7 },
    { a0: 17.0, a1: 18.6, b0: 0.4, b1: 2.8 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -14.18, 0.36, 2, 22, 4.0, 2.8, [
    { a0: 4.5, a1: 5.9, b0: 0.9, b1: 2.3 }, { a0: 10.0, a1: 11.6, b0: 0, b1: 2.35 },
    { a0: 16.0, a1: 17.4, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -24.82, 0.36, 2, 22, 0.8, 3.2, [
    { a0: 10.0, a1: 11.6, b0: 1.8, b1: 3.2, arch: 0.5 }, { a0: 14.0, a1: 15.4, b0: 1.3, b1: 2.7 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -24.82, 0.36, 2, 22, 4.0, 2.8, [
    { a0: 10.0, a1: 11.6, b0: 0, b1: 1.0 }, { a0: 16.0, a1: 17.4, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', 21.82, 0.36, -25, -14, 0.8, 3.2, [
    { a0: -21.0, a1: -19.6, b0: 1.3, b1: 2.7 }, { a0: -16.5, a1: -15.1, b0: 1.3, b1: 2.7 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', 21.82, 0.36, -25, -14, 4.0, 2.8, [
    { a0: -20.0, a1: -18.6, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', 2.18, 0.36, -25, -14, 0.8, 3.2, [
    { a0: -20.0, a1: -18.6, b0: 1.3, b1: 2.7 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', 2.18, 0.36, -25, -14, 4.0, 2.8, [
    { a0: -17.0, a1: -15.6, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  // cloisons : pièces à l'est, cage d'escalier à l'ouest
  wallOpen('plaster', 'z', -19, 0.24, 2, 22, 1.2, 2.8, [
    { a0: 10.0, a1: 11.6, b0: 0, b1: 2.35 }, { a0: 18.0, a1: 19.6, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  wallOpen('plaster', 'z', -19, 0.24, 2, 22, 4.0, 2.8, [
    { a0: 10.0, a1: 11.6, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  wallOpen('plaster', 'x', 12, 0.24, -19, -14, 1.2, 2.8, [
    { a0: -17.4, a1: -15.8, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  // plancher d'étage percé au-dessus de l'escalier ouest
  itSlab(-19, -14, 2, 22, 4.0);
  itSlab(-21.5, -19, 2, 8, 4.0);
  itSlab(-21.5, -19, 16, 22, 4.0);
  itSlab(-25, -21.5, 2, 4, 4.0);
  itDeck(-25, -24, 9.8, 11.8, 2.6, 'pavers', [0.72, 0.68, 0.60]);
  ramp(-24.5, -21.5, 4, 18, 'z', 4.0, 1.2, 'pavers', [0.80, 0.74, 0.64], { mat: 'stone' });
  railing(-21.45, -21.45, 4.0, 5.2, 15.5, 'z', [3.76, 1.7], [0.24, 0.20, 0.16]);
  itSlab(-25, -14, 2, 22, 6.8, 'plaster', inner);
  pitchedRoof(-25, -14, 2, 22, 6.8, tint, rngOf(4401), { roofTint: IT_ROOF });
  // balcon sur la rue gauche
  itSlab(-14, -12.2, 8, 16, 4.0, 'ashlar', PAL.stone);
  railing(-12.25, -12.25, 4.0, 8, 16, 'z', null, [0.20, 0.19, 0.18]);
  railing(8.05, 8.05, 4.0, -14, -12.2, 'x', null, [0.20, 0.19, 0.18]);
  railing(15.95, 15.95, 4.0, -14, -12.2, 'x', null, [0.20, 0.19, 0.18]);
  box('stone', -12.48, -12.24, 1.6, 3.82, 8.08, 8.32, { tint: PAL.stone });
  box('stone', -12.48, -12.24, 1.6, 3.82, 15.68, 15.92, { tint: PAL.stone });
  // volets et enseigne discrète
  const shut = IT_SHUTTERS[0];
  itFacade('e', -25, -14, 2, 22, (M) => {
    itWindow(M, 16.3, 2.1, 3.5, 1.4, shut, 'ajar', true);
    itWindow(M, 10.3, 2.1, 3.5, 1.4, shut, 'closed', true);
    itWindow(M, 17.3, 4.9, 6.3, 1.4, shut, 'ajar');
    itWindow(M, 5.3, 4.9, 6.3, 1.4, shut, 'closed');
  });
  itFacade('s', -25, -14, 2, 22, (M) => {
    itWindow(M, 4.7, 2.1, 3.5, 1.4, shut, 'closed', true);
    itWindow(M, 9.2, 2.1, 3.5, 1.4, shut, 'ajar', true);
    itWindow(M, 5.7, 4.9, 6.3, 1.4, shut, 'ajar');
  });
  // sols, poutres, mobilier contre les murs
  box('wood', -24.8, -14.2, 1.2, 1.225, 2.2, 21.8, { tint: [0.99, 0.88, 0.72], collide: false });
  box('wood', -18.8, -14.2, 4.0, 4.025, 2.2, 21.8, { tint: [0.99, 0.88, 0.72], collide: false });
  itBeams(-18.8, -14.2, 2.4, 21.6, 3.82, true); itBeams(-24.8, -14.2, 2.4, 21.6, 6.62, true);
  itRug(-16.5, 1.225, 16.5); itTable(-16.5, 1.225, 16.5, 0);
  itChair(-17.3, 1.225, 17.45, Math.PI); itChair(-15.7, 1.225, 15.55, 0, [0.24, 0.40, 0.32]);
  DECOR.place(PF.counter(), -15.2, 1.225, 5.5, Math.PI / 2, { nocol: true });
  WORLD.col({ x0: -16.4, x1: -14.05, y0: 1.225, y1: 2.225, z0: 4.7, z1: 6.3 }, 'wood');
  itCrate(-17.8, 1.225, 20.4, 0.95); itBarrel(-15.0, 1.225, 20.5);
  itRug(-16.5, 4.025, 16.5); itBed(-16.8, 4.025, 19.8, 0); itWardrobe(-18.35, 4.025, 14.5, 1);
  itTable(-16.5, 4.025, 6.5, 0); itChair(-17.3, 4.025, 7.45, Math.PI);
  itCrate(-15.0, 4.025, 3.2, 0.9);
  DECOR.place(PF.hangLamp(false), -16.5, 3.82, 16.5, 0, { nocol: true });
  DECOR.place(PF.hangLamp(false), -16.5, 6.62, 12, 0, { nocol: true });
  DECOR.dyn('cyPot', -12.65, 4.0, 8.7, 0.4, { a: [0] });
}

/* Maison des otages et cour T : plateau à 3,4, maison deux niveaux collée
   au départ Bravo, balcon et fenêtre de sniper sur le Mid, escalier de cave. */
function itHostageHouse() {
  const tint = [0.93, 0.83, 0.66], inner = [0.99, 0.94, 0.86];
  // plateau : cour T, bande sud sous le balcon, bande ouest, sol de la maison
  itDeck(7, 25, -39, -24, 3.4);
  itDeck(-10, 7, -26, -24, 3.4);
  itDeck(-10, -8, -39, -24, 3.4);
  itDeck(-8, 3, -39, -26, 3.4, 'pavers', [0.74, 0.70, 0.62]);
  itDeck(3, 7, -30, -26, 3.4, 'pavers', [0.74, 0.70, 0.62]);
  itDeck(6, 7, -39, -30, 3.4, 'pavers', [0.74, 0.70, 0.62]);
  ramp(3, 6, -38, -30, 'z', 3.4, 0.2, 'pavers', [0.70, 0.66, 0.58], { mat: 'stone' });
  railing(2.95, 2.95, 3.4, -36.2, -30.8, 'z', [2.68, 0.52], [0.22, 0.20, 0.18]);
  // murs extérieurs en deux registres
  wallOpen('plaster', 'x', -26.18, 0.36, -8, 7, 3.4, 2.8, [
    { a0: -6.0, a1: -4.6, b0: 1.0, b1: 2.4 }, { a0: -1.0, a1: 0.6, b0: 0, b1: 2.4 },
    { a0: 3.0, a1: 4.4, b0: 1.0, b1: 2.4 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', -26.18, 0.36, -8, 7, 6.2, 2.8, [
    { a0: -5.0, a1: -3.6, b0: 0.9, b1: 2.3 }, { a0: -0.8, a1: 0.8, b0: 0, b1: 2.35 },
    { a0: 3.0, a1: 4.4, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', 6.82, 0.36, -39, -26, 3.4, 2.8, [
    { a0: -36.5, a1: -35.1, b0: 1.0, b1: 2.4 }, { a0: -32.0, a1: -30.4, b0: 0, b1: 2.4 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', 6.82, 0.36, -39, -26, 6.2, 2.8, [
    { a0: -36.0, a1: -34.6, b0: 0.9, b1: 2.3 }, { a0: -29.5, a1: -28.1, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', -38.82, 0.36, -8, 7, 3.4, 2.8, [
    { a0: -5.0, a1: -3.6, b0: 1.0, b1: 2.4 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'x', -38.82, 0.36, -8, 7, 6.2, 2.8, [
    { a0: 2.0, a1: 3.4, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -7.82, 0.36, -39, -26, 3.4, 2.8, [
    { a0: -30.0, a1: -28.6, b0: 1.0, b1: 2.4 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  wallOpen('plaster', 'z', -7.82, 0.36, -39, -26, 6.2, 2.8, [
    { a0: -34.0, a1: -32.6, b0: 0.9, b1: 2.3 },
  ], { tint, frameTint: [0.38, 0.28, 0.18] });
  // cloisons : pièces ouest, hall et escaliers à l'est
  wallOpen('plaster', 'z', 1.5, 0.24, -39, -26, 3.4, 2.8, [
    { a0: -30.0, a1: -28.4, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  wallOpen('plaster', 'z', 1.5, 0.24, -39, -26, 6.2, 2.8, [
    { a0: -35.0, a1: -33.4, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  wallOpen('plaster', 'x', -32.5, 0.24, -5.5, 1.5, 3.4, 2.8, [
    { a0: -3.0, a1: -1.4, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  wallOpen('plaster', 'x', -32.5, 0.24, -5.5, 1.5, 6.2, 2.8, [
    { a0: -6.0, a1: -4.4, b0: 0, b1: 2.35 },
  ], { tint: inner, frameTint: [0.45, 0.33, 0.20] });
  // escalier intérieur ouest et plancher d'étage percé au-dessus
  ramp(-7.5, -5.5, -38, -30, 'z', 6.2, 3.4, 'pavers', [0.80, 0.74, 0.64], { mat: 'stone' });
  railing(-5.45, -5.45, 6.2, -35.0, -30.8, 'z', [5.15, 3.68], [0.24, 0.20, 0.16]);
  itSlab(-5.5, 7, -39, -26, 6.2);
  itSlab(-8, -5.5, -39, -38, 6.2);
  itSlab(-8, -5.5, -30, -26, 6.2);
  itSlab(-8, 7, -39, -26, 9.0, 'plaster', inner);
  pitchedRoof(-8, 7, -39, -26, 9.0, tint, rngOf(6607), { roofTint: IT_ROOF });
  // balcon sur le Mid
  itSlab(-3, 3, -26, -24.2, 6.2, 'ashlar', PAL.stone);
  railing(-24.25, -24.25, 6.2, -3, 3, 'x', null, [0.20, 0.19, 0.18]);
  railing(-3.05, -3.05, 6.2, -26, -24.2, 'z', null, [0.20, 0.19, 0.18]);
  railing(3.05, 3.05, 6.2, -26, -24.2, 'z', null, [0.20, 0.19, 0.18]);
  box('stone', -2.9, -2.66, 3.4, 6.02, -24.48, -24.24, { tint: PAL.stone });
  box('stone', 2.66, 2.9, 3.4, 6.02, -24.48, -24.24, { tint: PAL.stone });
  // volets, enseigne discrète, linge
  const shut = IT_SHUTTERS[1];
  itFacade('s', -8, 7, -39, -26, (M) => {
    itWindow(M, 2.7, 4.4, 5.8, 1.4, shut, 'ajar', true);
    itWindow(M, 11.7, 4.4, 5.8, 1.4, shut, 'closed', true);
    itWindow(M, 3.7, 7.1, 8.5, 1.4, shut, 'ajar');
    itWindow(M, 11.7, 7.1, 8.5, 1.4, shut, 'closed');
  });
  itFacade('e', -8, 7, -39, -26, (M) => {
    itWindow(M, 3.2, 4.4, 5.8, 1.4, shut, 'closed', true);
    itWindow(M, 3.7, 7.1, 8.5, 1.4, shut, 'ajar');
    itWindow(M, 10.2, 7.1, 8.5, 1.4, shut, 'closed');
  });
  // sols, poutres, mobilier des pièces d'otages
  box('wood', -7.8, 6.8, 3.4, 3.425, -38.8, -26.2, { tint: [0.99, 0.88, 0.72], collide: false });
  box('wood', -5.3, 6.8, 6.2, 6.225, -38.8, -26.2, { tint: [0.99, 0.88, 0.72], collide: false });
  itBeams(-7.8, -0.2, -38.6, -26.4, 6.02, true); itBeams(-7.8, 6.8, -38.6, -26.4, 8.82, true);
  itRug(-4, 3.425, -29.5); itTable(-4, 3.425, -29.5, 0);
  itChair(-4.8, 3.425, -28.55, Math.PI); itChair(-3.2, 3.425, -30.45, 0, [0.24, 0.40, 0.32]);
  itRug(-4, 3.425, -36); itTable(-4, 3.425, -36, 0); itChair(-4.8, 3.425, -35.05, Math.PI);
  itWardrobe(-6.9, 3.425, -27.2, 1); itCrate(1.8, 3.425, -27.4, 0.95); itBarrel(6.0, 3.425, -27.4);
  DECOR.place(PF.counter(), -6.5, 3.425, -37.8, 0, { nocol: true });
  WORLD.col({ x0: -7.35, x1: -5.65, y0: 3.425, y1: 4.425, z0: -39.0, z1: -36.6 }, 'wood');
  itRug(-3.5, 6.225, -29.5); itBed(-3.5, 6.225, -27.6, 0); itBed(4.8, 6.225, -37.6, 0, [0.24, 0.38, 0.42]);
  itWardrobe(-0.65, 6.225, -36.5, 1); itTable(3.5, 6.225, -29.5, 0); itChair(2.7, 6.225, -28.55, Math.PI);
  itCrate(6.0, 6.225, -27.4, 0.9);
  DECOR.place(PF.hangLamp(false), -4, 6.02, -32.5, 0, { nocol: true });
  DECOR.place(PF.hangLamp(false), -3.5, 8.82, -32.5, 0, { nocol: true });
  DECOR.place(PF.hangLamp(false), 3.5, 8.82, -32.5, 0, { nocol: true });
  // cour T : caisses, tonneaux, cyprès contre le mur nord
  itCrate(9.5, 3.4, -37.5, 1.1, 0.15); itCrate(23.5, 3.4, -27.5, 1.0, -0.1); itCrate(12, 3.4, -25.8, 0.95, 0.3);
  itBarrel(10.8, 3.4, -37.6); itBarrel(22.2, 3.4, -27.6); itBarrel(24, 3.4, -36.5);
  DECOR.place(PF.cyCypress(7.6, 15), 23.8, 3.4, -38.2, 0);
  DECOR.place(PF.cyOlive(4.2, 7), 9.2, 3.4, -25.6, 0.7);
}

/* Cave à vin : vraie pièce sous le plateau T et le Long Hall. Sol à 0,2,
   plafond à 3,0 sous la maison, 2,6 sous le couloir ; tonneaux couchés,
   piliers de moellons, lampes chaudes. Deux accès : escalier de la maison
   des otages à l'est, escalier du Long Hall à l'ouest. */
function itCellar() {
  const stone = [0.88, 0.84, 0.76];
  box('stone', -29, 7, -0.05, 0.2, -39, -17, { tint: [0.62, 0.59, 0.53] });
  // plafond principal, percé au-dessus de l'escalier de la maison
  box('stone', -24, 3, 3.0, 3.4, -39, -26, { tint: stone });
  box('stone', 3, 7, 3.0, 3.4, -30, -26, { tint: stone });
  box('stone', 6, 7, 3.0, 3.4, -39, -30, { tint: stone });
  box('stone', -29, -24, 2.2, 2.6, -32, -26, { tint: stone });
  // murs de la grande cave
  wallOpen('drystone', 'x', -26.18, 0.36, -24, 7, 0.2, 2.8, [], { tint: stone, frames: false });
  wallOpen('drystone', 'x', -38.82, 0.36, -24, 7, 0.2, 2.8, [], { tint: stone, frames: false });
  wallOpen('drystone', 'z', 6.82, 0.36, -39, -26, 0.2, 2.8, [], { tint: stone, frames: false });
  wallOpen('drystone', 'z', -24.18, 0.36, -39, -26, 0.2, 2.8, [
    { a0: -31.0, a1: -28.6, b0: 0, b1: 2.45, arch: 0.7 },
  ], { tint: stone, frameMat: 'ashlar', frameTint: PAL.stone, frameW: 0.14 });
  // murs de la branche ouest sous le Long Hall
  wallOpen('drystone', 'z', -28.82, 0.36, -32, -17, 0.2, 2.4, [], { tint: stone, frames: false });
  wallOpen('drystone', 'z', -24.18, 0.36, -26, -17, 0.2, 2.4, [], { tint: stone, frames: false });
  wallOpen('drystone', 'x', -17.18, 0.36, -29, -24, 0.2, 2.4, [], { tint: stone, frames: false });
  wallOpen('drystone', 'x', -31.82, 0.36, -29, -24, 0.2, 2.4, [], { tint: stone, frames: false });
  // piliers et linteaux d'arc dans la grande cave
  for (const x of [-18, -12, -6, 0]) {
    box('drystone', x - 0.35, x + 0.35, 0.2, 3.0, -32.85, -32.15, { tint: stone });
    box('ashlar', x - 0.5, x + 0.5, 2.55, 2.8, -32.95, -32.05, { tint: PAL.stone, collide: false });
  }
  box('drystone', -24, 3, 2.8, 3.0, -32.8, -32.2, { tint: stone, collide: false });
  // tonneaux couchés le long des murs, caisses et tonneaux debout
  for (const x of [-21, -19.4, -15, -13.4, -9, -7.4, -3, -1.4]) itWineBarrel(x, 0.2, -37.9, 0);
  for (const x of [-21, -19.4, -15, -13.4, -9, -7.4]) itWineBarrel(x, 0.2, -27.3, 0);
  for (const z of [-29.5, -27.9]) itWineBarrel(-27.9, 0.2, z, Math.PI / 2);
  itWineBarrel(-27.9, 0.2, -20.5, Math.PI / 2);
  itCrate(-22.8, 0.2, -27.6, 1.0, 0.2); itCrate(1.8, 0.2, -37.6, 1.0, -0.15); itCrate(-25.2, 0.2, -18.6, 0.95, 0.3);
  itBarrel(-22.6, 0.2, -37.4); itBarrel(5.9, 0.2, -27.4); itBarrel(-25.0, 0.2, -30.8);
  for (const [x, z] of [[-18, -32.5], [-6, -32.5], [1.5, -29], [-26.5, -29.8], [-26.5, -20.5]])
    DECOR.place(PF.hangLamp(false), x, 2.95, z, 0, { nocol: true });
}

/* Habillage minimal (v3) : deux petites enseignes éteintes au marché, un
   auvent de toile unie, quelques pots hors des axes. Ni linge, ni plantes
   grimpantes, ni lampadaires modernes — les façades restent nues. */
function itDressing() {
  const sign = (face, x0, x1, z0, z1, xc, y, idx, w = 2.0) => itFacade(face, x0, x1, z0, z1, (M) => itSignBoard(M, xc, y, w, 0.48, idx));
  sign('w', 28, 32, 10, 28, 9, 3.55, IT_SIGNS.mercato, 2.4);
  itFacade('w', 28, 32, 10, 28, (M) => awningStriped(M, 9, 3.25, 2.6, 0.9, [[0.62, 0.55, 0.45], [0.66, 0.59, 0.49]]));
  sign('n', 14, 29, 28, 38, 8, 3.55, IT_SIGNS.caffe, 1.9);
  // rangée de petites fenêtres sombres sur le bloc de fond de la fourche
  itFacade('s', -8, 11, 5, 10, (M) => {
    for (const xc of [2.5, 14.5, 17.5]) {
      M.save().color([0.08, 0.07, 0.06]).local(1);
      lbox(M, 'dark', xc - 0.4, xc + 0.4, 3.8, 5.0, 0.01, 0.05);
      M.color([0.28, 0.20, 0.13]);
      lbox(M, 'paintwood', xc - 0.47, xc - 0.4, 3.78, 5.07, 0.01, 0.08);
      lbox(M, 'paintwood', xc + 0.4, xc + 0.47, 3.78, 5.07, 0.01, 0.08);
      lbox(M, 'paintwood', xc - 0.47, xc + 0.47, 5.0, 5.07, 0.01, 0.08);
      lbox(M, 'paintwood', xc - 0.025, xc + 0.025, 3.8, 5.0, 0.03, 0.06);
      M.restore();
    }
  });
  for (const [x, y, z, k] of [
    [27.2, 0.8, 12.8, 3], [-13.2, 1.6, 16.2, 1], [10.2, 1.6, 4.2, 0], [24.2, 3.4, -25.2, 3],
  ]) DECOR.dyn('cyPot', x, y, z, x * 0.31 + z * 0.17, { a: [k] });
}

function itGreenery() {
  // presque rien : un olivier discret sur la rue gauche, loin des façades de la fourche
  DECOR.place(PF.cyOlive(4.0, 11), -13.3, 2.8, -13.2, 0.9);
}

function itBackdrop() {
  const R = rngOf(20261214);
  for (let i = 0; i < 32; i++) { // blocs simples et pâles en fond, comme sur la capture
    const a = (i / 32) * TAU + R() * 0.08, d = 88 + R() * 44;
    const x = Math.cos(a) * d, z = Math.sin(a) * d * 1.08;
    farBuilding(x, z, 10 + R() * 12, 9 + R() * 10, 7 + R() * 8, R.pick(IT_TINTS), R);
  }
}

/* Répartition du sol : pavés des places, moellons des ruelles, asphalte
   sous les îlots. Le dessus des dalles porte l'essentiel du rendu. */
function itGround() {
  const S = SPLAT, W = S.w * S.ppm, H = S.d * S.ppm, out = new Uint8Array(W * H * 4), N = makeNoise(1214);
  const rects = [
    [2, -6.2, 6.2, 25, 38], [2, 9, 28, 12, 28], [2, -10, 25, -39, -24],
    [1, -6.2, -1.6, 9, 25], [1, 3.4, 9, 10, 25], [1, -14, -8, -18, 18],
    [1, -8, 17, -18, 5], [1, 11, 17, -24, 12],
  ];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = S.x0 + (i + 0.5) / S.ppm, z = S.z0 + (j + 0.5) / S.ppm, o = (j * W + i) * 4;
    let r = 0, g = 0, b = 0.72;
    for (const [ch, x0, x1, z0, z1] of rects) {
      if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      if (ch === 1) { r = 1; g = 0; b = 0; } else { r = 0; g = 1; b = 0; }
    }
    const n = N.fbm(x * 0.16, z * 0.16, 32, 32, 3);
    out[o] = Math.round(r * 255); out[o + 1] = Math.round(g * 255); out[o + 2] = Math.round(b * 255);
    out[o + 3] = Math.round((0.10 + n * 0.24) * 255);
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  MAT.ground = groundMat(t, [S.x0, S.z0, S.w, S.d], GROUND_ITALIA);
  const M = DECOR; WORLD.force = 'g';
  M.save().color([1, 1, 1]).local(1); M.aoFn = null;
  M.plane('ground', 280, 280, 1, 1);
  M.restore(); WORLD.force = null;
}

function italiaLevel() {
  IT_SIGN_N = 0;
  itBlocks();
  itStreets();
  itLongHall();
  itApartment();
  itHostageHouse();
  itCellar();
  itDressing();
  itGreenery();
  itBackdrop();
  itGround();
}

MAP_DEFS.italia = {
  type: 'close', // ruelles, tunnel, cave et intérieurs : armes courtes favorisées
  bounds: { x0: -32, x1: 32, z0: -40, z1: 40 },
  textures: ['plaster', 'plaster2', 'stone', 'drystone', 'brick', 'cobble', 'pavers', 'asphalt', 'rooftiles', 'wood', 'shutter', 'ashlar', 'concrete', 'crate', 'canvas', 'linge', 'cardboard', 'rollshutter', 'steel', 'paintwood', 'burlap', 'timber', 'rug'],
  surfaces: ['ripple'], // l'eau de la fontaine du marché (pondAdd)
  kit() { TEX.signs6 = itSignAtlas(); TEX.itplaque = itPlaqueAtlas(); TEX.cyfol = cyFloraAtlas(); },
  materials: (M) => itMaterials(M),
  sound: { pack: 'amb_floreal', bed: 0.34, fountain: 0.30,
    spots: [{ id: 'a_bird', every: [3, 9], gain: 0.32, dist: [9, 30], y: [4, 11] }] },
  art: { cam: [0.3, 2.0, 35.8], look: [0.5, 2.35, 16], fov: 55 }, // angle de la capture de référence
  landmarks: [[-13, 7.0, 12, 'balcon de l’appartement'], [0, 9.2, -25, 'balcon des otages']],
  splat: { x0: -48, z0: -56, w: 96, d: 112, ppm: 4 },
  near: { x: 42, z: 48 },
  far: 320,
  build() { italiaLevel(); },
  // Alpha/CT : cour basse au sud, face à la fourche
  spawns: [ // rue étroite entre les maisons de premier plan, face à la fourche
    [-4, 36.8], [-2, 37.2], [0, 36.8], [2, 37.2], [4, 36.8], [-3, 34.6],
    [1, 34.6], [4.2, 34.2], [-4.2, 32.4], [-1, 32.2], [2.2, 32.4], [0.4, 30.2],
  ],
  // Bravo/T : cour haute collée à la maison des otages (spawnsB, asymétrique)
  spawnsB: [
    [10, -37.5], [13, -38], [16, -37.5], [19, -38], [22, -37.5], [11, -34.5],
    [15, -34], [20, -34.5], [23, -33.5], [12, -30.5], [17, -30], [22, -29.5],
  ],
  /* Routes des bots : L rampe/appartement/Long Hall/cave, M fourche/Mid/maison,
     E ruelle droite/marché/tunnel/rue droite. */
  poi: [
    [-4, 0.75, 21, 'L'], [-13, 1.6, 17, 'L'], [-13.1, 4.0, 12, 'L', 1], [-11, 2.4, 0, 'L'],
    [-27, 2.6, -10, 'L'], [-12, 0.2, -32, 'L'], [-16, 3.0, -24, 'L'],
    [1, 0.4, 33, 'M'], [1, 0.8, 0, 'M'], [2, 3.2, -12.5, 'M'], [0, 1.2, -19, 'M'],
    [-3.5, 6.2, -29.5, 'M', 1], [16, 3.4, -32, 'M'],
    [8, 0.52, 21, 'E'], [18, 0.8, 20, 'E'], [14, 0.8, 7, 'E'], [14, 1.2, -7, 'E'], [15, 1.6, -19, 'E'],
  ],
  // domination asymétrique : A marché (CT), B Mid, C cave à vin (côté T, niveau bas lisible par le moteur)
  dom: [[15, 20], [1, -4], [-12, -32]],
  mecha: [[22, 20], [5, -6], [14, 7]],
  lane: (x) => (x < -14 ? 'L' : x > 10 ? 'E' : 'M'),
  sniper: [-13.1, 4.0, 12], // balcon de l'appartement sur la rue gauche
  coverZ: 34,
  heli: [30, 42],
  cam: 46,
  surface: () => 'concrete',
  zones: [
    [_t('Balcon du marché'), -14, -12.2, 8, 16],
    [_t('Appartement'), -25, -14, 2, 22],
    [_t('Maison des otages'), -8, 7, -39, -26],
    [_t('Passage de la cave'), -29, -24, -32, 10],
    [_t('Marché'), 9, 28, 12, 28],
    [_t('Cour des otages'), 7, 25, -39, -24],
    [_t('Carrefour'), -8, 11, -18, 5],
    [_t('Rue en terrasses'), -14, -8, -18, 18],
    [_t('Ruelle ouest'), -6.2, -1.6, 9, 25],
    [_t('Ruelle est'), 3.4, 17, -24, 25],
    [_t('Base Alpha'), -6.2, 6.2, 25, 38],
    [_t('Base Bravo'), 7, 25, -39, -24],
  ],
  skyPhoto: { key: 'kloofendal_48d', rot: 0.6223, gain: 1.8 },
  atmo: ATMO_ITALIA,
};
