// EP. 14 — automatic-transmission planetary gear set, 10 s silent loop. Full-bleed face-on gear set (ring, 3 planets, sun) spinning from frame 0.
// Sun turns 8x per loop; a clutch band clamps the ring (planets walk around the sun = reduction), releases, the ring spins up (carrier speeds up), the band clamps again.
// Kinematics (Willis): Zs*th_s + Zr*th_r = (Zs+Zr)*th_c ; planet th_p = th_c - (th_s-th_c)*Zs/Zp. 24 / 18 / 60 teeth.
import * as THREE from 'three';
import { clamp, lerp, E, W, H } from '../../js/core.js';
import { M } from '../../js/parts.js';
import { setAccent } from '../../js/overlay.js';

export const EP = 'EP. 14';

export async function build(ctx, script, timing) {
  const { scene, camera, lens } = ctx;
  setAccent('#FF8A2E');
  ctx.bloom.threshold = 1.15; ctx.bloom.strength = 0.16; ctx.bloom.radius = 0.5;
  scene.background = new THREE.Color(0x0F1420); scene.environmentIntensity = 1.0;
  const P = 10, END = P, BEAT = 0.625, TAU = Math.PI * 2;
  const key = new THREE.DirectionalLight(0xFFC27A, 1.8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key, key.target);
  const keyDir = new THREE.Vector3(-0.5, 1, 0.9).normalize();
  const fill = new THREE.DirectionalLight(0x7FB0FF, 1.3); scene.add(fill, fill.target);
  const rim = new THREE.DirectionalLight(0xD6E4FF, 1.2); scene.add(rim, rim.target);
  scene.add(new THREE.HemisphereLight(0x7FB0FF, 0x231c16, 0.55));
  function rig(tgt, size, k = 2.2) {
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
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bg.position.set(0, 0, -95); PN.add(bg);
  }
  const L = new THREE.Group(); PN.add(L);
  const steel = M.metal(0xDDE3EA, 0.26, { envMapIntensity: 1.3 }), brass = M.metal(0xE0B964, 0.26, { envMapIntensity: 1.5 }), dark = M.metal(0x7a8696, 0.32, {});
  const ringM = M.metal(0x76849C, 0.34, { envMapIntensity: 1.2 }), copper = M.metal(0xD08044, 0.26, { envMapIntensity: 1.5 });
  // ---- gear geometry (module 2): sun 24, planet 18, ring 60 (internal)
  const Zs = 24, Zp = 18, Zr = 60, m = 2, rs = Zs * m / 2, rp = Zp * m / 2, rr = Zr * m / 2, CR = rs + rp;
  function toothPts(Z, Rt, Rr) {
    const a = TAU / Z, pts = [];
    for (let k = 0; k < Z; k++) {
      const c = k * a;
      for (const [r, d] of [[Rr, -0.31], [Rt, -0.145], [Rt, 0.145], [Rr, 0.31], [Rr, 0.5]]) pts.push(new THREE.Vector2(Math.cos(c + d * a) * r, Math.sin(c + d * a) * r));
    }
    return pts;
  }
  const xo = { bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.35, bevelSegments: 1 };
  function gearGeo(Z, depth, holeR = 0) {
    const s = new THREE.Shape(toothPts(Z, Z * m / 2 + m, Z * m / 2 - 1.25 * m));
    if (holeR) { const h = new THREE.Path(); h.absarc(0, 0, holeR, 0, TAU, true); s.holes.push(h); }
    const g = new THREE.ExtrudeGeometry(s, { depth, ...xo }); g.translate(0, 0, -depth / 2); return g;
  }
  // ring gear: knurled outer drum, internal teeth
  const ringG = new THREE.Group(); L.add(ringG);
  { const s = new THREE.Shape(toothPts(60, 73.3, 71.5)); const h = new THREE.Path(toothPts(Zr, rr - m, rr + 1.25 * m)); s.holes.push(h);
    const g = new THREE.ExtrudeGeometry(s, { depth: 11, ...xo }); g.translate(0, 0, -5.5);
    const rm = new THREE.Mesh(g, ringM); rm.castShadow = true; rm.receiveShadow = true; ringG.add(rm);
    for (let i = 0; i < 30; i++) { const a = i * TAU / 30 + 0.1; const rv = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.2, 14), brass); rv.rotation.x = Math.PI / 2; rv.position.set(Math.cos(a) * 67, Math.sin(a) * 67, 6.0); ringG.add(rv); } }
  // sun gear (brass) with hub + input shaft behind
  const sunG = new THREE.Group(); L.add(sunG);
  { const sm = new THREE.Mesh(gearGeo(Zs, 8), brass); sm.castShadow = true; sm.receiveShadow = true; sunG.add(sm);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 2.2, 40), steel); hub.rotation.x = Math.PI / 2; hub.position.z = 5.2; hub.castShadow = true; sunG.add(hub);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 1.6, 6), dark); bolt.rotation.x = Math.PI / 2; bolt.position.z = 6.8; sunG.add(bolt);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 46, 32), steel); sh.rotation.x = Math.PI / 2; sh.position.z = -26; sh.castShadow = true; sunG.add(sh);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 9, 36), brass); fin.position.set(0, 0, -34); sunG.add(fin); }
  // carrier (dark steel spider + brass pins) with hollow output shaft behind
  const carG = new THREE.Group(); L.add(carG);
  { const hubC = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 2.2, 48), dark); hubC.rotation.x = Math.PI / 2; hubC.position.z = -8.2; hubC.castShadow = true; carG.add(hubC);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 26, 40), dark); sh.rotation.x = Math.PI / 2; sh.position.z = -21; sh.castShadow = true; carG.add(sh);
    for (let j = 0; j < 3; j++) { const a = Math.PI / 2 + j * TAU / 3; const arm = new THREE.Mesh(new THREE.BoxGeometry(CR, 6, 1.8), dark); arm.position.set(Math.cos(a) * CR / 2, Math.sin(a) * CR / 2, -8.2); arm.rotation.z = a; arm.castShadow = true; carG.add(arm);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 1.8, 36), dark); pad.rotation.x = Math.PI / 2; pad.position.set(Math.cos(a) * CR, Math.sin(a) * CR, -8.2); carG.add(pad); } }
  // planets
  const planets = [];
  { const pg = gearGeo(Zp, 8, 3.0);
    for (let j = 0; j < 3; j++) { const g = new THREE.Group(); L.add(g);
      const gm = new THREE.Mesh(pg, steel); gm.castShadow = true; gm.receiveShadow = true; g.add(gm);
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 16, 24), brass); pin.rotation.x = Math.PI / 2; pin.position.z = -0.5; g.add(pin);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(3.7, 3.7, 1.4, 28), brass); cap.rotation.x = Math.PI / 2; cap.position.z = 7.4; cap.castShadow = true; g.add(cap);
      planets.push({ g, gm, a0: Math.PI / 2 + j * TAU / 3 }); } }
  // ---- clutch band (rebuilt each frame) + glowing liner + ears + piston
  const bandMat = M.metal(0xC98A52, 0.28, { envMapIntensity: 1.5 });
  const linerMat = new THREE.MeshStandardMaterial({ color: 0xFF9A3C, emissive: 0xFF6A12, emissiveIntensity: 0.2, roughness: 0.4, metalness: 0.3 });
  const bandMesh = new THREE.Mesh(new THREE.BufferGeometry(), bandMat), linerMesh = new THREE.Mesh(new THREE.BufferGeometry(), linerMat); bandMesh.castShadow = true; L.add(bandMesh, linerMesh);
  const earR = new THREE.Mesh(new THREE.BoxGeometry(5.2, 9, 10), bandMat), earL = new THREE.Mesh(new THREE.BoxGeometry(5.2, 9, 10), bandMat); earR.castShadow = earL.castShadow = true; L.add(earR, earL);
  const anchor = new THREE.Mesh(new THREE.BoxGeometry(9, 14, 12), dark); anchor.castShadow = true; L.add(anchor);
  const pistonBody = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 26, 40), M.metal(0x8794A6, 0.3, {})); pistonBody.rotation.z = Math.PI / 2; pistonBody.castShadow = true; L.add(pistonBody);
  const pistonRing = new THREE.Mesh(new THREE.TorusGeometry(6.6, 0.5, 10, 40), brass); pistonRing.rotation.y = Math.PI / 2; L.add(pistonRing);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1, 20), steel); rod.rotation.z = Math.PI / 2; rod.castShadow = true; L.add(rod);
  const mount = new THREE.Mesh(new THREE.BoxGeometry(30, 4, 12), dark); L.add(mount);
  function sector(ri, ro, a0, a1, depth) {
    const s = new THREE.Shape(); s.absarc(0, 0, ro, a0, a1, false); s.absarc(0, 0, ri, a1, a0, true);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 1, curveSegments: 72 }); g.translate(0, 0, -depth / 2); return g;
  }
  const gR0 = 3.6 / 76, gL = 3.6 / 76;   // fixed (anchored) left end half-gap
  function bandSet(e) {
    const ri = lerp(76.6, 73.55, e), th = 2.4;
    const gRight = lerp(10.5, 3.6, e) / 76;
    const a0 = -Math.PI / 2 + gRight, a1 = 3 * Math.PI / 2 - gL;
    bandMesh.geometry.dispose(); bandMesh.geometry = sector(ri, ri + th, a0, a1, 11);
    linerMesh.geometry.dispose(); linerMesh.geometry = sector(ri - 0.45, ri + 0.1, a0, a1, 8.6);
    linerMat.emissiveIntensity = 0.15 + 2.1 * e * e;
    const rm = ri + th / 2, xr = Math.cos(a0) * rm, yr = Math.sin(a0) * rm, xl = Math.cos(a1) * rm, yl = Math.sin(a1) * rm;
    earR.position.set(xr + 2.6, yr - 3.2, 0); earL.position.set(xl - 2.6, yl - 3.2, 0);
    anchor.position.set(xl - 2.6, yl - 12.5, 0);
    const bx = 44, by = yr - 3.2, xe = xr + 5.2; pistonBody.position.set(bx, by, 0); pistonRing.position.set(bx - 13.2, by, 0);
    rod.scale.y = bx - 13 - xe; rod.position.set((xe + bx - 13) / 2, by, 0);
    mount.position.set(bx, by - 8.5, 0);
  }
  scene.updateMatrixWorld(true);

  // ---------------- kinematics ----------------
  const sm = t => { const u = clamp(t); return u * u * (3 - 2 * u); };
  const thS = t => TAU * 6 * t / P;                                    // 1.67 s per sun turn
  const RW0 = 4.2, RWL = 3.6;                                          // ring spin-up window
  const RM = 24 / 60;                                                  // ring turns per loop (24 teeth: carrier makes exactly 2 turns, all symmetric)
  const thR = t => { if (t <= RW0) return 0; if (t >= RW0 + RWL) return TAU * RM; const x = t - RW0; return TAU * RM * (x / RWL - Math.sin(2 * Math.PI * x / RWL) / (2 * Math.PI)); };
  const eAt = t => t < 3.5 ? 1 : t < 4.2 ? 1 - sm((t - 3.5) / 0.7) : t < 7.8 ? 0 : t < 8.5 ? sm((t - 7.8) / 0.7) : 1;
  function gearSet(t) {
    const s = thS(t), r = thR(t), c = (Zs * s + Zr * r) / (Zs + Zr), p = c - (s - c) * Zs / Zp;
    sunG.rotation.z = s; ringG.rotation.z = r; carG.rotation.z = c;
    for (const q of planets) { q.g.position.set(Math.cos(c + q.a0) * CR, Math.sin(c + q.a0) * CR, 0); q.gm.rotation.z = p; }
    bandSet(eAt(t));
  }
  // ---------------- camera: [t, tx, ty, tz, dist, az, el] ----------------
  const KF = [
    [0, 0, -6, 0, 450, 0.18, 0.10], [0.9, 0, -6, 0, 450, 0.18, 0.10],
    [2.4, 0, 8, 0, 300, -0.6, 0.25], [2.5, 0, 8, 0, 300, -0.6, 0.25],
    [3.9, 4, -56, 0, 205, 0.42, 0.14], [3.95, 4, -56, 0, 205, 0.42, 0.14],
    [6.2, 0, -30, -6, 300, 0.7, 0.14],
    [7.9, 4, -56, 0, 205, 0.42, 0.14], [8.5, 4, -56, 0, 205, 0.42, 0.14],
    [10, 0, -6, 0, 450, 0.18, 0.10]];
  const camAt = t => { for (let i = 0; i < KF.length - 1; i++) { const a = KF[i], b = KF[i + 1]; if (t <= b[0]) { const u = sm(b[0] === a[0] ? 1 : (t - a[0]) / (b[0] - a[0])); return a.slice(1).map((x, k) => lerp(x, b[k + 1], u)); } } return KF[KF.length - 1].slice(1); };
  function cam(pos, subj, fov = 36) {
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(subj);
    const d = pos.distanceTo(subj); camera.near = Math.max(0.05, d * 0.02); camera.far = Math.max(60000, d * 80); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const orbit = (c, r, az, el) => c.clone().add(v3(Math.cos(el) * Math.sin(az) * r, Math.sin(el) * r, Math.cos(el) * Math.cos(az) * r));
  const TW = TAU / P;
  function stateAt(t) {
    gearSet(t);
    const [tx, ty, tz, d, az, el] = camAt(t), c = v3(tx, ty + 760, tz), wide = clamp((d - 190) / 260);
    cam(orbit(c, d, az + 0.05 * Math.sin(t * TW), el + 0.02 * Math.sin(t * TW + 1.0)), c, 36);
    rig(c, lerp(55, 110, wide), 1.8);
    ctx.renderer.toneMappingExposure = 1.35 * lerp(1.0, 1.1, wide);
    scene.updateMatrixWorld(true);
  }
  const shots = [[0, 2.5], [2.5, 5], [5, 7.5], [7.5, 10]];
  const ev = [];
  for (let b = 0; b < 16; b++) ev.push({ t: b * BEAT + 0.02, n: b % 4 === 0 ? 'metal_tink' : 'ui_tick' });
  ev.push({ t: 3.9, n: 'metal_click' }, { t: 8.2, n: 'press_thud' });
  ev.push({ t: 0.95, n: 'whoosh_soft' }, { t: 2.5, n: 'whoosh_soft' }, { t: 4.4, n: 'whoosh_soft' }, { t: 6.4, n: 'whoosh_soft' }, { t: 8.5, n: 'whoosh_soft' });
  const sfx = ev.filter(x => x.t < END - 0.05);
  function seek(t, g, opts = {}) {
    const plate_ = opts.plate !== false;
    stateAt(t);
    lens.uniforms.uSeed.value = (t < 1 / 30) ? 0 : Math.floor(t * 30) % 1000;
    if (plate_) { ctx.composer.render(); g.drawImage(ctx.canvas3d, 0, 0, W, H); }
  }
  return { seek, END, sfx, lines: [], shots, caps: [], lockTicks: () => [] };
}
