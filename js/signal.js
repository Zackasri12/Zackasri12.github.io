// Builds the path of a mobile signal indoors: fibre cable -> radio unit -> feeder cable -> splitter -> ceiling antennas -> phone.
// Generic shapes, not real models or a real site. Shares materials and helpers with js/rack.js.
function buildSignal(T, m, { mesh, box, soft, many, metal }) {
  const { PI, sin, cos } = Math, root = new T.Group(), v = (...p) => new T.Vector3(...p);
  const std = (color, roughness = .5, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness });
  const shellWhite = std(0xe9e7e3, .42), rubber = std(0x191a1c, .62, .1), yarn = std(0xd8a93a, .75), tile = std(0x4a4744, .8), pcb = std(0x15181c, .55, .3), brass = metal(0xd9b36a, .3, 1);
  const rod = (r, len, mat, parent, x, y, z, axis = 'y', r2 = r) => {
    const g = new T.CylinderGeometry(r, r2, len, 28); if (axis == 'x') g.rotateZ(PI / 2); if (axis == 'z') g.rotateX(PI / 2); return mesh(g, mat, parent, x, y, z);
  };
  const tube = (points, r, mat, parent, n = 90) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), n, r, 14), mat, parent);
  const plug = (parent, x, y, z) => { rod(.085, .16, m.steel, parent, x, y, z); many(new T.TorusGeometry(.086, .008, 6, 24).rotateX(PI / 2), m.body, parent, [-.04, 0, .04].map(d => [x, y + d, z])); };

  /* ---------- ceiling: a strip of tiles ---------- */
  const CY = 1.5;
  for (const x of [-1.05, .3, 1.65]) mesh(soft(1.29, .05, 1.5), tile, root, x - .3, CY, 0);
  for (const z of [-.78, .78]) mesh(soft(4.1, .09, .06), m.frame, root, 0, CY, z);
  for (const x of [-2.02, -.675, .675, 2.02]) mesh(soft(.06, .09, 1.6), m.frame, root, x, CY, 0);

  /* ---------- ceiling antennas ---------- */
  const dome = new T.LatheGeometry([[0, -.27], [.1, -.265], [.22, -.235], [.33, -.17], [.41, -.08], [.45, 0], [.47, .015], [.47, .055], [0, .055]].map(p => new T.Vector2(...p)), 64);
  const antennas = [-.35, 1.3].map(x => {
    const g = new T.Group(); g.position.set(x, CY - .1, .12); root.add(g);
    mesh(dome, shellWhite, g); mesh(new T.TorusGeometry(.472, .012, 8, 64).rotateX(PI / 2), m.glow, g, 0, .03, 0).castShadow = false;
    rod(.05, .62, m.steel, g, 0, .34, 0); plug(g, 0, .3, 0); return g;
  });
  // Rings of signal under each antenna
  const waves = antennas.flatMap((a, k) => [0, 1, 2].map(i => {
    const mat = new T.MeshBasicMaterial({ color: 0xf2500f, transparent: true, depthWrite: false, toneMapped: false });
    const o = new T.Mesh(new T.TorusGeometry(1, .011, 8, 90).rotateX(PI / 2), mat); a.add(o); return { o, mat, at: i / 3 + k * .17 };
  }));

  /* ---------- splitter and feeder cables above the ceiling ---------- */
  mesh(soft(.86, .24, .3, .02), m.alu, root, -1.2, 2.02, .12); mesh(box(.5, .012, .18), m.body, root, -1.2, 2.145, .12);
  for (const [x, s] of [[-1.7, -1], [-.7, 1]]) rod(.075, .16, m.steel, root, x, 2.02, .12, 'x');
  const F = .068;
  tube([v(-1.5, -1.56, .05), v(-1.5, -1.78, .05), v(-1.78, -1.94, 0), v(-2.2, -1.62, 0), v(-2.24, -.6, 0), v(-2.24, .8, 0), v(-2.22, 1.72, .05), v(-2.06, 2.0, .12), v(-1.76, 2.02, .12)], F, rubber, root, 160);
  tube([v(-.64, 2.05, .12), v(-.48, 2.05, .12), v(-.36, 1.98, .12), v(-.35, 1.82, .12)], F, rubber, root, 40);
  tube([v(-.64, 1.99, .12), v(-.2, 1.96, .16), v(.4, 1.99, .2), v(.98, 2.02, .16), v(1.24, 1.98, .12), v(1.3, 1.82, .12)], F, rubber, root);
  for (const y of [-.9, .1, 1.0]) mesh(soft(.24, .07, .2), m.steel, root, -2.24, y, 0);

  /* ---------- remote radio unit ---------- */
  const radio = new T.Group(); radio.position.set(-1.2, -.62, 0); root.add(radio);
  rod(.07, 2.5, m.body, radio, 0, .12, -.42); for (const y of [-.45, .45]) mesh(soft(.5, .12, .26), m.steel, radio, 0, y, -.3);
  mesh(soft(1.16, 1.6, .26, .03), m.body, radio); mesh(box(1.0, 1.42, .02), pcb, radio, 0, 0, .14);
  mesh(soft(.4, .4, .05), m.steel, radio, -.2, .36, .17); mesh(soft(.3, .3, .05), m.dark, radio, .28, .4, .17); mesh(soft(.72, .34, .06), m.alu, radio, 0, -.18, .17);
  many(box(.07, .05, .04), m.dark, radio, Array.from({ length: 16 }, (_, i) => [-.4 + i % 8 * .115, -.48 - (i / 8 | 0) * .1, .16])); many(box(.8, .012, .012), brass, radio, [[0, .1, .155], [0, .07, .155]]);
  const hinge = new T.Group(), cover = new T.Group(); hinge.position.set(-.58, 0, .16); cover.position.set(.58, 0, -.16); radio.add(hinge); hinge.add(cover);   // the cover opens like a door
  mesh(soft(1.16, 1.6, .06, .02), shellWhite, cover, 0, 0, .19); many(box(.022, 1.46, .2), shellWhite, cover, Array.from({ length: 19 }, (_, i) => [-.522 + i * .058, 0, .3]));
  mesh(soft(.34, .44, .22, .01), shellWhite, cover, 0, .1, .31);
  const status = mesh(box(.12, .018, .01), m.glow, cover, 0, .22, .425); status.castShadow = false;
  for (const x of [-.3, 0]) plug(radio, x, -.86, .05); mesh(soft(.2, .12, .16), m.dark, radio, .32, -.85, .05);

  /* ---------- fibre cable, opened layer by layer ---------- */
  const fy = -1.86, fz = .72, jacket = new T.Group(), strength = new T.Group(); root.add(jacket, strength);
  rod(.175, 1.5, rubber, jacket, 1.75, fy, fz, 'x'); mesh(new T.TorusGeometry(.15, .026, 10, 40).rotateY(PI / 2), m.dark, jacket, 1.0, fy, fz);
  many(box(.5, .012, .004), m.body, jacket, [[1.75, fy + .03, fz + .174]]);
  rod(.135, 1.1, yarn, strength, 1.3, fy, fz, 'x');
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2, s = rod(.02, 1.14, yarn, strength, 1.28, fy + sin(a) * .13, fz + cos(a) * .13, 'x'); s.rotation.y = sin(i * 5) * .02; }
  // Loose tubes in the usual order: blue, orange, green, brown, grey, white
  const tubes = [0x1f6fd1, 0xe8701a, 0x2f9e57, 0x7a4a2a, 0x8b9096, 0xeeeeea], paths = [];
  rod(.03, 1.0, m.steel, root, .85, fy, fz, 'x');
  tubes.forEach((c, i) => {
    const a = i / 6 * PI * 2, y = fy + sin(a) * .078, z = fz + cos(a) * .078; rod(.037, 1.1, std(c, .4), root, .78, y, z, 'x');
    const p = new T.CatmullRomCurve3([v(.24, y, z), v(-.02, y + sin(a) * .1, z + cos(a) * .1), v(-.45, -1.92 + sin(a) * .1, .5 + cos(a) * .07), v(-.8, -1.8 + sin(a) * .03, .2 + cos(a) * .03), v(-.88, -1.52, .05 + i * .01)]);
    mesh(new T.TubeGeometry(p, 60, .011, 8), m.cable, root); paths.push(p);
  });
  const PULSES = 18, pulses = many(new T.SphereGeometry(.026, 12, 10), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), root, Array.from({ length: PULSES }, () => [0, -9, 0]));

  /* ---------- phone ---------- */
  const phone = new T.Group(); phone.position.set(1.3, -.5, .3); phone.rotation.set(-.12, -.25, .06); root.add(phone);
  mesh(soft(.66, 1.3, .08, .025), m.alu, phone); mesh(box(.6, 1.22, .006), m.screen, phone, 0, 0, .043);
  for (let i = 0; i < 4; i++) mesh(box(.07, .1 + i * .085, .008), m.glow, phone, -.165 + i * .11, -.14 + i * .0425, .05).castShadow = false;
  mesh(box(.16, .012, .008), m.body, phone, 0, -.54, .05);

  const tag = (parent, x, y, z, text) => { const o = new T.Object3D(); o.position.set(x, y, z); parent.add(o); return { o, text }; };
  const tags = [tag(root, -.76, 2.1, .2, 'Splitter'), tag(root, 1.24, 1.98, .16, 'Feeder cable'), tag(antennas[1], .46, -.02, 0, 'Ceiling antenna'),
    tag(phone, .33, .05, .04, 'Phone'), tag(radio, .58, -.68, .1, 'Radio unit'), tag(jacket, 1.9, fy + .1, fz + .1, 'Fibre cable')];

  const q = new T.Matrix4(), p3 = new T.Vector3(); let open = 0;
  const api = {
    root, tags,
    explode(o) {
      open = o; hinge.rotation.y = -o * 1.95; jacket.position.x = (o - 1) * .82; strength.position.x = (o - 1) * .5;
      antennas.forEach(a => { a.position.y = CY - .1 - o * .2; });
    },
    // t: seconds. Light runs along the fibres, rings leave the antennas.
    run(t) {
      for (let i = 0; i < PULSES; i++) { paths[i % 6].getPoint((t * .42 + i * .381) % 1, p3); pulses.setMatrixAt(i, q.makeTranslation(p3.x, p3.y, p3.z)); } pulses.instanceMatrix.needsUpdate = true;
      for (const { o, mat, at } of waves) { const k = (t * .3 + at) % 1; o.position.y = -.3 - k * .95; o.scale.set(.34 + k * .5, 1, .34 + k * .5); mat.color.copy(m.glow.color); mat.opacity = Math.min(1, k * 6) * (1 - k) * (.25 + open * .65); }
    }
  };
  api.run(.4); return api;
}
