// EP. 17 — car clutch, 10 s silent loop. Portrait: vertical stack = crank stub, flywheel, friction disc, pressure plate, diaphragm spring (fingers), release bearing + fork + hydraulic slave cylinder.
// Pedal press: slave rod rocks the fork, the release bearing pushes the diaphragm fingers down, the pressure plate lifts, the friction disc is released and lags behind the flywheel (orange slip glow);
// pedal up: the plate clamps the disc again, it catches up and locks (green glow). Flywheel = 2 turns per 2.5 s cycle, 4 cycles per loop.
import * as THREE from 'three';
import { clamp, lerp, E, W, H } from '../../js/core.js';
import { M } from '../../js/parts.js';
import { setAccent } from '../../js/overlay.js';

export const EP = 'EP. 17';

export async function build(ctx, script, timing) {
  const { scene, camera, lens } = ctx;
  setAccent('#FF8A2E');
  ctx.bloom.threshold = 1.0; ctx.bloom.strength = 0.2; ctx.bloom.radius = 0.5;
  scene.background = new THREE.Color(0x0F1420); scene.environmentIntensity = 0.75;
  const P = 10, END = P, CP = 2.5, TAU = Math.PI * 2;
  const key = new THREE.DirectionalLight(0xFFC27A, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const keyDir = new THREE.Vector3(-0.5, 1, 0.9).normalize();
  const fill = new THREE.DirectionalLight(0x7FB0FF, 1.3); scene.add(fill, fill.target);
  const rim = new THREE.DirectionalLight(0xD6E4FF, 1.2); scene.add(rim, rim.target);
  scene.add(new THREE.HemisphereLight(0x7FB0FF, 0x231c16, 0.3));
  function rig(tgt, size, k = 2.0) {
    key.intensity = k; key.target.position.copy(tgt); key.position.copy(tgt).addScaledVector(keyDir, size * 3);
    const c = key.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = size * 0.2; c.far = size * 6; c.updateProjectionMatrix();
    fill.target.position.copy(tgt); fill.position.copy(tgt).add(new THREE.Vector3(0.85, 0.45, 0.4).multiplyScalar(size * 3));
    rim.target.position.copy(tgt); rim.position.copy(tgt).add(new THREE.Vector3(0.2, 0.6, -1).multiplyScalar(size * 3));
  }
  const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const PN = new THREE.Group(); PN.position.set(0, 760, 0); scene.add(PN);
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
    const gr = g.createRadialGradient(256, 256, 10, 256, 256, 256); gr.addColorStop(0, '#3a5690'); gr.addColorStop(0.5, '#1d3052'); gr.addColorStop(1, '#0b1222');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bg.position.set(10, 0, -150); PN.add(bg);
  }
  const L = new THREE.Group(); PN.add(L);
  const steel = M.metal(0x8691A0, 0.32, { envMapIntensity: 0.9 }), brass = M.metal(0xC99A45, 0.3, { envMapIntensity: 1.2 }), dark = M.metal(0x7a8696, 0.32, {});
  const chrome = M.metal(0xA9B3BF, 0.24, { envMapIntensity: 0.95 }), copper = M.metal(0xE08A55, 0.28, { envMapIntensity: 1.4 });
  const iron = M.metal(0x424C5C, 0.36, { envMapIntensity: 0.9 });
  const lining = new THREE.MeshStandardMaterial({ color: 0x4a3022, roughness: 0.85, metalness: 0.1 });
  const carbon = new THREE.MeshStandardMaterial({ color: 0x2b2f38, roughness: 0.4, metalness: 0.5 });
  const blueM = M.metal(0x6FA8FF, 0.3, { envMapIntensity: 1.2 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x8fb6e8, roughness: 0.15, transparent: true, opacity: 0.06, depthWrite: false, envMapIntensity: 0.08, side: THREE.DoubleSide });
  const edgeM = new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.55 });

  function annulus(ri, ro, h, mat, segs = 72) {
    const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, TAU, false); const hole = new THREE.Path(); hole.absarc(0, 0, ri, 0, TAU, true); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: segs }); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
  }
  const cyl = (r, h, mat, seg = 48) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const box = (w, h, d, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.castShadow = true; return m; };

  // ---------------- layout (Y = axis) ----------------
  const FW_T = 9, DISC_Y0 = 9 + 2.1, PL_Y0 = 13.2, PL_T = 6.5, PIVY = 24, PIVR = 28, RIMR = 35, RIMY0 = PL_Y0 + PL_T + 0.25, FL = 17;
  const LIFT = 5.6;
  const spinG = new THREE.Group(); L.add(spinG);
  // crank stub + flywheel
  { const st = cyl(9, 28, steel); st.position.y = -14; spinG.add(st);
    const cf = cyl(14, 3, dark); cf.position.y = -1.5; spinG.add(cf);
    const fw = cyl(42, FW_T, iron, 96); fw.position.y = FW_T / 2; spinG.add(fw);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(42, 0.6, 10, 96), chrome); edge.rotation.x = Math.PI / 2; edge.position.y = FW_T; spinG.add(edge);
    const face = new THREE.Mesh(new THREE.RingGeometry(19, 36, 72), M.metal(0x8794A5, 0.28, { envMapIntensity: 0.95 })); face.rotation.x = -Math.PI / 2; face.position.y = FW_T + 0.02; spinG.add(face);
    // lightening pockets on the rim face + marker block
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26; const p = cyl(2.6, 0.5, dark, 20); p.position.set(Math.cos(a) * 40, FW_T + 0.01, Math.sin(a) * 40); spinG.add(p); }
    const mk = box(2, 4, 3, copper); mk.position.set(43.2, 4.5, 0); spinG.add(mk);
    // cover flange + bolts
    const fl = annulus(37, 44, 1.5, dark); fl.position.y = FW_T; spinG.add(fl);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; const b = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.3, 6), copper); b.position.set(Math.cos(a) * 40.6, FW_T + 2.1, Math.sin(a) * 40.6); b.castShadow = true; spinG.add(b); }
  }
  // glass cover (cutaway): flange -> wall -> roof -> neck
  {
    const pts = [[44, FW_T + 1.5], [38, FW_T + 1.5], [38, 27.5], [30, 28.4], [16.5, 29.2], [16.5, 33]].map(p => new THREE.Vector2(p[0], p[1]));
    const g = new THREE.LatheGeometry(pts, 24); const m = new THREE.Mesh(g, glassM); spinG.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), edgeM); spinG.add(e);
    // fulcrum rings (cover side) + studs
    [PIVY - 1.3, PIVY + 1.3].forEach(y => { const r = new THREE.Mesh(new THREE.TorusGeometry(PIVR, 0.7, 10, 72), steel); r.rotation.x = Math.PI / 2; r.position.y = y; spinG.add(r); });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.5; const s = cyl(0.8, 5, steel, 12); s.position.set(Math.cos(a) * PIVR, PIVY + 3.6, Math.sin(a) * PIVR); spinG.add(s); }
  }
  // pressure plate (translates with lift) + straps
  const plateG = new THREE.Group(); spinG.add(plateG);
  { const pl = annulus(21, 35, PL_T, M.metal(0x98A3B0, 0.3, { envMapIntensity: 0.9 })); pl.position.y = PL_Y0; plateG.add(pl);
    const pe = new THREE.Mesh(new THREE.TorusGeometry(35, 0.45, 8, 72), steel); pe.rotation.x = Math.PI / 2; pe.position.y = PL_Y0 + PL_T; plateG.add(pe);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.9; const s = box(2.4, 4.4, 6.5, copper); s.position.set(Math.cos(a) * 36.2, PL_Y0 + 3.2, Math.sin(a) * 36.2); s.rotation.y = -a; plateG.add(s); } }
  // diaphragm: rim cone (rebuilt per frame) + 18 fingers
  const NF = 18, FINGER_R0 = 11.2, FLEN = PIVR - FINGER_R0;
  const rimMesh = new THREE.Mesh(new THREE.BufferGeometry(), M.metal(0xC99A45, 0.3, { envMapIntensity: 1.2, side: THREE.DoubleSide })); rimMesh.castShadow = true; spinG.add(rimMesh);
  const rimBead = new THREE.Mesh(new THREE.TorusGeometry(RIMR, 0.55, 8, 72), brass); rimBead.rotation.x = Math.PI / 2; spinG.add(rimBead);
  const fingers = [];
  for (let k = 0; k < NF; k++) {
    const g = new THREE.Group(); g.rotation.y = k / NF * TAU; spinG.add(g);
    const pv = new THREE.Group(); pv.position.set(PIVR, PIVY, 0); g.add(pv);
    const f = box(FLEN, 0.9, 6.3, brass); f.position.x = -FLEN / 2; pv.add(f);
    const tip = box(2.4, 1.2, 6.4, copper); tip.position.x = -FLEN + 1.2; pv.add(tip);
    fingers.push(pv);
  }
  // friction disc (own spin + float)
  const discG = new THREE.Group(); discG.position.y = DISC_Y0; L.add(discG);
  { const lo = annulus(19, 33, 1.6, lining); lo.position.y = -2.1; discG.add(lo);
    const up = annulus(19, 33, 1.6, lining); up.position.y = 0.5; discG.add(up);
    const pl = annulus(7, 34, 1.0, dark); pl.position.y = -0.5; discG.add(pl);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; [-1, 1].forEach(s => { const g = box(0.5, 0.15, 13.6, M.std(0x4a2d1b, { roughness: 0.8 })); g.position.set(Math.cos(a) * 26, s * 2.12, Math.sin(a) * 26); g.rotation.y = -a; discG.add(g); }); }
    const hub = cyl(7, 15, steel); hub.position.y = 0; discG.add(hub);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const sp = box(1.4, 15, 1.6, chrome); sp.position.set(Math.cos(a) * 7.2, 0, Math.sin(a) * 7.2); sp.rotation.y = -a; discG.add(sp); }
    const shaft = cyl(4, 44, chrome, 28); shaft.position.y = 20; discG.add(shaft);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; const hx = new THREE.Group(); hx.position.set(Math.cos(a) * 14, 1.9, Math.sin(a) * 14); hx.rotation.y = -a + Math.PI / 2; discG.add(hx);
      const pts = []; const N = 90, turns = 6; for (let j = 0; j <= N; j++) { const q = j / N * turns * TAU; pts.push(v3(j / N * 8 - 4, 1.0 * Math.cos(q), 1.0 * Math.sin(q))); }
      const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.28, 6, false), brass); hx.add(s);
      const w1 = box(1.0, 2.4, 2.4, steel); w1.position.set(-4.6, 0, 0); hx.add(w1); const w2 = w1.clone(); w2.position.x = 4.6; hx.add(w2); }
    const tab = box(3.4, 1.0, 6, blueM); tab.position.set(35.2, 0, 0); discG.add(tab);
  }
  // glow rings at the two friction faces + point light
  const glowCol = new THREE.Color(); const glowM = new THREE.MeshBasicMaterial({ color: 0xFF8A2E, toneMapped: false, transparent: true, opacity: 0 });
  const glowLo = new THREE.Mesh(new THREE.TorusGeometry(33.4, 0.9, 8, 96), glowM); glowLo.rotation.x = Math.PI / 2; L.add(glowLo);
  const glowUp = new THREE.Mesh(new THREE.TorusGeometry(33.4, 0.9, 8, 96), glowM); glowUp.rotation.x = Math.PI / 2; L.add(glowUp);
  const clLight = new THREE.PointLight(0xFF8A2E, 0, 120, 1.5); clLight.position.set(0, 12, 38); L.add(clLight);

  // release bearing (static) + fork + slave cylinder
  const brgG = new THREE.Group(); L.add(brgG);
  { const c = annulus(5, 13.2, 2.2, carbon); c.position.y = 0; brgG.add(c);
    const body = annulus(5.4, 11.5, 7.5, chrome, 48); body.position.y = 2.2; brgG.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(11.6, 0.8, 8, 48), brass); ring.rotation.x = Math.PI / 2; ring.position.y = 5.2; brgG.add(ring);
    const fl = annulus(5.4, 14.5, 1.4, steel, 48); fl.position.y = 9.7; brgG.add(fl);
    [-1, 1].forEach(s => { const pin = cyl(1.2, 5, copper, 14); pin.rotation.x = Math.PI / 2; pin.position.set(0, 7, s * 14.5); brgG.add(pin); }); }
  const FPX = 44, FPY = 40, ARMX = 0, TAILX = 12;
  const lever = new THREE.Group(); lever.position.set(FPX, FPY, 0); L.add(lever);
  const arm = box(1, 2.4, 3.4, steel); lever.add(arm);
  const cross = box(3, 3.2, 31, steel); lever.add(cross);
  const prongs = [-1, 1].map(s => { const p = box(1, 2.4, 3, steel); lever.add(p); p.position.z = s * 15; return p; });
  const tail = box(TAILX + 3, 2.4, 3.4, steel); tail.position.set(TAILX / 2 + 1.5, 0, 0); lever.add(tail);
  const pivPin = cyl(2.2, 12, brass, 24); pivPin.rotation.x = Math.PI / 2; lever.add(pivPin);
  [-1, 1].forEach(s => { const post = box(2.6, FPY + 8, 2.4, dark); post.position.set(FPX, (FPY - 8) / 2, s * 8.5); L.add(post); });
  const slab = box(18, 2, 24, dark); slab.position.set(FPX + 5, -8, 0); L.add(slab);
  const slave = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 24, 32, 1, true), glassM); slave.position.set(FPX + TAILX, 4, 0); L.add(slave);
  { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(3.6, 3.6, 24, 16, 1, true)), edgeM); e.position.copy(slave.position); L.add(e);
    const fluid = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 14, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x4a8fff).multiplyScalar(0.8), transparent: true, opacity: 0.35, toneMapped: false, depthWrite: false })); fluid.position.set(FPX + TAILX, -2, 0); L.add(fluid); }
  const rod = cyl(1.0, 1, chrome, 14); L.add(rod);
  const piston = cyl(3.0, 2, brass, 24); L.add(piston);

  // ---------------- kinematics ----------------
  const smoothU = u => { u = clamp(u); return u * u * (3 - 2 * u); };
  const press = t => { t = ((t % CP) + CP) % CP; return smoothU((t - 0.1) / 0.75) * (1 - smoothU((t - 1.35) / 0.75)); };      // 0..1 pedal
  const slip = t => { t = ((t % CP) + CP) % CP; const a = 0.5, rmp = 0.3, T = 1.39 + rmp, r = 1 / 1.39 * 1.0; // lag rate profile (turns of lag per s), integral = 1
    const rate = (tt) => tt < a || tt > a + T ? 0 : Math.min(1, (tt - a) / rmp, (a + T - tt) / rmp) * (1 / (T - rmp));
    let s = 0; const n = 200; for (let i = 0; i < n; i++) { const tt = (i + 0.5) / n * Math.min(t, CP); s += rate(tt) * Math.min(t, CP) / n; } return { s, rate: rate(t) }; };
  const FW_TURNS = 2, WF = FW_TURNS / CP;
  const lagAt = t => { const c = Math.floor(t / CP); return slip(t).s + 0; };
  function setPose(t) {
    const lp = LIFT * press(t), sl = slip(t);
    const thF = -TAU * WF * t, thD = thF + TAU * sl.s;   // disc lags flywheel by sl.s turns (same sign convention: disc angle = flywheel - lag)
    spinG.rotation.y = thF; discG.rotation.y = -(TAU * WF * t) + TAU * sl.s;
    plateG.position.y = lp;
    discG.position.y = DISC_Y0 + 0.45 * lp;
    // diaphragm
    const yRim = RIMY0 + lp, slope = (PIVY - yRim) / (RIMR - PIVR);
    const pts = [new THREE.Vector2(RIMR, yRim), new THREE.Vector2(PIVR, PIVY)];
    rimMesh.geometry.dispose(); rimMesh.geometry = new THREE.LatheGeometry(pts, 72); rimBead.position.y = yRim;
    fingers.forEach(f => { f.rotation.z = -Math.atan(slope); });
    const tipY = PIVY + FLEN * slope;
    // bearing: carbon face rides the finger tips (outer radius 13.2 -> y at r)
    const yAtR = r => PIVY + (PIVR - r) * slope;
    brgG.position.y = yAtR(12.2) + 0.75;
    // lever: tip (bearing flange, y) driven by bearing; length fixed
    const tipYb = brgG.position.y + 10.4, tipX = 0.0;
    const dx = FPX - tipX - 14.5, dy = FPY - tipYb; // (flange edge as the contact point)
    const Lf = Math.hypot(dx, dy);
    const ang = Math.atan2(-dy, -dx);              // lever points to -x, downward
    lever.rotation.z = ang + Math.PI;               // arm local +x points back toward tail; rotate so local -x aims at bearing
    // local -x direction after rotation: build explicitly
    lever.rotation.z = Math.atan2(dy, dx) - Math.PI * 0 ; // local +x -> tail direction is opposite of bearing direction
    lever.rotation.z = Math.atan2(dy, dx);
    arm.scale.x = Lf; arm.position.x = -Lf / 2;
    cross.position.x = -Lf + 0; prongs.forEach(p => { p.scale.x = 14.5; p.position.x = -Lf - 7.25 + 0.0; });
    // tail end world position
    const tailEnd = v3(FPX + (TAILX + 3) * Math.cos(lever.rotation.z + 0), FPY + (TAILX + 3) * Math.sin(lever.rotation.z), 0);
    // piston / rod: rod from piston top up to tail underside at x = FPX+TAILX
    const rx = FPX + TAILX * Math.cos(lever.rotation.z), ry = FPY + TAILX * Math.sin(lever.rotation.z) - 1.4;
    const pistonY = -2 + 7 * 0 + 12 * 0; const baseY = 1; const pY = baseY + 3 * (1 - press(t)) * 0 + 0;
    const rodBot = 4 - 12 + 6 + (ry - (FPY + TAILX * Math.sin(lever.rotation.z - 0)));
    piston.position.set(rx, ry - 14 - 0, 0); piston.position.y = Math.min(ry - 6, 14);
    rod.scale.y = Math.max(0.1, ry - piston.position.y); rod.position.set(rx, piston.position.y + rod.scale.y / 2, 0);
    // glow: engaged clamp -> glow, orange while slipping, green when locked
    const clamp_ = 1 - smoothU(lp / 0.9);
    const slipping = clamp(sl.rate / 0.35), colr = glowCol.set(0xFF8A2E).lerp(new THREE.Color(0x35E08A), 1 - slipping);
    glowM.color.copy(colr).multiplyScalar(2.2); glowM.opacity = 0.9 * clamp_ * (0.3 + 0.7 * (1)); 
    glowLo.position.y = FW_T + 0.05; glowUp.position.y = DISC_Y0 + 0.45 * lp + 2.1 + 0.05 + lp * 0.0;
    glowUp.visible = lp < 0.8; glowLo.visible = lp < 0.8;
    clLight.color.copy(colr); clLight.intensity = 260 * clamp_;
  }
  // ---------------- camera ----------------
  const WIDE = [0, 14, 0], KF = [[0, v3(0, 14, 185), 0.40], [1.0, v3(0, 14, 185), 0.40], [2.5, v3(0, 15, 132), 0.2], [3.9, v3(0, 15, 132), 0.2], [5.3, v3(22, 31, 150), 0.14], [7.2, v3(22, 31, 150), 0.14], [8.8, v3(0, 14, 185), 0.40], [10, v3(0, 14, 185), 0.40]];
  const camAt = t => { for (let i = 0; i < KF.length - 1; i++) { const [t0, a, ea] = KF[i], [t1, b, eb] = KF[i + 1]; if (t <= t1) { const uu = t1 === t0 ? 1 : clamp((t - t0) / (t1 - t0)), u = uu * uu * (3 - 2 * uu); return { p: v3(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u)), el: lerp(ea, eb, u) }; } } return { p: KF[KF.length - 1][1].clone(), el: KF[KF.length - 1][2] }; };
  function cam(pos, subj, fov = 36) {
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(subj);
    const d = pos.distanceTo(subj); camera.near = Math.max(0.05, d * 0.02); camera.far = Math.max(60000, d * 80); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const orbit = (c, r, az, el) => c.clone().add(v3(Math.cos(el) * Math.sin(az) * r, Math.sin(el) * r, Math.cos(el) * Math.cos(az) * r));
  const TW = TAU / P;
  function stateAt(t) {
    setPose(t);
    const k = camAt(t), c = v3(k.p.x, k.p.y + 760, 0), wide = clamp((k.p.z - 132) / 53);
    cam(orbit(c, k.p.z, lerp(0.28, 0.16, wide) * Math.sin(t * TW), k.el + 0.03 * Math.sin(t * TW + 1.0)), c, 36);
    rig(c, lerp(35, 90, wide), 2.0);
    ctx.renderer.toneMappingExposure = 0.95;
    scene.updateMatrixWorld(true);
  }
  const shots = [[0, 2.5], [2.5, 5], [5, 7.5], [7.5, 10]];
  const ev = [];
  for (let c = 0; c < 4; c++) { const o = c * CP; ev.push({ t: o + 0.14, n: 'ui_tick' }, { t: o + 0.45, n: 'metal_tink' }, { t: o + 1.45, n: 'whoosh_soft' }, { t: o + 1.95, n: 'metal_click' }, { t: o + 2.0, n: 'press_thud' }); }
  const sfx = ev.filter(x => x.t > 0.02 && x.t < END - 0.05);
  function seek(t, g, opts = {}) {
    const plate_ = opts.plate !== false;
    stateAt(t);
    lens.uniforms.uSeed.value = (t < 1 / 30) ? 0 : Math.floor(t * 30) % 1000;
    if (plate_) { ctx.composer.render(); g.drawImage(ctx.canvas3d, 0, 0, W, H); }
  }
  return { seek, END, sfx, lines: [], shots, caps: [], lockTicks: () => [] };
}
