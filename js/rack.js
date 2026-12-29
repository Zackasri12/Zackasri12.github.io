// Builds a generic server rack from plain geometry. It is an illustration, not a copy of any real site.
// The front faces +z. buildRack() returns the parts that main.js animates.
function buildRack(T) {
  const { PI, sin, cos } = Math, U = .21, W = 2.7, FZ = 1.25, PULL = 2;      // PULL: how far the screen drawer comes out, U: height of one rack unit, FZ: front of the units
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* ---------- materials ---------- */
  const metal = (color, roughness, metalness = .85) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const m = {
    frame: metal(0x26282c, .4, .7), dark: metal(0x2a2c31, .48, .7), body: metal(0x8f949a, .38), alu: metal(0xc6cacf, .3),
    face: metal(0x2b2e33, .4), hole: new T.MeshStandardMaterial({ color: 0x050506, roughness: .8 }), steel: metal(0xe3e5e8, .2, 1),
    copper: metal(0xd08a5a, .3, 1), board: new T.MeshStandardMaterial({ color: 0x10241c, roughness: .6 }),
    cable: new T.MeshStandardMaterial({ color: 0xc4003d, roughness: .45 }), white: new T.MeshStandardMaterial({ color: 0xf1f1f3, roughness: .5 }),
    led: new T.MeshBasicMaterial({ toneMapped: false }), lcd: new T.MeshBasicMaterial({ color: 0x9fd8ff, toneMapped: false }),
    screen: new T.MeshBasicMaterial({ color: 0x15171a, toneMapped: false })
  };
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o;
  };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  // Box with softly bevelled edges, so it catches the light
  const soft = (w, h, d, b = .012) => {
    const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath();
    return new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }).translate(0, 0, -d / 2 + b);
  };
  // Many copies of one shape: list of [x, y, z]
  const many = (geo, mat, parent, list) => {
    const o = new T.InstancedMesh(geo, mat, list.length), q = new T.Matrix4();
    list.forEach((p, i) => o.setMatrixAt(i, q.makeTranslation(...p))); parent.add(o); return o;
  };

  const root = new T.Group(), layers = {}, leds = [];
  const lights = (parent, list, colour = 0x3dff9a, busy = .5) => {
    const o = many(box(.03, .02, .012), m.led, parent, list), c = new T.Color(colour);
    const state = list.map(() => ({ p: rnd() * 20, r: 1.5 + rnd() * 7, busy: rnd() < busy })); list.forEach((_, i) => o.setColorAt(i, c)); leds.push({ o, c, state });
  };

  /* ---------- cabinet ---------- */
  const H = 24 * U, cab = new T.Group(); root.add(cab);
  for (const x of [-1, 1]) for (const z of [-1.42, 1.36]) mesh(soft(.16, H + .3, .16), m.frame, cab, x * 1.47, 0, z);
  for (const y of [-1, 1]) mesh(soft(3.1, .14, 3), m.frame, cab, 0, y * (H / 2 + .14), 0);
  for (const x of [-1, 1]) { mesh(soft(.03, H + .1, 2.66), m.frame, cab, x * 1.52, 0, -.02); mesh(box(.012, .02, 2.5), m.dark, cab, x * 1.54, 0, 0); }
  mesh(box(2.8, H, .03), m.dark, cab, 0, 0, -1.42);
  many(box(.05, .09, .012), m.hole, cab, [-1, 1].flatMap(x => Array.from({ length: 48 }, (_, i) => [x * 1.43, H / 2 - (i + .5) * U / 2, 1.443])));
  for (const x of [-1, 1]) for (const z of [-1.2, 1.2]) mesh(new T.CylinderGeometry(.09, .12, .14, 24), m.steel, cab, x * 1.3, -H / 2 - .27, z);
  many(box(2.2, .02, .06), m.hole, cab, Array.from({ length: 14 }, (_, i) => [0, H / 2 + .211, -1 + i * .15]));

  /* ---------- helpers for units ---------- */
  let slot = 0;                                                    // counts units down from the top
  const layer = (key, out, label) => { const g = new T.Group(); g.userData = { out, label }; root.add(g); return layers[key] = g; };
  const unit = (parent, h, face = m.face, depth = 2.3, body = m.body) => {
    const g = new T.Group(), hh = h * U; g.position.set(0, H / 2 - (slot + h / 2) * U, 0); slot += h; parent.add(g);
    mesh(soft(W, hh - .016, .05, .008), face, g, 0, 0, FZ);
    if (body) mesh(box(2.5, hh - .04, depth), body, g, 0, 0, FZ - depth / 2);
    many(new T.CylinderGeometry(.022, .022, .02, 12).rotateX(PI / 2), m.steel, g, [-1, 1].flatMap(x => h > 1 ? [[x * 1.3, hh / 2 - .07, FZ + .03], [x * 1.3, -hh / 2 + .07, FZ + .03]] : [[x * 1.3, 0, FZ + .03]]));
    return g;
  };
  const blank = n => { const g = unit(cab, n, m.dark, 0, null); many(box(.09, .02, .01), m.hole, g, Array.from({ length: 20 * n }, (_, i) => [-1.05 + i % 20 * .11, (n / 2 - .5 - (i / 20 | 0)) * U, FZ + .024])); };
  const F = FZ + .028;

  /* ---------- network: fibre tray, patch panel, two switches and their cables ---------- */
  const net = layer('net', 1);
  const tray = unit(net, 1, m.face, 1.6);
  many(box(.06, .07, .02), m.cable, tray, Array.from({ length: 24 }, (_, i) => [-1.1 + i * .075, 0, F]));
  const px = i => -1.12 + i * .078 + (i / 6 | 0) * .06;            // 24 ports in groups of six
  const patch = unit(net, 1, m.face, .5);
  many(box(.06, .066, .012), m.hole, patch, Array.from({ length: 24 }, (_, i) => [px(i) + .02, -.012, F]));
  many(box(.06, .018, .006), m.white, patch, Array.from({ length: 24 }, (_, i) => [px(i) + .02, .05, F]));
  blank(1);
  const switches = [0, 1].map(() => {
    const s = unit(net, 1, m.alu, 1.9);
    many(box(.06, .055, .012), m.hole, s, Array.from({ length: 48 }, (_, i) => [px(i % 24) - .06, i < 24 ? .036 : -.044, F]));
    many(box(.09, .05, .014), m.dark, s, [0, 1, 2, 3].map(i => [1.02 + (i % 2) * .11, i < 2 ? .036 : -.044, F]));
    lights(s, Array.from({ length: 24 }, (_, i) => [px(i) - .06, .08, F]), 0x3dff9a, .75); return s;
  });
  const wire = (a, b, r, sag, shift = 0) => {
    const v = (x, y, z) => new T.Vector3(x, y, z), my = (a[1] + b[1]) / 2;
    const c = new T.CatmullRomCurve3([v(a[0], a[1], F), v(a[0], a[1] - .01, F + .14), v((a[0] + b[0]) / 2 + shift, my, F + sag), v(b[0], b[1] + .01, F + .14), v(b[0], b[1], F)]);
    mesh(new T.TubeGeometry(c, 28, r, 8), m.cable, net);
  };
  const plugs = [];
  for (let i = 0; i < 24; i++) {
    if (i % 7 == 5) continue;
    const s = switches[i % 3 == 2 ? 1 : 0], a = [px(i) + .02, patch.position.y - .012], b = [px(i) - .06, s.position.y + (i % 2 ? .036 : -.044)];
    wire(a, b, .02, .26 + rnd() * .14, (rnd() - .5) * .08); plugs.push([...a, F + .04], [...b, F + .04]);
  }
  many(box(.05, .045, .09), m.white, net, plugs);
  for (let i = 0; i < 6; i++) wire([.55 + i * .075, tray.position.y], [1.02 + (i % 2) * .11, switches[i % 2].position.y + (i < 3 ? .036 : -.044)], .012, .42 + i * .02, .28);

  /* ---------- pull-out console: keyboard and screen ---------- */
  blank(1);
  const con = layer('console', 1.55), cu = unit(con, 1, m.alu, 0, null), SW = 2.3, SH = SW * .625;
  mesh(box(2.4, .03, 1.7), m.dark, cu, 0, -.07, FZ - .87);
  for (const x of [-1, 1]) mesh(box(.03, .1, 3.3), m.steel, cu, x * 1.24, -.03, FZ - 1.7);           // rails
  const keys = []; for (let r = 0; r < 5; r++) for (let i = 0; i < 16; i++) keys.push([-.9 + i * .11, -.035, FZ - .2 - r * .11]);
  many(box(.092, .03, .092), m.frame, cu, keys); mesh(box(.4, .012, .26), m.body, cu, 0, -.045, FZ - .86);
  const lid = new T.Group(); lid.position.set(0, -.02, FZ - 1.08); cu.add(lid);           // hinge at the back of the keyboard
  mesh(soft(SW + .12, SH + .12, .06), m.frame, lid, 0, SH / 2 + .06, 0);
  const shown = mesh(new T.PlaneGeometry(SW, SH), m.screen, lid, 0, SH / 2 + .06, .032); shown.castShadow = shown.receiveShadow = false;
  blank(1);

  /* ---------- servers: the first one has its lid off ---------- */
  const bays = (g, rows, cols, w, h, x0, colour) => {
    const at = Array.from({ length: rows * cols }, (_, i) => [x0 + (i % cols) * (w + .02), ((rows - 1) / 2 - (i / cols | 0)) * (h + .018), F]);
    many(soft(w, h, .03, .006), m.dark, g, at); many(box(w * .5, h * .34, .012), m.hole, g, at.map(p => [p[0] + w * .1, p[1], F + .016]));
    many(box(w > h ? .022 : w * .6, w > h ? h * .7 : .022, .02), m.steel, g, at.map(p => w > h ? [p[0] - w * .4, p[1], F + .02] : [p[0], p[1] - h * .4, F + .02]));
    lights(g, at.map(p => w > h ? [p[0] + w * .42, p[1] + h * .2, F + .02] : [p[0], p[1] + h * .42, F + .02]), colour, .6);
  };
  const s1 = layer('s1', 2.15), a = unit(s1, 2, m.alu, 0, null); bays(a, 3, 4, .54, .105, -.86, 0x59b7ff);
  mesh(box(2.5, .02, 2.3), m.body, a, 0, -.18, .1); for (const x of [-1, 1]) mesh(box(.02, .36, 2.3), m.body, a, x * 1.24, 0, .1); mesh(box(2.5, .36, .02), m.body, a, 0, 0, -1.04);
  mesh(box(2.3, .02, 1.4), m.board, a, 0, -.155, -.3);
  for (let i = 0; i < 6; i++) { mesh(soft(.36, .3, .2), m.dark, a, -1 + i * .4, 0, .68); mesh(new T.TorusGeometry(.12, .012, 8, 32), m.steel, a, -1 + i * .4, 0, .79); }
  for (const x of [-.55, .55]) {
    many(box(.5, .2, .008), m.steel, a, Array.from({ length: 22 }, (_, i) => [x, -.02, .2 - i * .024])); mesh(box(.54, .03, .56), m.copper, a, x, -.13, -.05);
    many(box(.012, .15, .62), m.frame, a, [-1, 1].flatMap(d => [0, 1, 2, 3].map(i => [x + d * (.34 + i * .04), -.06, -.05])));
  }
  mesh(soft(.6, .26, .5), m.body, a, .85, -.02, -.75); mesh(soft(.9, .06, .4), m.frame, a, -.5, -.1, -.75);
  const s2 = layer('s2', 1.05); bays(unit(s2, 2, m.alu), 3, 4, .54, .105, -.86, 0x59b7ff);
  const s3 = layer('s3', .3); bays(unit(s3, 2, m.alu), 3, 4, .54, .105, -.86, 0x59b7ff);

  /* ---------- storage and power ---------- */
  const st = layer('store', 1.3); bays(unit(st, 4, m.face), 2, 16, .13, .36, -1.13, 0x3dff9a);
  blank(1);
  const ups = layer('ups', 1.6), p = unit(ups, 4, m.dark);
  many(box(.62, .016, .012), m.hole, p, [-1, 1].flatMap(x => Array.from({ length: 14 }, (_, i) => [x * .78, .3 - i * .046, F])));
  mesh(soft(.62, .5, .03), m.frame, p, 0, .04, F); mesh(box(.4, .2, .01), m.hole, p, 0, .12, F + .018);
  many(box(.05, .1, .01), m.lcd, p, [0, 1, 2, 3, 4].map(i => [-.13 + i * .065, .12, F + .024])); lights(p, [[-.12, -.1, F + .02], [0, -.1, F + .02], [.12, -.1, F + .02]], 0x3dff9a, 0);

  /* ---------- mesh door, hinged on the right ---------- */
  const hc = document.createElement('canvas'); hc.width = hc.height = 64; const g = hc.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#000'; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); }
  const holes = new T.CanvasTexture(hc); holes.wrapS = holes.wrapT = T.RepeatWrapping; holes.repeat.set(34, 66); holes.anisotropy = 8;
  const door = new T.Group(); door.position.set(1.53, 0, 1.5); door.visible = false; root.add(door);
  for (const x of [-.06, -3]) mesh(soft(.13, H + .3, .07), m.frame, door, x, 0, 0);
  for (const y of [-1, 1]) mesh(soft(3.06, .13, .07), m.frame, door, -1.53, y * (H / 2 + .09), 0);
  const net2 = mesh(new T.PlaneGeometry(2.84, H + .1), new T.MeshStandardMaterial({ color: 0x1b1c20, metalness: .7, roughness: .4, alphaMap: holes, transparent: true, side: T.DoubleSide }), door, -1.53, 0, 0); net2.castShadow = false;
  mesh(soft(.06, .5, .06), m.steel, door, -2.99, 0, .06);

  /* ---------- name tags: a point on the right edge of a unit ---------- */
  const tag = (parent, y, text) => { const o = new T.Object3D(); o.position.set(W / 2 + .03, y, FZ); parent.add(o); return { o, text }; };
  const tags = [tag(net, tray.position.y, 'Cabling'), tag(net, switches[0].position.y, 'Networking'), tag(con, cu.position.y, 'Systems'),
    tag(s1, a.position.y, 'Code'), tag(st, st.children[0].position.y, 'Databases'), tag(ups, p.position.y, 'Maintenance')];

  const c = new T.Color();
  return {
    root, tags, materials: m, kit: { mesh, box, soft, many, metal },
    focus: new T.Vector3(0, cu.position.y + SH / 2 + .04, FZ - 1.08 + PULL),               // middle of the open screen
    explode(open, pull) {
      Object.values(layers).forEach(l => { l.position.z = l.userData.out * open; });
      con.position.z = Math.max(con.position.z, PULL * Math.min(1, pull * 1.6));
      const up = Math.max(0, Math.min(1, pull * 2 - 1)); lid.rotation.x = PI / 2 * (1 - up); lid.visible = pull > .02 || open > .02;
    },
    door(v) { door.visible = v > .02; door.rotation.y = 2.5 * (1 - v); },
    blink(t, night) {
      for (const { o, c: base, state } of leds) {
        state.forEach((s, i) => { const on = !s.busy || sin(t * s.r + s.p) + sin(t * s.r * 2.7 + s.p * 3) > -.4; o.setColorAt(i, c.copy(base).multiplyScalar(on ? 1 + night * 1.6 : .08)); });
        o.instanceColor.needsUpdate = true;
      }
    }
  };
}
