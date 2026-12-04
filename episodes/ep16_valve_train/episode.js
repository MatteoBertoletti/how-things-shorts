// EP. 16 — engine valve train, 10 s silent loop. Portrait: camshaft on top, rocker arm, valve stem with coil spring, valve head in its seat.
// The cam lobe pushes the rocker down, the rocker pushes the valve off its seat against the spring (glowing gap + flow), the lobe turns away and the spring snaps it shut.
// One camshaft turn = 2.5 s (4 per loop). Camera: wide -> cam/rocker close-up -> valve/spring close-up -> wide.
import * as THREE from 'three';
import { clamp, lerp, E, W, H } from '../../js/core.js';
import { M } from '../../js/parts.js';
import { setAccent } from '../../js/overlay.js';

export const EP = 'EP. 16';

export async function build(ctx, script, timing) {
  const { scene, camera, lens } = ctx;
  setAccent('#FF8A2E');
  ctx.bloom.threshold = 0.9; ctx.bloom.strength = 0.28; ctx.bloom.radius = 0.5;
  scene.background = new THREE.Color(0x0F1420); scene.environmentIntensity = 1.0;
  const P = 10, END = P, CP = 2.5, TAU = Math.PI * 2;
  const key = new THREE.DirectionalLight(0xFFC27A, 2.0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const keyDir = new THREE.Vector3(-0.5, 1, 0.9).normalize();
  const fill = new THREE.DirectionalLight(0x7FB0FF, 1.3); scene.add(fill, fill.target);
  const rim = new THREE.DirectionalLight(0xD6E4FF, 1.2); scene.add(rim, rim.target);
  scene.add(new THREE.HemisphereLight(0x7FB0FF, 0x231c16, 0.55));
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
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bg.position.set(10, -10, -140); PN.add(bg);
  }
  const L = new THREE.Group(); PN.add(L);
  const steel = M.metal(0xDDE3EA, 0.2, { envMapIntensity: 1.4 }), brass = M.metal(0xE0B964, 0.24, { envMapIntensity: 1.5 }), dark = M.metal(0x7a8696, 0.32, {});
  const chrome = M.metal(0xF0F4F8, 0.12, { envMapIntensity: 1.6 }), copper = M.metal(0xE08A55, 0.28, { envMapIntensity: 1.4 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x8fb6e8, roughness: 0.15, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 0.4 });
  const edgeM = new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.6 });
  const glass = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glassM); m.position.set(x, y, z); L.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeM); e.position.copy(m.position); L.add(e); return m; };

  // ---------------- layout (world = L units) ----------------
  const PIV = v3(-24, 24, 0), CAMC = v3(-6, 33.5, 0), VX = 12, SEAT_Y = -30, ARM_L = 36;
  const RB = 7.5, LIFT = 4.5, HW = 100 * Math.PI / 180;
  // head block (glass), intake runner, chamber
  glass(62, 22, 30, 6, -19, 0);
  const runnerPath = new THREE.CatmullRomCurve3([v3(40, -19, 0), v3(26, -19, 0), v3(16, -21, 0), v3(VX, -26, 0), v3(VX, -31, 0), v3(VX, -46, 0)]);
  { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([v3(42, -19, 0), v3(26, -19, 0), v3(16, -21, 0), v3(VX, -26, 0), v3(VX, -30.5, 0)]), 60, 6.2, 24, false), new THREE.MeshStandardMaterial({ color: 0x5f8fd8, roughness: 0.2, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })); L.add(m); }
  { const m = new THREE.Mesh(new THREE.CylinderGeometry(15, 15, 22, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0x8fb6e8, roughness: 0.15, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide })); m.position.set(VX, -41, 0); L.add(m);
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(15, 15, 22, 24, 1, true)), edgeM); e.position.copy(m.position); L.add(e);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(14.6, 14.6, 3, 48), dark); crown.position.set(VX, -53.5, 0); crown.receiveShadow = true; L.add(crown);
    [0, 1].forEach(i => { const rg = new THREE.Mesh(new THREE.TorusGeometry(14.7, 0.5, 8, 48), steel); rg.rotation.x = Math.PI / 2; rg.position.set(VX, -52.2 + i * 1.6, 0); L.add(rg); }); }
  // valve seat ring + guide
  { const seat = new THREE.Mesh(new THREE.TorusGeometry(5.9, 0.95, 12, 48), dark); seat.rotation.x = Math.PI / 2; seat.position.set(VX, SEAT_Y + 0.2, 0); seat.castShadow = true; L.add(seat);
    const guide = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 15, 24), brass); guide.position.set(VX, -15.5, 0); guide.castShadow = true; L.add(guide);
    const sseat = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 1.2, 36), dark); sseat.position.set(VX, -8.4, 0); L.add(sseat); }
  // rocker pedestals
  [-9, 9].forEach(z => { const p = new THREE.Mesh(new THREE.BoxGeometry(5, 34, 2.4), dark); p.position.set(PIV.x, PIV.y - 17, z); p.castShadow = true; L.add(p); });
  { const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 22, 20), brass); pin.rotation.x = Math.PI / 2; pin.position.copy(PIV); pin.castShadow = true; L.add(pin); }
  // camshaft journal + bearings
  { const js = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 34, 28), steel); js.rotation.x = Math.PI / 2; js.position.copy(CAMC); js.castShadow = true; L.add(js);
    [-13, 13].forEach(z => { const b = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 3.0, 32), dark); b.rotation.x = Math.PI / 2; b.position.set(CAMC.x, CAMC.y, z); L.add(b); });
  }
  // cam lobe (rotating)
  const prof = []; const NP = 240;
  for (let i = 0; i < NP; i++) { const phi = (i / NP) * TAU - Math.PI; const a = Math.abs(phi); const w = a < HW ? Math.pow(Math.cos(Math.PI / 2 * a / HW), 2) : 0; prof.push({ phi, r: RB + LIFT * w }); }
  const camG = new THREE.Group(); camG.position.copy(CAMC); L.add(camG);
  { const shp = new THREE.Shape(); prof.forEach((p, i) => { const x = p.r * Math.cos(p.phi), y = p.r * Math.sin(p.phi); i ? shp.lineTo(x, y) : shp.moveTo(x, y); });
    const g = new THREE.ExtrudeGeometry(shp, { depth: 9, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.4, bevelSegments: 2, curveSegments: 1 }); g.translate(0, 0, -4.5);
    const lobe = new THREE.Mesh(g, brass); lobe.castShadow = true; camG.add(lobe);
    const mark = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 16), copper); mark.rotation.x = Math.PI / 2; mark.position.set(RB + LIFT * 0.55, 0, 5.2); camG.add(mark);
    const mark2 = mark.clone(); mark2.position.set(-RB * 0.6, 0, 5.2); camG.add(mark2); }
  // rocker arm
  const armG = new THREE.Group(); armG.position.copy(PIV); L.add(armG);
  { const boss = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 8, 32), steel); boss.rotation.x = Math.PI / 2; boss.castShadow = true; armG.add(boss);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(ARM_L - 2, 4, 7), steel); bar.position.set((ARM_L - 2) / 2 + 1, 0, 0); bar.castShadow = true; armG.add(bar);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.6, 7.4), brass); pad.position.set(18, 2.1, 0); armG.add(pad);
    const tipC = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 7, 28), steel); tipC.rotation.x = Math.PI / 2; tipC.position.set(ARM_L - 1, 0, 0); armG.add(tipC);
    const scr = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3.2, 14), brass); scr.position.set(ARM_L - 1, -2.4, 0); armG.add(scr);
    const nut = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 1.2, 6), copper); nut.position.set(ARM_L - 1, -0.9, 0); armG.add(nut); }
  // valve (stem + head + cap + retainer), spring
  const valveG = new THREE.Group(); valveG.position.set(VX, SEAT_Y, 0); L.add(valveG);
  { const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 52, 20), chrome); stem.position.y = 26; stem.castShadow = true; valveG.add(stem);
    const pts = [[0, 0], [6.2, 0], [6.2, 1.0], [5.1, 1.7], [3.0, 4.5], [1.6, 7.5], [1.15, 9], [0, 9]].map(p => new THREE.Vector2(p[0], p[1]));
    const head = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), M.metal(0xD7DCE3, 0.18, { envMapIntensity: 1.6 })); head.castShadow = true; valveG.add(head);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 1.6, 20), steel); cap.position.y = 52.2; valveG.add(cap);
    const ret = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 1.2, 36), brass); ret.position.y = 46; ret.castShadow = true; valveG.add(ret);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.8, 3, 20), copper); col.position.y = 48.5; valveG.add(col); }
  const helix = (() => { const pts = []; const N = 120, turns = 7; for (let i = 0; i <= N; i++) { const a = i / N * turns * TAU; pts.push(v3(4.1 * Math.cos(a), i / N * 24, 4.1 * Math.sin(a))); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.55, 8, false); })();
  const spring = new THREE.Mesh(helix, M.metal(0xC8D2E0, 0.2, { envMapIntensity: 1.5 })); spring.castShadow = true; spring.position.set(VX, -8, 0); L.add(spring);
  // glow ring in the gap + flow particles + chamber light
  const glowM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFF8A2E).multiplyScalar(3), toneMapped: false, transparent: true, opacity: 0 });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(5.9, 0.55, 10, 48), glowM); glowRing.rotation.x = Math.PI / 2; L.add(glowRing);
  const partM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xFFB45E).multiplyScalar(2.2), toneMapped: false });
  const NPART = 22; const parts = []; for (let i = 0; i < NPART; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), partM); L.add(m); parts.push(m); }
  const chLight = new THREE.PointLight(0xFF8A2E, 0, 90, 1.6); chLight.position.set(VX, -38, 6); L.add(chLight);

  // ---------------- kinematics ----------------
  const ALPHA0 = Math.PI / 2, OMEGA = TAU / CP;
  const camAngle = t => ALPHA0 - OMEGA * t;
  const sn = Math.sin, cs = Math.cos;
  function solveRocker(alpha) {
    const f = a => { const nx = -sn(a), ny = cs(a); let mn = 1e9; for (let i = 0; i < NP; i++) { const p = prof[i]; const qx = CAMC.x + p.r * cs(alpha + p.phi) - PIV.x, qy = CAMC.y + p.r * sn(alpha + p.phi) - PIV.y; const d = nx * qx + ny * qy; if (d < mn) mn = d; } return mn - 2.0; };
    if (f(0) >= -1e-9) return 0;
    let lo = -0.8, hi = 0;
    for (let k = 0; k < 34; k++) { const mid = (lo + hi) / 2; if (f(mid) > 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  const liftOf = a => (PIV.y - 2) - (PIV.y + (ARM_L - 1) * sn(a) - 2.6 * cs(a)) - 0.0;
  const liftRef = liftOf(0);
  const LF = t => Math.max(0, liftOf(solveRocker(camAngle(t))) - liftRef);
  const hs = [], ds = []; // opening / closing crossings per cycle
  { let prev = LF(0); for (let i = 1; i <= 2500; i++) { const t = i * CP / 2500; const v = LF(t); if (prev < 0.25 && v >= 0.25) hs.push(t); if (prev >= 0.25 && v < 0.25) ds.push(t); prev = v; } }
  function setPose(t) {
    const al = camAngle(t), a = solveRocker(al), lift = Math.max(0, liftOf(a) - liftRef);
    camG.rotation.z = al; armG.rotation.z = a;
    valveG.position.y = SEAT_Y - lift;
    const retY = SEAT_Y - lift + 46; spring.position.y = -8; spring.scale.y = (retY + 8 - 0.6) / 24;
    const f = clamp(lift / 7);
    glowRing.position.set(VX, SEAT_Y - lift * 0.45 - 0.2, 0); glowM.opacity = f * 0.95; glowRing.scale.setScalar(1 + 0.05 * f);
    chLight.intensity = 380 * f * f;
    // flow: particles ride the runner spline and drop through the gap into the chamber
    parts.forEach((m, i) => { const s = ((t * 0.5) + i / NPART) % 1; const pt = runnerPath.getPoint(s * 0.999); const k = clamp((s - 0.78) / 0.22); m.position.set(pt.x + Math.sin(i * 12.3) * 1.8 * (k > 0 ? k * 2 : 0), pt.y, Math.cos(i * 7.7) * (3.2 - 3 * s) * 1.0 + Math.sin(i * 12.3) * 2.0 * k); m.scale.setScalar(f > 0.05 ? (0.6 + 0.6 * f) * (s < 0.12 ? s / 0.12 : s > 0.93 ? (1 - s) / 0.07 : 1) : 0.0001); });
  }
  // ---------------- camera ----------------
  const KF = [[0, v3(3, -4, 176)], [1.0, v3(3, -4, 176)], [2.5, v3(-4, 26, 104)], [3.8, v3(-4, 26, 104)], [5.3, v3(11, -19, 104)], [7.2, v3(11, -19, 104)], [8.8, v3(3, -4, 176)], [10, v3(3, -4, 176)]];
  const camAt = t => { for (let i = 0; i < KF.length - 1; i++) { const [t0, a] = KF[i], [t1, b] = KF[i + 1]; if (t <= t1) { const uu = t1 === t0 ? 1 : clamp((t - t0) / (t1 - t0)), u = uu * uu * (3 - 2 * uu); return v3(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u)); } } return KF[KF.length - 1][1].clone(); };
  function cam(pos, subj, fov = 36, low = 0.0) {
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(subj);
    const d = pos.distanceTo(subj); camera.near = Math.max(0.05, d * 0.02); camera.far = Math.max(60000, d * 80); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const orbit = (c, r, az, el) => c.clone().add(v3(Math.cos(el) * Math.sin(az) * r, Math.sin(el) * r, Math.cos(el) * Math.cos(az) * r));
  const TW = TAU / P;
  function stateAt(t) {
    setPose(t);
    const k = camAt(t), c = v3(k.x, k.y + 760, 0), wide = clamp((k.z - 100) / 76);
    cam(orbit(c, k.z, lerp(0.3, 0.14, wide) * Math.sin(t * TW), lerp(0.1, 0.05, wide) + 0.03 * Math.sin(t * TW + 1.0)), c, 36);
    rig(c, lerp(30, 80, wide), 2.0);
    ctx.renderer.toneMappingExposure = 1.05;
    scene.updateMatrixWorld(true);
  }
  const shots = [[0, 2.5], [2.5, 5], [5, 7.5], [7.5, 10]];
  const ev = [];
  for (let c = 0; c < 4; c++) { const o = c * CP; hs.forEach(h => ev.push({ t: o + h, n: 'metal_tink' }, { t: o + h - 0.02, n: 'ui_tick' })); ds.forEach(d => ev.push({ t: o + d, n: 'metal_click' }, { t: o + d + 0.01, n: 'plastic_click' })); ev.push({ t: o + 1.25, n: 'whoosh_soft' }); }
  const sfx = ev.filter(x => x.t > 0.02 && x.t < END - 0.05);
  function seek(t, g, opts = {}) {
    const plate_ = opts.plate !== false;
    stateAt(t);
    lens.uniforms.uSeed.value = (t < 1 / 30) ? 0 : Math.floor(t * 30) % 1000;
    if (plate_) { ctx.composer.render(); g.drawImage(ctx.canvas3d, 0, 0, W, H); }
  }
  return { seek, END, sfx, lines: [], shots, caps: [], lockTicks: () => [] };
}
