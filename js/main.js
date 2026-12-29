// Scroll position -> pose -> 3D scene. Edit POSES to change the camera work, THEMES to change the colours.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)');

  // The white card on the first screen shows the projects in random order, and opens the one it shows.
  // It waits while someone points at it, and stays on one project with reduced motion.
  {
    const pick = document.getElementById('pick'), name = pick.querySelector('em'), all = [...document.querySelectorAll('#projects article')];
    let now = null, bag = [];
    const show = () => {
      if (!bag.length) bag = all.filter(a => a != now);
      now = bag.splice(Math.random() * bag.length | 0, 1)[0];
      name.textContent = now.querySelector('h3').textContent; pick.href = '#' + now.id;
    };
    pick.querySelector('b').textContent = all.length; show();
    setInterval(() => {
      if (still.matches || document.hidden || scrollY > innerHeight || pick.matches(':hover, :focus-visible')) return;
      name.classList.add('off'); setTimeout(() => { if (!pick.matches(':hover, :focus-visible')) show(); name.classList.remove('off'); }, 300);
    }, 2800);
  }
  const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  // The visitor's choice colours the first screen (top, mid), the accents (acc) and the cables and fan lights (cable).
  const THEMES = {
    red: { name: 'Red', acc: '#ee3d48', cable: '#e0121f', top: '#6d0d16', mid: '#8f101b' },
    orange: { name: 'Orange', acc: '#ff6a2b', cable: '#f2500f', top: '#a5633a', mid: '#d04604' },
    teal: { name: 'Teal', acc: '#2fc9c4', cable: '#14b5b1', top: '#3f7d79', mid: '#0a7672' },
    white: { name: 'White', acc: '#ececea', cable: '#e6e6e4', top: '#77706a', mid: '#5f5751' }
  };
  const PAGE = '#080607', INK = '#f6f3f3';
  const NIGHT = '#040405', NIGHT_INK = '#f3f4f6';

  // el + at: where on the page the pose is reached (0 = section top, 1 = bottom, at mid-screen).
  // x, y: -1..1 across the screen. s: size. r: rotation. open: units out. night: lights off.
  // label: name tags. con: rack screen pulled out and in focus. door: 1 = closed.
  const POSES = [
    { el: '#experience', at: .93, wide: { x: .25, y: -2.1, s: .98 }, tall: { x: -.3, y: -1.2, s: .56 }, r: [.2, -.5, 0] },
    { el: '#skills', at: .24, wide: { x: .25, y: -.04, s: .98 }, tall: { x: -.3, y: .4, s: .56 }, r: [.34, .3, 0], open: .3 },
    { el: '#skills', at: .42, wide: { x: .25, y: -.04, s: .96 }, tall: { x: -.44, y: .4, s: .54 }, r: [.4, .62, 0], open: 1, label: 1 },
    { el: '#skills', at: .78, wide: { x: .25, y: -.04, s: .96 }, tall: { x: -.4, y: .4, s: .54 }, r: [.3, .42, 0], open: 1, label: 1 },
    { el: '#hardware', at: .1, wide: { x: 1.9, y: -.04, s: .96 }, tall: { x: 2.4, y: .4, s: .54 }, r: [.3, 1, 0], open: .4 },
    { el: '#signal', at: .84, wide: { x: 1.9, y: .1, s: 1.6 }, tall: { x: 2.6, y: .3, s: 1.1 }, r: [.06, -1, 0] },
    { el: '#internship', at: .32, wide: { x: .46, y: .1, s: 1.75 }, tall: { x: 0, y: .3, s: 1.2 }, r: [.06, -.62, 0], night: 1 },
    { el: '#internship', at: .8, wide: { x: .44, y: -.25, s: 1.75 }, tall: { x: 0, y: .16, s: 1.2 }, r: [-.04, -.2, 0], night: 1 },
    { el: '#work', at: .5, wide: { x: .44, y: 0, s: 1.2 }, tall: { x: 0, y: .3, s: .9 }, r: [.1, -.5, 0] },
    { el: '#record', at: .9, wide: { x: .34, y: -2.1, s: 1 }, tall: { x: -.14, y: -1.4, s: .7 }, r: [.1, .2, 0] },
    { el: '#contact', at: .5, wide: { x: .34, y: 0, s: 1.04 }, tall: { x: -.2, y: .34, s: .7 }, r: [.1, -.5, 0], door: 1 }
  ];
  // The same for the computer. open: case opened and parts apart.
  const PC_POSES = [
    { el: '#skills', at: .78, wide: { x: -2, y: 0, s: 1.05 }, tall: { x: -2.6, y: .42, s: .7 }, r: [.2, .5, 0] },
    { el: '#hardware', at: .14, wide: { x: -.4, y: 0, s: 1.12 }, tall: { x: .1, y: .42, s: .72 }, r: [.16, -.42, 0] },
    { el: '#hardware', at: .42, wide: { x: -.3, y: .02, s: .98 }, tall: { x: .36, y: .42, s: .58 }, r: [.26, -.62, 0], open: 1, label: 1 },
    { el: '#hardware', at: .76, wide: { x: -.3, y: .02, s: .98 }, tall: { x: .34, y: .42, s: .58 }, r: [.2, -.5, 0], open: 1, label: 1 },
    { el: '#signal', at: .1, wide: { x: -2, y: .2, s: 1.05 }, tall: { x: -2.6, y: .42, s: .7 }, r: [.16, -.2, 0], open: .2 },
    { el: '#internship', at: .95, wide: { x: -2, y: .2, s: 1.05 }, tall: { x: -2.6, y: .42, s: .7 }, r: [.16, -.2, 0] },
    { el: '#record', at: .9, wide: { x: .8, y: -2.1, s: .44 }, tall: { x: .66, y: -1.4, s: .3 }, r: [.1, -.2, 0] },
    { el: '#contact', at: .5, wide: { x: .8, y: -.44, s: .44 }, tall: { x: .66, y: .08, s: .3 }, r: [.1, -.62, 0] }
  ];

  // The same for the fibre, radio unit and antennas
  const SIGNAL_POSES = [
    { el: '#hardware', at: .78, wide: { x: 2, y: 0, s: 1.05 }, tall: { x: 2.6, y: .42, s: .6 }, r: [0, -.5, 0] },
    { el: '#signal', at: .14, wide: { x: .36, y: 0, s: 1.1 }, tall: { x: 0, y: .4, s: .6 }, r: [-.02, .42, 0] },
    { el: '#signal', at: .42, wide: { x: .3, y: 0, s: 1.06 }, tall: { x: -.2, y: .4, s: .56 }, r: [.04, .24, 0], open: 1, label: 1 },
    { el: '#signal', at: .76, wide: { x: .3, y: 0, s: 1.06 }, tall: { x: -.2, y: .4, s: .56 }, r: [.02, .06, 0], open: 1, label: 1 },
    { el: '#internship', at: .1, wide: { x: 2, y: .1, s: 1.05 }, tall: { x: 2.6, y: .42, s: .6 }, r: [0, -.4, 0], open: .3 }
  ];

  /* ---------- colour themes ---------- */
  let theme = 'red', onTheme = () => {};
  try { theme = localStorage.getItem('amirul-theme') || theme; } catch {}
  if (!THEMES[theme]) theme = 'red';
  $$('.swatches').forEach(b => {
    b.setAttribute('role', 'group'); b.setAttribute('aria-label', 'Page colour');
    b.innerHTML = Object.entries(THEMES).map(([k, t]) => `<button type="button" data-k="${k}"><i style="--c:${t.acc}"></i>${t.name}</button>`).join('');
    b.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (!k) return; setTheme(k); try { localStorage.setItem('amirul-theme', k); } catch {} };
  });
  function setTheme(k) {
    theme = html.dataset.theme = k;
    $$('.swatches button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k == k));
    for (const n of ['acc', 'top', 'mid']) html.style.setProperty('--' + n, THEMES[k][n]);
    onTheme(); if (!html.classList.contains('live')) paint(0, 1);
  }

  /* ---------- scroll to pose ---------- */
  let vw = 1, vh = 1, narrow = false, keys = [], pcKeys = [], sigKeys = [];
  const HALF_H = Math.tan(14 * Math.PI / 180) * 16;                 // half the view height at the rack, in 3D units
  const fitFor = () => narrow ? Math.min(.96, HALF_H * vw / vh / 2.05) : Math.min(1, HALF_H * vw / vh / 5);
  // Last value is `cut`: how far down the picture reaches on upright screens before the words start (0..1).
  const flat = p => {
    const q = narrow ? p.tall : p.wide, cut = Math.min(.56, (vh - 372) / vh);
    const y = narrow ? q.y + .56 - cut : q.y, s = narrow ? q.s * cut / .56 : p.open ? q.s * Math.min(1, vw / vh / 1.78) : q.s;
    return [q.x, y, s, ...p.r, p.open || 0, p.night || 0, p.label || 0, narrow ? 0 : p.con || 0, p.door || 0, cut];
  };
  function measure() {
    vw = innerWidth || 1280; vh = innerHeight || 720;               // a page opened in a hidden tab can report 0
    narrow = vw / vh <= 1.1;
    const at = p => { const r = $(p.el).getBoundingClientRect(); return { y: r.top + scrollY + r.height * p.at - vh / 2, v: flat(p) }; };
    keys = POSES.map(at); pcKeys = PC_POSES.map(at); sigKeys = SIGNAL_POSES.map(at);
  }
  function target(keys) {
    const y = scrollY; let i = 0; while (i < keys.length - 2 && y > keys[i + 1].y) i++;
    const a = keys[i], b = keys[i + 1]; let k = clamp((y - a.y) / (b.y - a.y || 1));
    k = still.matches ? Math.round(k) : k * k * (3 - 2 * k);
    return a.v.map((v, j) => lerp(v, b.v[j], k));
  }

  /* ---------- page colours follow the night value ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const shown = { bg: rgb(PAGE), css: '' };
  function paint(night, ease) {
    const want = rgb(PAGE), n = rgb(NIGHT);
    shown.bg = shown.bg.map((c, i) => Math.abs(want[i] - c) < .5 ? want[i] : lerp(c, want[i], ease));
    const css = `rgb(${shown.bg.map((c, i) => Math.round(lerp(c, n[i], night)))})`;
    if (css != shown.css) { shown.css = css; html.style.setProperty('--bg', css); }
    html.style.setProperty('--ink', night > .45 ? NIGHT_INK : INK);
  }
  /* ---------- current section in the header, sliding photos ---------- */
  const links = $$('header nav a').map(a => [a, $(a.getAttribute('href'))]), strip = $('.strip');
  $$('.run ul').forEach(u => { for (let i = 0; i < 3; i++) { const c = u.cloneNode(true); c.setAttribute('aria-hidden', 'true'); u.after(c); } });
  function chrome() {
    html.classList.toggle('past', scrollY > 30);
    for (const [a, e] of links) { const r = e.getBoundingClientRect(), here = r.top < innerHeight / 2 && r.bottom > innerHeight / 2; if (here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
    const a = strip.getBoundingClientRect(), row = strip.firstElementChild;
    if (a.top < innerHeight && a.bottom > 0) row.style.transform = `translateX(${-clamp((innerHeight - a.top) / (innerHeight + a.height)) * Math.max(0, row.scrollWidth - strip.clientWidth)}px)`;
  }

  /* ---------- faint squares behind the first screen, brighter near the pointer ---------- */
  {
    const c = $('#pixels'), g = c.getContext('2d'), CELL = 18; let cols = 0, rows = 0, cells = [], px = -999, py = -999, wait = 0;
    const draw = () => {
      wait = 0; g.clearRect(0, 0, c.width, c.height);
      cells.forEach((v, i) => {
        const x = i % cols * CELL, y = (i / cols | 0) * CELL, near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 190), a = v * (.05 * (1 - y / c.height) + near * .13);
        if (a > .003) { g.fillStyle = `rgba(255,255,250,${a})`; g.fillRect(x + 1, y + 1, CELL - 2, CELL - 2); }
      });
    };
    const fill = () => { c.width = c.clientWidth || 1; c.height = c.clientHeight || 1; cols = Math.ceil(c.width / CELL); rows = Math.ceil(c.height / CELL); let q = 11; cells = Array.from({ length: cols * rows }, () => { q = q * 16807 % 2147483647; return Math.pow(q / 2147483647, 3); }); draw(); };
    new ResizeObserver(fill).observe(c);
    if (!still.matches) $('#top').addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; wait ||= requestAnimationFrame(draw); });
  }

  /* ---------- headings come into focus word by word ---------- */
  if (!still.matches && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .3 });
    $$('h2').forEach(h => {
      let n = 0;
      (function split(p) {
        [...p.childNodes].forEach(c => {
          if (c.nodeType == 1) return split(c);
          const f = document.createDocumentFragment();
          c.data.split(/(\s+)/).forEach(w => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--n', n++); s.textContent = w; f.append(s); });
          c.replaceWith(f);
        });
      })(h);
      h.classList.add('focus'); seen.observe(h);
    });
  }

  /* ---------- full-screen menu ---------- */
  const menu = $('#menu');
  $('.open').onclick = () => menu.showModal();
  menu.onclick = e => { if (e.target.closest('.close, a')) menu.close(); };

  setTheme(theme); measure(); paint(target(keys)[7], 1); chrome();
  addEventListener('resize', () => { measure(); chrome(); }); addEventListener('load', measure); document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('scroll', chrome, { passive: true });

  /* ---------- 3D ---------- */
  function start() {
    const T = THREE, P = Math.PI, canvas = $('#view');
    const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
    gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 1, 60); cam.position.z = 16;
    const halfH = HALF_H;
    const key = new T.DirectionalLight(0xffffff, 2.6); key.position.set(-5, 7, 9); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 28 }); key.shadow.radius = 4; key.shadow.bias = -.0008; key.shadow.normalBias = .02;
    scene.add(key);
    const rack = buildRack(T), rig = new T.Group(), m = rack.materials; rig.add(rack.root); scene.add(rig);
    const pc = buildPC(T, m, rack.kit), desk = new T.Group(); desk.add(pc.root); scene.add(desk);
    const sig = buildSignal(T, m, rack.kit), site = new T.Group(); site.add(sig.root); scene.add(site);
    // Two lights from behind draw the dark edges against the dark page
    const rims = [[-9, 5, -6], [9, 4, -5]].map(p => { const l = new T.DirectionalLight(0xdfe8ff, 3); l.position.set(...p); scene.add(l); return l; });

    // Studio reflections: a room in the page colour with white light panels
    const pmrem = new T.PMREMGenerator(gl); let env;
    function studio() {
      const room = new T.Scene(), add = (c, k, w, h, x, y, z) => {
        const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); room.add(o);
      };
      room.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.MeshBasicMaterial({ color: new T.Color('#4c4d50'), side: T.BackSide })));
      add('#fff', 7, 9, 5, 0, 11, 3); add('#fff', 6, 3, 14, -11, 2, 4); add('#fff', 5, 2, 14, 11, 0, 3); add('#fff', 1.4, 7, 3, 4, 6, 12); add('#fff', 4, 8, 3, 0, 5, -12);
      add('#000', 1, 5, 12, 7, -3, 10); add('#000', 1, 12, 4, 0, -11, 2);
      env?.dispose(); env = pmrem.fromScene(room, .02); scene.environment = env.texture;
      room.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    const cable = new T.Color(THEMES[theme].cable); m.cable.color.copy(cable); m.glow.color.copy(cable);
    onTheme = () => cable.set(THEMES[theme].cable);
    studio();
    const shiny = new Set(); let lit = -1;
    scene.traverse(o => { if (o.material && 'envMapIntensity' in o.material) shiny.add(o.material); });

    // Name tags that follow the units
    const name = (t, side) => { const e = document.createElement('span'); e.className = side; e.textContent = t.text; $('#labels').append(e); return { e, o: t.o }; };
    const tags = rack.tags.map(t => name(t, 'right')), pcTags = pc.tags.map(t => name(t, 'left')), sigTags = sig.tags.map(t => name(t, 'end'));

    let w = 0, h = 0;
    function size() {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (cw == w && ch == h) return;
      w = cw; h = ch; gl.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }

    // Drag to turn, pointer to tilt
    let yaw = 0, spin = 0, held = null, mx = 0, my = 0, tx = 0, ty = 0;
    $$('.grab').forEach(e => {
      e.onpointerdown = v => { held = v.clientX; e.setPointerCapture(v.pointerId); };
      e.onpointermove = v => { if (held === null) return; const d = (v.clientX - held) * .008; held = v.clientX; yaw += d; spin = d; };
      e.onpointerup = e.onpointercancel = () => { held = null; };
    });
    addEventListener('pointermove', e => { if (e.pointerType == 'mouse') { mx = e.clientX / vw - .5; my = e.clientY / vh - .5; } }, { passive: true });

    const solid = [$('#top'), ...$$('.panel')];
    const covered = () => solid.some(e => { const r = e.getBoundingClientRect(); return r.top <= 0 && r.bottom >= vh; });
    let now = target(keys), pcNow = target(pcKeys), sigNow = target(sigKeys), last = performance.now(), tick = 0; const v3 = new T.Vector3(), f3 = new T.Vector3();
    function frame(ms) {
      requestAnimationFrame(frame);
      if (!canvas.clientWidth || !canvas.clientHeight) { last = ms; return; }
      const dt = Math.min(.05, (ms - last) / 1000); last = ms;
      const calm = still.matches, ease = calm ? 1 : 1 - Math.exp(-dt * 7), goal = target(keys), pcGoal = target(pcKeys), sigGoal = target(sigKeys);
      now = now.map((v, i) => lerp(v, goal[i], ease)); pcNow = pcNow.map((v, i) => lerp(v, pcGoal[i], ease)); sigNow = sigNow.map((v, i) => lerp(v, sigGoal[i], ease));
      const [x, y, s, rx, ry, rz, open, night, label, con, door, cut] = now;
      paint(night, calm ? 1 : 1 - Math.exp(-dt * 6));
      if (covered() && html.classList.contains('live')) return;
      size();

      if (held === null) { if (!calm) yaw += spin; spin *= Math.exp(-dt * 3); if (Math.abs(spin) < .002) yaw -= Math.sin(yaw / 2) * 2 * (calm ? 1 : Math.min(1, dt * 2)); yaw = ((yaw + P) % (2 * P) + 2 * P) % (2 * P) - P; }
      tx = lerp(tx, calm ? 0 : mx, ease * .5); ty = lerp(ty, calm ? 0 : my, ease * .5);
      const halfW = halfH * cam.aspect, fit = fitFor();
      rig.scale.setScalar(s * fit); rig.rotation.set(rx + ty * .16, ry + yaw + tx * .3, rz); rig.position.set(x * halfW, y * halfH, 0);
      rack.explode(open, con); rack.door(door);

      const [px, py, ps, prx, pry, prz, popen, , plabel] = pcNow;
      desk.visible = Math.abs(px) < 1.95 && Math.abs(py) < 2; rig.visible = Math.abs(x) < 1.85 && Math.abs(y) < 2;
      desk.scale.setScalar(ps * fit); desk.rotation.set(prx + ty * .16, pry + yaw + tx * .3, prz); desk.position.set(px * halfW, py * halfH, 0);
      pc.explode(popen); if (!calm && desk.visible) pc.turn(ms / 260);

      const [gx, gy, gs, grx, gry, grz, gopen, , glabel] = sigNow;
      site.visible = Math.abs(gx) < 1.95 && Math.abs(gy) < 2;
      site.scale.setScalar(gs * fit); site.rotation.set(grx + ty * .16, gry + yaw + tx * .3, grz); site.position.set(gx * halfW, gy * halfH, 0);
      sig.explode(gopen); if (site.visible) sig.run(calm ? .4 : ms / 1000);
      if (!calm || !tick) if (ms - tick > 90) { tick = ms; rack.blink(calm ? 0 : ms / 1000, night); }
      m.cable.color.lerp(cable, ease); m.glow.color.copy(m.cable.color);
      key.intensity = 2.6 * (1 - night) + .12; rims.forEach(l => { l.intensity = lerp(3, .5, night); });
      if (Math.abs(night - lit) > .001) { lit = night; for (const q of shiny) q.envMapIntensity = lerp(1, .24, night); }
      canvas.style.setProperty('--cut', cut * 100 + '%');
      gl.render(scene, cam);

      for (const { e: el, o } of tags) {
        el.style.opacity = clamp((label - .6) * 2.5); if (label < .6) continue;
        o.getWorldPosition(v3).project(cam);
        el.style.transform = `translate(${(v3.x / 2 + .5) * w + 4}px,${(.5 - v3.y / 2) * h - 8}px)`;
      }
      // The computer's names stand in one column on the left, each with a line to its part
      const col = Math.max(16, vw * (narrow ? .04 : .05)); let low = -99;
      for (const { e: el, o } of pcTags) {
        el.style.opacity = clamp((plabel - .6) * 2.5); if (plabel < .6) continue;
        o.getWorldPosition(v3).project(cam);
        el.style.width = Math.max(0, (v3.x / 2 + .5) * w - col) + 'px'; el.style.transform = `translate(${col}px,${low = Math.max(low + 18, (.5 - v3.y / 2) * h - 8)}px)`;
      }
      // The signal's names stand on the right edge
      low = -99;
      for (const { e: el, o } of sigTags) {
        el.style.opacity = clamp((glabel - .6) * 2.5); if (glabel < .6) continue;
        o.getWorldPosition(v3).project(cam); const px = (v3.x / 2 + .5) * w + 4;
        el.style.width = Math.max(0, w - col * (narrow ? 1 : .6) - px) + 'px'; el.style.transform = `translate(${px}px,${low = Math.max(low + 18, (.5 - v3.y / 2) * h - 8)}px)`;
      }
      html.classList.add('live');
    }
    requestAnimationFrame(frame);
  }
  // A page opened straight from a folder may not load pictures into 3D, and some devices have no WebGL.
  // Those visitors get the still rack and ordinary project pictures.
  const plain = () => html.classList.add('flat');
  if (location.protocol == 'file:') plain();
  else try { start(); } catch (e) { plain(); console.warn('3D view unavailable', e); }
}
