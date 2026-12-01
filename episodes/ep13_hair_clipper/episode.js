// EP. 13 — hair clipper, 10 s silent loop. Full-bleed graphite clipper with a steel comb -> x-ray -> motor turns an eccentric crank pin,
// a scotch yoke converts it to sliding motion and the brass cutter blade shuttles over the fixed comb. 8 crank turns (1.25 s each) = 4 cycles of 2.5 s.
import * as THREE from 'three';
import { clamp, lerp, E, noise1, hash, W, H } from '../../js/core.js';
import { M } from '../../js/parts.js';
import { setAccent } from '../../js/overlay.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const EP = 'EP. 13';

export async function build(ctx, script, timing) {
  const { scene, camera, lens } = ctx;
  setAccent('#FFB52E');
  ctx.bloom.threshold = 0.75; ctx.bloom.strength = 0.3; ctx.bloom.radius = 0.5;
  scene.background = new THREE.Color(0x0F1420); scene.environmentIntensity = 0.95;
  const P = 10, END = P, CP = 2.5, BEAT = 0.625;
  const key = new THREE.DirectionalLight(0xFFC27A, 2.2); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; scene.add(key, key.target);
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
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bg.position.set(0, 0, -60); PN.add(bg);
  }
  const L = new THREE.Group(); PN.add(L);
  const shellMats = []; const sh = m => { m.transparent = true; shellMats.push(m); return m; };
  const steel = M.metal(0xCFD6DE, 0.16, {}), brass = M.metal(0xD9B466, 0.2, { envMapIntensity: 1.5 }), dark = M.metal(0x6b7686, 0.35, {}), copper = M.metal(0xC9783C, 0.28, {});
  // ---- shell: graphite glossy body, brass collar, brass strip, silver switch
  const shellM = sh(new THREE.MeshPhysicalMaterial({ color: 0x242B36, metalness: 0.92, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 2.4 }));
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-12, -57); bodyShape.lineTo(12, -57); bodyShape.quadraticCurveTo(18, -56, 19, -48);
  bodyShape.bezierCurveTo(24, -25, 25, -5, 22, 14); bodyShape.bezierCurveTo(21, 24, 20, 30, 19.5, 36);
  bodyShape.lineTo(-19.5, 36); bodyShape.bezierCurveTo(-20, 30, -21, 24, -22, 14); bodyShape.bezierCurveTo(-25, -5, -24, -25, -19, -48); bodyShape.quadraticCurveTo(-18, -56, -12, -57);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, { depth: 16, bevelEnabled: true, bevelSize: 3, bevelThickness: 3.5, bevelSegments: 8, curveSegments: 40 }); bodyGeo.translate(0, 0, -8);
  const body = new THREE.Mesh(bodyGeo, shellM); body.scale.x = 0.86; body.castShadow = true; body.receiveShadow = true; L.add(body);
  const collarM = sh(M.metal(0xCDA555, 0.3, { envMapIntensity: 1.2 }));
  const collar = new THREE.Mesh(new RoundedBoxGeometry(41.5, 6, 21, 6, 1.4), collarM); collar.position.set(0, 38.2, 0); collar.castShadow = true; L.add(collar);
  const stripShape = new THREE.Shape(); { const w = 0.7, h0 = -22, h1 = 14, r = 0.7; stripShape.moveTo(-w + r, h0); stripShape.lineTo(w - r, h0); stripShape.quadraticCurveTo(w, h0, w, h0 + r); stripShape.lineTo(w, h1 - r); stripShape.quadraticCurveTo(w, h1, w - r, h1); stripShape.lineTo(-w + r, h1); stripShape.quadraticCurveTo(-w, h1, -w, h1 - r); stripShape.lineTo(-w, h0 + r); stripShape.quadraticCurveTo(-w, h0, -w + r, h0); }
  const stripM = sh(M.metal(0xD9A94A, 0.25, { envMapIntensity: 1.5 }));
  const strip = new THREE.Mesh(new THREE.ExtrudeGeometry(stripShape, { depth: 0.5, bevelEnabled: true, bevelSize: 0.25, bevelThickness: 0.25, bevelSegments: 3 }), stripM); strip.position.set(0, 0, 11.6); L.add(strip);
  const swM = sh(M.metal(0xE8EDF2, 0.14, {}));
  const sw = new THREE.Mesh(new THREE.CapsuleGeometry(2.0, 4.2, 8, 20), swM); sw.position.set(0, -34, 12.9); sw.castShadow = true; L.add(sw);
  const led = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), new THREE.MeshStandardMaterial({ color: 0x66FFB0, emissive: 0x22E58A, emissiveIntensity: 2.2, roughness: 0.3 })); led.position.set(0, -46, 12.8); L.add(led);
  const swRing = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.35, 12, 40), stripM); swRing.position.set(0, -34, 12.2); swRing.visible = false; L.add(swRing);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0 });
  { const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ExtrudeGeometry(bodyShape, { depth: 16, bevelEnabled: false, curveSegments: 24 }), 20), edgeMat); e.position.z = -8; e.scale.x = 0.86; L.add(e);
    const e2 = new THREE.LineSegments(new THREE.EdgesGeometry(collar.geometry), edgeMat); e2.position.copy(collar.position); L.add(e2); }
  // ---- blades (always visible)
  const P5 = 5.4, TW_ = 3.2;
  const fixedShape = new THREE.Shape(); fixedShape.moveTo(-19.2, 40); fixedShape.lineTo(19.2, 40); fixedShape.lineTo(19.2, 48);
  for (let i = 6; i >= 0; i--) { const cx = (i - 3) * P5; fixedShape.lineTo(cx + TW_ / 2 + 0.4, 48); fixedShape.lineTo(cx + TW_ / 2, 58); fixedShape.lineTo(cx - TW_ / 2, 58); fixedShape.lineTo(cx - TW_ / 2 - 0.4, 48); }
  fixedShape.lineTo(-19.2, 48); fixedShape.lineTo(-19.2, 40);
  const fixedBlade = new THREE.Mesh(new THREE.ExtrudeGeometry(fixedShape, { depth: 1.3, bevelEnabled: true, bevelSize: 0.18, bevelThickness: 0.18, bevelSegments: 2 }), steel); fixedBlade.position.z = -1.6; fixedBlade.castShadow = true; L.add(fixedBlade);
  const mvG = new THREE.Group(); L.add(mvG);
  { const s = new THREE.Shape(); s.moveTo(-17.6, 43.2); s.lineTo(17.6, 43.2); s.lineTo(17.6, 48.6);
    for (let i = 5; i >= 0; i--) { const cx = (i - 2.5) * P5; s.lineTo(cx + TW_ / 2 + 0.3, 48.6); s.lineTo(cx + TW_ / 2 - 0.5, 53.0); s.lineTo(cx - TW_ / 2 + 0.5, 53.0); s.lineTo(cx - TW_ / 2 - 0.3, 48.6); }
    s.lineTo(-17.6, 48.6); s.lineTo(-17.6, 43.2);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.1, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.16, bevelSegments: 2 }), brass); m.position.z = 0.1; m.castShadow = true; mvG.add(m);
    const stemG = new THREE.BoxGeometry(2.6, 20, 1.2); const stem = new THREE.Mesh(stemG, brass); stem.position.set(0, 33.6, 0.45); stem.castShadow = true; mvG.add(stem); }
  // ---- inside: motor, crank disc + pin, scotch yoke, guide rails, battery, wires
  const CY = 20;
  const motorG = new THREE.Group(); motorG.position.set(0, CY, -2.2); L.add(motorG);
  const can = new THREE.Mesh(new THREE.CylinderGeometry(10.6, 10.6, 13, 56), M.metal(0x8A95A4, 0.32, {})); can.rotation.x = Math.PI / 2; can.castShadow = true; motorG.add(can);
  for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(10.7, 0.35, 10, 64), copper); r.position.z = -3.6 + i * 3.6; motorG.add(r); }
  const rotG = new THREE.Group(); rotG.position.z = 7.0; motorG.add(rotG);
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.6, 1.4, 48), copper); d.rotation.x = Math.PI / 2; rotG.add(d);
    for (let i = 0; i < 4; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(1.0, 5.4, 0.5), new THREE.MeshStandardMaterial({ color: 0x1b1612, roughness: 0.6 })); const a = i * Math.PI / 2; sl.position.set(Math.cos(a) * 5.6, Math.sin(a) * 5.6, 0.8); sl.rotation.z = a - Math.PI / 2; rotG.add(sl); } }
  const crankG = new THREE.Group(); crankG.position.set(0, CY, 6.6); L.add(crankG);
  const pinM = new THREE.MeshStandardMaterial({ color: 0xFF9A3C, emissive: 0xFF6A12, emissiveIntensity: 1.6, roughness: 0.35, metalness: 0.4 });
  const R_ = 2.7; let pinMesh;
  { const d = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 1.5, 48), steel); d.rotation.x = Math.PI / 2; d.castShadow = true; crankG.add(d);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.28, 10, 48), brass); ring.position.z = 0.8; crankG.add(ring);
    const hubM = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.2, 24), dark); hubM.rotation.x = Math.PI / 2; hubM.position.z = 0.5; crankG.add(hubM);
    pinMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 4.2, 24), pinM); pinMesh.rotation.x = Math.PI / 2; pinMesh.position.set(R_, 0, 2.0); crankG.add(pinMesh);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(R_ + 0.4, 0.9, 0.5), brass); arm.position.set(R_ / 2, 0, 0.95); crankG.add(arm); }
  const yokeG = new THREE.Group(); L.add(yokeG);
  { const s = new THREE.Shape(); s.moveTo(-4.2, -5.4); s.lineTo(4.2, -5.4); s.lineTo(4.2, 5.4); s.lineTo(-4.2, 5.4); s.lineTo(-4.2, -5.4);
    const h = new THREE.Path(); const sw_ = 1.5, sl_ = 4.3; h.moveTo(-sw_, -sl_); h.lineTo(sw_, -sl_); h.lineTo(sw_, sl_); h.lineTo(-sw_, sl_); h.lineTo(-sw_, -sl_); s.holes.push(h);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 }), brass); m.position.z = 8.1; m.castShadow = true; yokeG.add(m);
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.6, 14.5, 0.9), brass); st.position.set(0, 9.9, 8.55); yokeG.add(st);
    const st2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.0, 1.2), brass); st2.position.set(0, 17.6, 0.45); yokeG.add(st2);
    const st3 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 8.4), brass); st3.position.set(0, 17.6 - 1.0, 4.4); yokeG.add(st3); }
  yokeG.position.y = CY;
  { [CY - 6.6, CY + 6.6].forEach(y => { const r = new THREE.Mesh(new THREE.BoxGeometry(22, 0.9, 1.4), dark); r.position.set(0, y, 8.3); L.add(r); }); }
  // battery (two cells) and wires
  { [-6.2, 6.2].forEach((x, i) => { const g = new THREE.Group(); g.position.set(x, -31, -2);
      const b = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.4, 30, 40), M.metal(i ? 0xC8D0D8 : 0xB6BEC8, 0.3, {})); g.add(b);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 6, 40), new THREE.MeshStandardMaterial({ color: i ? 0x2F8F6A : 0xE0903A, roughness: 0.4, metalness: 0.5, emissive: i ? 0x1d6a4c : 0x7a3a10, emissiveIntensity: 0.8 })); band.position.y = -3; g.add(band);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.8, 1.5, 20), brass); cap.position.y = 15.7; g.add(cap); L.add(g); });
    const wire = (pts, col) => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), 60, 0.55, 8, false), new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.2 })); L.add(m); };
    wire([[-6.2, -14.5, -2], [-7, -8, -2], [-8, -2, -2], [-6, 5, -3], [-4, 11, -4.5]], 0xE24A2A);
    wire([[6.2, -14.5, -2], [8, -6, -2], [8.5, 1, -2], [6.5, 7, -3], [4, 11, -4.5]], 0x222831); }
  const dummy = new THREE.Object3D();
  scene.updateMatrixWorld(true);

  // ---------------- crank motion: 1 turn = 1.25 s (2 beats at 96 BPM), 8 turns per loop ----------------
  const TURN = 1.25;
  const xrAt = t => t < 1.0 ? 0 : t < 1.9 ? E.io((t - 1.0) / 0.9) : t < 7.9 ? 1 : t < 9.5 ? 1 - E.io((t - 7.9) / 1.6) : 0;
  function clipSet(t) {
    const th = (t / TURN) * Math.PI * 2, x = R_ * Math.cos(th);
    crankG.rotation.z = th; rotG.rotation.z = th;
    yokeG.position.x = x; mvG.position.x = x;
    const xr = xrAt(t), op = lerp(1, 0.07, xr);
    shellMats.forEach(m => { m.opacity = op; m.depthWrite = op > 0.9; });
    edgeMat.opacity = 0.7 * xr;
    pinM.emissiveIntensity = 1.3 + 0.5 * Math.sin(th * 2);
  }
  // ---------------- camera ----------------
  const WIDE = v3(0, 0.5, 205), MECH = v3(0, 33, 110), TIGHT = v3(0, 22, 62), BLD = v3(0, 50, 80);
  const KF = [[0, WIDE], [1.2, WIDE], [2.5, MECH], [3.8, MECH], [4.8, TIGHT], [5.2, TIGHT], [7.4, BLD], [7.6, BLD], [9.4, WIDE], [10, WIDE]];
  const camAt = t => { for (let i = 0; i < KF.length - 1; i++) { const [t0, a] = KF[i], [t1, b] = KF[i + 1]; if (t <= t1) { const uu = t1 === t0 ? 1 : clamp((t - t0) / (t1 - t0)), u = uu * uu * (3 - 2 * uu); return v3(lerp(a.x, b.x, u), lerp(a.y, b.y, u), lerp(a.z, b.z, u)); } } return KF[KF.length - 1][1].clone(); };
  function cam(pos, subj, fov = 36, low = 0.02) {
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(subj);
    const d = pos.distanceTo(subj), upv = v3(0, 1, 0).applyQuaternion(camera.quaternion);
    camera.lookAt(subj.clone().addScaledVector(upv, low * Math.tan(fov * Math.PI / 360) * d));
    camera.near = Math.max(0.05, d * 0.02); camera.far = Math.max(60000, d * 80); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const orbit = (c, r, az, el) => c.clone().add(v3(Math.cos(el) * Math.sin(az) * r, Math.sin(el) * r, Math.cos(el) * Math.cos(az) * r));
  const TW = 2 * Math.PI / P;
  function stateAt(t) {
    clipSet(t);
    const k = camAt(t), c = v3(k.x, k.y + 760, 0), wide = clamp((k.z - 62) / 143);
    cam(orbit(c, k.z, lerp(0.3, 0.14, wide) * Math.sin(t * TW), lerp(0.1, 0.05, wide) + 0.03 * Math.sin(t * TW + 1.0)), c, 36, 0.0);
    rig(c, lerp(30, 85, wide), 2.1);
    ctx.renderer.toneMappingExposure = 1.35 * lerp(1.0, 1.15, wide);
    scene.updateMatrixWorld(true);
  }
  const shots = [[0, 2.5], [2.5, 5], [5, 7.5], [7.5, 10]];
  const ev = [];
  for (let c = 0; c < 4; c++) { const o = c * CP; for (let b = 0; b < 4; b++) ev.push({ t: o + b * BEAT + 0.02, n: b % 2 ? 'ui_tick' : 'metal_tink' }); ev.push({ t: o + 0.04, n: 'metal_click' }); }
  ev.push({ t: 1.1, n: 'whoosh_soft' }, { t: 4.6, n: 'whoosh_soft' }, { t: 8.5, n: 'whoosh_soft' });
  const sfx = ev.filter(x => x.t < END - 0.05);
  function seek(t, g, opts = {}) {
    const plate_ = opts.plate !== false;
    stateAt(t);
    lens.uniforms.uSeed.value = (t < 1 / 30) ? 0 : Math.floor(t * 30) % 1000;
    if (plate_) { ctx.composer.render(); g.drawImage(ctx.canvas3d, 0, 0, W, H); }
  }
  return { seek, END, sfx, lines: [], shots, caps: [], lockTicks: () => [] };
}
