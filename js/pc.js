// Builds a generic desktop computer from plain geometry. It is an illustration, not a real model.
// The open side faces +z and the front fans face +x. It shares its materials and helpers with js/rack.js.
function buildPC(T, m, { mesh, box, soft, many, metal }) {
  const { PI } = Math, X = 3.9, Y = 3.9, Z = 1.8, root = new T.Group(), parts = {};
  const part = (key, x, y, z, out) => { const g = new T.Group(); g.position.set(x, y, z); g.userData = { at: g.position.clone(), out: new T.Vector3(...out) }; root.add(g); return parts[key] = g; };
  const glow = m.glow = new T.MeshBasicMaterial({ color: 0xf2500f, toneMapped: false });
  const pcb = new T.MeshStandardMaterial({ color: 0x15181c, roughness: .55, metalness: .3 }), gold = metal(0xd9b36a, .3, 1);

  /* ---------- case ---------- */
  const shell = new T.Group(); root.add(shell);
  for (const x of [-1, 1]) for (const z of [-1, 1]) mesh(soft(.1, Y, .1), m.frame, shell, x * (X / 2 - .05), 0, z * (Z / 2 - .05));
  for (const y of [-1, 1]) for (const z of [-1, 1]) mesh(soft(X, .1, .1), m.frame, shell, 0, y * (Y / 2 - .05), z * (Z / 2 - .05));
  mesh(box(X - .06, Y - .06, .04), m.dark, shell, 0, 0, -Z / 2 + .03);
  mesh(box(X - .1, .05, Z - .1), m.dark, shell, 0, -Y / 2 + .04, 0); mesh(box(X - .1, .04, Z - .1), m.dark, shell, 0, Y / 2 - .04, 0);
  many(box(.07, .012, 1.2), m.hole, shell, Array.from({ length: 22 }, (_, i) => [-1.6 + i * .15, Y / 2 - .015, 0]));
  mesh(box(.04, Y - .1, Z - .1), m.dark, shell, -X / 2 + .03, 0, 0);
  for (const x of [-1, 1]) mesh(soft(.4, .1, Z - .2), m.frame, shell, x * 1.45, -Y / 2 - .05, 0);
  mesh(box(X - .16, .04, Z - .2), m.frame, shell, 0, -1.06, 0);                                    // shelf above the power supply

  /* ---------- fans ---------- */
  const rotors = [];
  const fan = (parent, size, x, y, z) => {
    const g = new T.Group(), r = size * .45, s = new T.Shape(), a = size / 2, hole = new T.Path(); g.position.set(x, y, z); parent.add(g);
    s.moveTo(-a, -a); s.lineTo(a, -a); s.lineTo(a, a); s.lineTo(-a, a); s.closePath(); hole.absarc(0, 0, r, 0, PI * 2, true); s.holes.push(hole);
    mesh(new T.ExtrudeGeometry(s, { depth: size * .16, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 1, curveSegments: 40 }), m.frame, g, 0, 0, -size * .08);
    mesh(new T.TorusGeometry(r - .012, size * .018, 8, 56), glow, g, 0, 0, size * .09).castShadow = false;
    const spin = new T.Group(); g.add(spin); rotors.push(spin);
    mesh(new T.CylinderGeometry(size * .13, size * .13, size * .13, 28).rotateX(PI / 2), m.dark, spin);
    for (let i = 0; i < 7; i++) { const b = new T.Group(); b.rotation.z = i * PI * 2 / 7; spin.add(b); mesh(box(size * .15, r - size * .13, .014).translate(0, (r + size * .13) / 2, 0), m.face, b).rotation.y = .6; }
    return g;
  };
  const front = part('front', X / 2 - .14, .02, 0, [1, 0, 0]);
  for (const i of [-1, 0, 1]) fan(front, 1.2, 0, i * 1.24, 0).rotation.y = PI / 2;
  fan(shell, .95, -X / 2 + .2, 1.2, -.1).rotation.y = -PI / 2;

  /* ---------- motherboard ---------- */
  const board = part('board', -.3, .42, -.78, [0, 0, .35]);
  mesh(box(2.55, 2.75, .05), pcb, board);
  mesh(soft(.3, 1.15, .22), m.dark, board, -1.1, .72, .12); mesh(soft(1.0, .24, .18), m.dark, board, -.42, 1.2, .1);     // power stage covers
  mesh(soft(.62, .62, .05), m.body, board, -.35, .6, .05); mesh(soft(.44, .44, .06), m.steel, board, -.35, .6, .1);        // processor
  mesh(soft(.55, .55, .08), m.dark, board, .72, -.95, .06);
  for (const y of [-.38, -1.12]) mesh(soft(1.7, .07, .1), m.frame, board, -.25, y, .06);
  many(box(.05, 1.1, .09), m.frame, board, [0, 1, 2, 3].map(i => [.42 + i * .1, .6, .05]));
  many(new T.CylinderGeometry(.035, .035, .09, 14).rotateX(PI / 2), m.body, board, Array.from({ length: 12 }, (_, i) => [i < 7 ? -.88 : -.8 + (i - 7) * .16, i < 7 ? .22 + i * .13 : .96, .07]));
  many(box(.06, .035, .02), m.body, board, Array.from({ length: 34 }, (_, i) => [-1.15 + i * 7 % 23 * .1, -1.3 + (i * 5 % 9) * .09, .035]));
  many(box(.04, .012, .012), gold, board, Array.from({ length: 30 }, (_, i) => [-.98 + i * .05, -.345, .05]));

  /* ---------- parts that lift off ---------- */
  const ram = part('ram', .12 + .15, 1.02, -.68, [0, 0, 1.05]);
  for (let i = 0; i < 4; i++) { mesh(soft(.045, 1.08, .34), m.alu, ram, -.15 + i * .1, 0, .17); mesh(box(.034, 1.02, .03), glow, ram, -.15 + i * .1, 0, .352).castShadow = false; }

  const cooler = part('cooler', -.65, 1.02, -.62, [0, 0, 1.75]);
  mesh(soft(.5, .5, .07), m.copper, cooler, 0, 0, .02);
  many(box(.86, .92, .014), m.alu, cooler, Array.from({ length: 22 }, (_, i) => [0, 0, .24 + i * .034]));
  const pipes = [-.3, -.18, .18, .3].flatMap(x => [-.26, .26].map(y => [x, y, .55]));
  many(new T.CylinderGeometry(.034, .034, .86, 14).rotateX(PI / 2), m.copper, cooler, pipes);
  mesh(soft(.88, .94, .04), m.dark, cooler, 0, 0, 1.0); many(new T.SphereGeometry(.036, 14, 10), m.copper, cooler, pipes.map(p => [p[0], p[1], 1.02]));

  const ssd = part('ssd', -.62, -.12, -.71, [0, 0, .95]);
  mesh(soft(.95, .24, .035), pcb, ssd); many(soft(.2, .17, .03, .006), m.hole, ssd, [[-.28, 0, .03], [-.04, 0, .03], [.2, 0, .03]]); mesh(box(.04, .2, .02), gold, ssd, .47, 0, .01);

  const gpu = part('gpu', -.3, -.62, .12, [0, 0, 2.05]);
  mesh(soft(2.7, 1.02, .34, .03), m.face, gpu); mesh(box(2.6, .92, .02), m.alu, gpu, 0, 0, -.19);
  for (const x of [-.86, 0, .86]) fan(gpu, .82, x, 0, .14);
  mesh(box(2.3, .03, .03), glow, gpu, 0, .5, .15).castShadow = false; mesh(box(.04, 1.06, .5), m.steel, gpu, -1.38, 0, -.05);
  mesh(box(1.3, .06, .08), gold, gpu, .1, -.54, -.12);

  const psu = part('psu', -.85, -1.5, -.05, [0, 0, 1.5]);
  mesh(soft(1.7, .74, 1.45, .02), m.dark, psu); mesh(box(1.1, .34, .01), m.body, psu, 0, 0, .73);
  many(box(1.0, .02, .012), m.hole, psu, [0, 1, 2, 3].map(i => [0, -.1 + i * .065, .737]));
  const drive = part('drive', .95, -1.5, .1, [0, 0, .7]);
  mesh(soft(1.0, .66, 1.1), m.frame, drive); mesh(soft(.9, .24, .06), m.alu, drive, 0, .15, .56); mesh(soft(.9, .24, .06), m.alu, drive, 0, -.15, .56);

  /* ---------- sleeved cables between the shelf and the board ---------- */
  const v = (...p) => new T.Vector3(...p);
  for (let i = 0; i < 8; i++) {
    const c = new T.CatmullRomCurve3([v(1.32 - i * .035, -1.05, -.35), v(1.4 - i * .02, -.5, -.3), v(1.35, .1 + i * .05, -.34), v(1.0, .12 + i * .06, -.62)]);
    mesh(new T.TubeGeometry(c, 30, .022, 8), m.cable, shell);
  }

  /* ---------- glass side ---------- */
  const pane = new T.MeshStandardMaterial({ color: 0x9aa4ae, roughness: .06, metalness: .2, transparent: true, opacity: .13, depthWrite: false });
  const glass = part('glass', 0, 0, Z / 2 + .02, [0, 0, 2.6]); mesh(box(X, Y, .03), pane, glass).castShadow = false;

  // Name tags: a point on the left edge of each part
  const tag = (key, x, y, z, text) => { const o = new T.Object3D(); o.position.set(x, y, z); parts[key].add(o); return { o, text }; };
  const tags = [tag('ram', -.15, .5, .34, 'Memory'), tag('cooler', -.44, -.12, 1, 'CPU cooler'), tag('board', -1.28, -.36, .05, 'Motherboard'),
    tag('ssd', -.48, 0, .03, 'SSD'), tag('gpu', -1.36, 0, .15, 'Graphics card'), tag('psu', -.85, 0, .72, 'Power supply')];

  return {
    root, tags,
    explode(open) {
      for (const g of Object.values(parts)) g.position.copy(g.userData.at).addScaledVector(g.userData.out, open);
      pane.opacity = .13 * Math.max(0, 1 - open * 1.8); glass.visible = pane.opacity > .004;
    },
    turn(angle) { rotors.forEach((r, i) => { r.rotation.z = angle + i; }); }
  };
}
