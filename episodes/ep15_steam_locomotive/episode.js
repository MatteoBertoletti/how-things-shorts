// EP. 15 — steam locomotive engine, 10 s silent loop. Full-bleed driving wheel with rods rolling on the rail from frame 0 ->
// pull back, cylinder cladding turns to glass: steam pushes the piston, crosshead + main rod turn the crank, a slide valve (driven by a return crank) swaps the steam side.
// One wheel turn = 2.5 s (4 per loop); one chuff per beat (96 BPM, 0.625 s); sleepers roll at rim speed (spacing = wheel circumference / 10).
import * as THREE from 'three';
import { clamp, lerp, E, W, H } from '../../js/core.js';
import { M } from '../../js/parts.js';
import { setAccent } from '../../js/overlay.js';

export const EP = 'EP. 15';

export async function build(ctx, script, timing) {
  const { scene, camera, lens } = ctx;
  setAccent('#FF8A2E');
  ctx.bloom.threshold = 1.0; ctx.bloom.strength = 0.22; ctx.bloom.radius = 0.5;
  scene.background = new THREE.Color(0x0F1420); scene.environmentIntensity = 1.0;
  const P = 10, END = P, CP = 2.5, BEAT = 0.625, TAU = Math.PI * 2;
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
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(2200, 2200), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); bg.position.set(60, 40, -140); PN.add(bg);
  }
  const L = new THREE.Group(); PN.add(L);
  const shellMats = []; const sh = m => { m.transparent = true; shellMats.push(m); return m; };
  const steel = M.metal(0xDDE3EA, 0.2, { envMapIntensity: 1.4 }), brass = M.metal(0xE0B964, 0.24, { envMapIntensity: 1.5 }), dark = M.metal(0x7a8696, 0.32, {});
  const tyreM = M.metal(0x8d99ab, 0.3, { envMapIntensity: 0.9 });
  const gun = M.metal(0x4b5566, 0.3, { envMapIntensity: 1.3 }), copper = M.metal(0xA0643C, 0.3, { envMapIntensity: 1.1 });
  const boilerM = new THREE.MeshPhysicalMaterial({ color: 0x1d5a48, roughness: 0.28, metalness: 0.55, clearcoat: 0.8, clearcoatRoughness: 0.18, envMapIntensity: 1.4 });
  const claddM = sh(M.metal(0x6c7a8e, 0.28, { envMapIntensity: 1.3 })), coverM = sh(M.metal(0xE0B964, 0.22, { envMapIntensity: 1.5 }));
  const chestM = sh(M.metal(0x6c7a8e, 0.28, { envMapIntensity: 1.3 }));
  const lineM = new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0 });
  const add = (o, parent = L, cast = true) => { o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  const cylX = (r0, r1, len, mat, seg = 40) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, seg), mat); m.rotation.z = Math.PI / 2; return m; };
  const cylZ = (r0, r1, len, mat, seg = 40) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, len, seg), mat); m.rotation.x = Math.PI / 2; return m; };

  // ---------------- dimensions ----------------
  const R = 40, CR = 14, S = 76, Lr = 110, ZR = 7.5;     // wheel radius, crank radius, wheel spacing, main-rod length, rod plane z
  const CX0 = 122, CX1 = 158, PL = 30;                    // cylinder interior x0..x1, piston-rod length
  const YV = 21, XVE = 100, VRL = 40, VC0 = 140;          // valve rod height, valve-rod end mean x, rod length, valve mean x
  const RCR = 7;                                          // return-crank radius
  const LINK = Math.sqrt(102.2 * 102.2);

  // ---------------- wheels ----------------
  function makeWheel() {
    const g = new THREE.Group();
    // tyre with flange (profile: radius, z) rotated so its axis is z
    const prof = [[33, -3.6], [43, -3.6], [43, -2.0], [40.6, -1.5], [40, -1.0], [40, 3.6], [33, 3.6]].map(p => new THREE.Vector2(p[0], p[1]));
    const tyreG = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x, p.y)), 96); tyreG.rotateX(Math.PI / 2);
    // lathe revolves around y; (x=radius, y=z) -> rotateX maps y->z
    add(new THREE.Mesh(tyreG, tyreM), g);
    const rimIn = new THREE.Mesh(new THREE.TorusGeometry(33.4, 0.9, 10, 96), brass); rimIn.position.z = 3.4; add(rimIn, g, false);
    // spokes
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12;
      const sp = new THREE.Mesh(new THREE.CapsuleGeometry(1.7, 24.5, 6, 14), gun); sp.scale.set(1, 1, 0.62); sp.position.set(Math.cos(a) * 20.5, Math.sin(a) * 20.5, 0); sp.rotation.z = a - Math.PI / 2; add(sp, g); }
    // hub + brass cap
    add(cylZ(8.4, 8.4, 9, gun, 48), g); const cap = cylZ(5.6, 5.6, 2.2, brass, 40); cap.position.z = 5.2; add(cap, g);
    const capB = cylZ(2.4, 2.4, 1.6, steel, 6); capB.position.z = 6.4; add(capB, g, false);
    const hubRing = new THREE.Mesh(new THREE.TorusGeometry(8.6, 0.6, 10, 48), brass); hubRing.position.z = 4.6; add(hubRing, g, false);
    // counterweight crescent opposite the crank pin (pin at angle 0 -> weight at PI)
    const s = new THREE.Shape(); s.absarc(0, 0, 33, Math.PI - 1.0, Math.PI + 1.0, false); s.absarc(0, 0, 14, Math.PI + 1.0, Math.PI - 1.0, true);
    const cwG = new THREE.ExtrudeGeometry(s, { depth: 3.4, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 2, curveSegments: 40 }); cwG.translate(0, 0, -1.7);
    add(new THREE.Mesh(cwG, copper), g);
    // crank pin boss
    const boss = cylZ(5.4, 5.4, 4, steel, 32); boss.position.set(CR, 0, 3.2); add(boss, g);
    return g;
  }
  const wA = makeWheel(), wB = makeWheel(); wA.position.set(0, 0, 0); wB.position.set(S, 0, 0); L.add(wA, wB);
  // frame plate behind the wheels + axle boxes
  const frame = add(new THREE.Mesh(new THREE.BoxGeometry(250, 36, 3.2), gun), L); frame.position.set(60, 6, -7.5);
  [0, S, -S].forEach(x => { const ab = add(new THREE.Mesh(new THREE.BoxGeometry(18, 24, 4), dark), L); ab.position.set(x, -2, -4.5); });
  [0, S].forEach(x => { const ax = cylZ(3.4, 3.4, 16, steel, 24); ax.position.set(x, 0, -3); add(ax, L, false); });
  // boiler, running board, dome, stack, smokebox
  const rb = add(new THREE.Mesh(new THREE.BoxGeometry(260, 2.6, 34), gun), L); rb.position.set(40, 47, 3);
  const boiler = add(cylX(36, 36, 250, boilerM, 64), L); boiler.position.set(32, 85, -4);
  for (const bx of [-50, -8, 34, 78, 118]) { const band = new THREE.Mesh(new THREE.TorusGeometry(36.3, 1.3, 12, 72), brass); band.rotation.y = Math.PI / 2; band.position.set(bx, 85, -4); add(band, L, false); }
  const smoke = add(cylX(37.5, 37.5, 36, M.metal(0x2a3342, 0.42, { envMapIntensity: 1.0 }), 56), L); smoke.position.set(139, 85, -4);
  const door = add(cylX(30, 30, 3, M.metal(0x3a4658, 0.36, {}), 56), L); door.position.set(158.5, 85, -4);
  const dome = add(new THREE.Mesh(new THREE.SphereGeometry(10, 36, 18, 0, TAU, 0, Math.PI / 2), brass), L); dome.position.set(18, 121, -4);
  const stackX = 139;
  const stack = add(new THREE.Mesh(new THREE.CylinderGeometry(7, 9.5, 20, 40), brass), L); stack.position.set(stackX, 130, -4);
  const stackRim = add(new THREE.Mesh(new THREE.TorusGeometry(7.2, 1.3, 10, 40), brass), L, false); stackRim.rotation.x = Math.PI / 2; stackRim.position.set(stackX, 140, -4);
  const headlamp = add(new THREE.Mesh(new THREE.SphereGeometry(6, 28, 16), M.metal(0xDDE3EA, 0.16, {})), L); headlamp.position.set(139, 112, -4);
  const buffer = add(new THREE.Mesh(new THREE.BoxGeometry(5, 18, 54), gun), L); buffer.position.set(172, 4, -4);

  // ---------------- cylinder, steam chest, piston, valve (the star of the x-ray) ----------------
  const CL = CX1 - CX0, CXm = (CX0 + CX1) / 2;
  // cladding shell (fades)
  const clad = add(cylX(13.6, 13.6, CL + 8, claddM, 56), L); clad.position.set(CXm, 0, ZR);
  const capL = add(new THREE.Mesh(new THREE.SphereGeometry(13.6, 36, 18, 0, TAU, 0, Math.PI / 2), coverM), L); capL.rotation.z = Math.PI / 2; capL.position.set(CX0 - 4, 0, ZR);
  const capR = add(new THREE.Mesh(new THREE.SphereGeometry(13.6, 36, 18, 0, TAU, 0, Math.PI / 2), coverM), L); capR.rotation.z = -Math.PI / 2; capR.position.set(CX1 + 4, 0, ZR);
  [CX0 - 1, CX1 + 1].forEach(x => { const fl = add(cylX(15.2, 15.2, 2.2, coverM, 56), L); fl.position.set(x, 0, ZR); });
  const chest = add(new THREE.Mesh(new THREE.BoxGeometry(CL + 6, 15, 17), chestM), L); chest.position.set(CXm, 21.2, ZR);
  const chestCap = add(new THREE.Mesh(new THREE.BoxGeometry(CL + 8.4, 2.6, 19.4), coverM), L); chestCap.position.set(CXm, 29.6, ZR);
  const saddle = add(new THREE.Mesh(new THREE.BoxGeometry(CL + 8, 10, 22), gun), L); saddle.position.set(CXm, -16, ZR - 1);
  // x-ray edge lines (cylinder + chest)
  [[clad, 1], [chest, 1]].forEach(([m]) => { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), lineM); e.position.copy(m.position); e.rotation.copy(m.rotation); L.add(e); });
  // inner bore + chest glass (always there, very faint)
  const boreM = new THREE.MeshStandardMaterial({ color: 0x8fb6e8, roughness: 0.15, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 0.4 });
  const bore = cylX(12.2, 12.2, CL, boreM, 48); bore.position.set(CXm, 0, ZR); L.add(bore);
  const boreE = new THREE.LineSegments(new THREE.EdgesGeometry(bore.geometry, 30), new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.5 })); boreE.position.copy(bore.position); boreE.rotation.copy(bore.rotation); L.add(boreE);
  const chestIn = new THREE.Mesh(new THREE.BoxGeometry(CL, 11.6, 13.6), boreM); chestIn.position.set(CXm, 21.2, ZR); L.add(chestIn);
  const chestE = new THREE.LineSegments(new THREE.EdgesGeometry(chestIn.geometry), new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: 0.5 })); chestE.position.copy(chestIn.position); L.add(chestE);
  // steam glow volumes
  const mkGlow = (w, h, d, geo) => { const m = new THREE.Mesh(geo || new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1.7, 0.55, 0.1), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); L.add(m); return m; };
  const chamL = mkGlow(0, 0, 0, new THREE.CylinderGeometry(11.6, 11.6, 1, 36)), chamR = mkGlow(0, 0, 0, new THREE.CylinderGeometry(11.6, 11.6, 1, 36));
  chamL.rotation.z = chamR.rotation.z = Math.PI / 2;
  const portL = mkGlow(4.6, 11, 9), portR = mkGlow(4.6, 11, 9); portL.position.set(CX0 + 6, 11.5, ZR); portR.position.set(CX1 - 6, 11.5, ZR);
  const chestGlow = mkGlow(CL - 2, 9, 11.4); chestGlow.position.set(CXm, 22, ZR);
  // port blocks (steel ribs so ports are readable)
  [CX0 + 6, CX1 - 6].forEach(x => [-1, 1].forEach(s => { const r = new THREE.Mesh(new THREE.BoxGeometry(1.0, 11, 9.4), steel); r.position.set(x + s * 3.4, 11.5, ZR); L.add(r); }));
  // piston + rod
  const pistonG = new THREE.Group(); L.add(pistonG);
  { const pd = add(cylX(11.4, 11.4, 4, steel, 48), pistonG); const r1 = add(new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.7, 10, 48), brass), pistonG, false); r1.rotation.y = Math.PI / 2; r1.position.x = -1.3; const r2 = r1.clone(); r2.position.x = 1.3; pistonG.add(r2);
    const nut = cylX(3.2, 3.2, 2, brass, 24); nut.position.x = 3; pistonG.add(nut); }
  const pRod = add(cylX(1.9, 1.9, 1, steel, 24), L);
  // crosshead + guides
  const xhead = add(new THREE.Mesh(new THREE.BoxGeometry(9, 8, 11), brass), L);
  const xpin = add(cylZ(3, 3, 14, steel, 24), L);
  [-8, 8].forEach(y => { const gd = add(new THREE.Mesh(new THREE.BoxGeometry(46, 2, 12), steel), L); gd.position.set(110, y, ZR); });
  const gdBlk = add(new THREE.Mesh(new THREE.BoxGeometry(5, 20, 14), gun), L); gdBlk.position.set(88, 0, ZR);
  // main rod + coupling rod + valve gear
  function mkBar(w, d, mat, bossR) { const g = new THREE.Group(); L.add(g);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1, w, d), mat); bar.castShadow = true; g.add(bar);
    const flute = new THREE.Mesh(new THREE.BoxGeometry(1, w * 0.4, d + 0.5), dark); g.add(flute);
    const b1 = cylZ(bossR, bossR, d, mat, 32), b2 = cylZ(bossR, bossR, d, mat, 32); b1.castShadow = b2.castShadow = true; g.add(b1, b2);
    return { g, bar, flute, b1, b2 }; }
  function poseBar(o, p, q, z, len0) {
    const dx = q.x - p.x, dy = q.y - p.y, len = Math.hypot(dx, dy);
    o.g.position.set((p.x + q.x) / 2, (p.y + q.y) / 2, z); o.g.rotation.z = Math.atan2(dy, dx);
    o.bar.scale.x = len; o.flute.scale.x = len * 0.8; o.b1.position.x = -len / 2; o.b2.position.x = len / 2;
  }
  const mainRod = mkBar(6.4, 3.4, steel, 4.6), coupRod = mkBar(6.0, 3.4, steel, 4.6);
  const vLink = mkBar(2.6, 2.0, brass, 2.4), vRod = mkBar(1.8, 1.8, steel, 1.9);
  const retPin = cylZ(2.2, 2.2, 3, brass, 20); L.add(retPin);
  const retDisc = cylZ(5.2, 5.2, 1.4, brass, 32); retDisc.position.set(0, 0, 9.6); wA.add(retDisc);   // return-crank disc rides on wheel A
  // valve + chest rod
  const valve = add(new THREE.Mesh(new THREE.BoxGeometry(18, 4.6, 10), brass), L);
  const valveLip = add(new THREE.Mesh(new THREE.BoxGeometry(18, 1.2, 11), steel), L);
  // track: rail + sleepers (sleepers roll at rim speed)
  const rail = add(new THREE.Mesh(new THREE.BoxGeometry(640, 3, 6), M.metal(0xb8c2cf, 0.25, {})), L, false); rail.position.set(60, -41.6, 0);
  const railB = add(new THREE.Mesh(new THREE.BoxGeometry(640, 2, 12), M.metal(0x6a7685, 0.4, {})), L, false); railB.position.set(60, -43.7, 0);
  const SPC = TAU * R / 10, NS = 28;
  const sleepM = M.std(0x3a2a22, { roughness: 0.7, metalness: 0.0 });
  const sleepers = []; for (let i = 0; i < NS; i++) { const sl = add(new THREE.Mesh(new THREE.BoxGeometry(9, 4, 64), sleepM), L, false); sl.position.set(0, -47, 0); sleepers.push(sl); }
  const ballast = new THREE.Mesh(new THREE.PlaneGeometry(2400, 700), M.std(0x0e121b, { roughness: 0.95 })); ballast.rotation.x = -Math.PI / 2; ballast.position.set(60, -50, 0); ballast.receiveShadow = true; L.add(ballast);
  // exhaust puffs
  const puffs = []; const puffM = () => new THREE.MeshStandardMaterial({ color: 0xE6EAF0, roughness: 1, transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 0.3 });
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), puffM()); m.castShadow = false; L.add(m); puffs.push(m); }
  scene.updateMatrixWorld(true);

  // ---------------- kinematics ----------------
  const TH0 = 0.55;
  const sm = t => { const u = clamp(t); return u * u * (3 - 2 * u); };
  const theta = t => TH0 - TAU * t / CP;                    // clockwise: loco rolls to the right
  const xrAt = t => t < 1.5 ? 0 : t < 2.7 ? E.io((t - 1.5) / 1.2) : t < 7.4 ? 1 : t < 9.0 ? 1 - E.io((t - 7.4) / 1.6) : 0;
  function engineSet(t) {
    const th = theta(t);
    wA.rotation.z = th; wB.rotation.z = th;
    const pin = v3(CR * Math.cos(th), CR * Math.sin(th), 0), pinB = v3(S + pin.x, pin.y, 0);
    const xc = pin.x + Math.sqrt(Lr * Lr - pin.y * pin.y);
    poseBar(mainRod, pin, v3(xc, 0, 0), ZR + 0.0);
    poseBar(coupRod, pin, pinB, ZR + 3.6);
    xhead.position.set(xc, 0, ZR); xpin.position.set(xc, 0, ZR);
    const px = xc + PL;
    pistonG.position.set(px, 0, ZR);
    pRod.position.set(xc + PL / 2, 0, ZR); pRod.scale.y = PL;
    // return crank (90 deg behind) -> link -> valve rod end -> valve
    const a2 = th - Math.PI / 2, rp = v3(RCR * Math.cos(a2), RCR * Math.sin(a2), 0);
    const xe = rp.x + Math.sqrt(LINK * LINK - (YV - rp.y) * (YV - rp.y));
    retPin.position.set(rp.x, rp.y, 11.0);
    poseBar(vLink, rp, v3(xe, YV, 0), 12.4);
    const vc = xe + VRL, vx = vc - VC0;
    poseBar(vRod, v3(xe, YV, 0), v3(vc, YV, 0), ZR + 0.0);
    valve.position.set(vc, YV + 0.2, ZR); valveLip.position.set(vc, YV - 2.6, ZR);
    // steam: left chamber live when valve shifted right (piston moving right), right chamber when left
    const aL = sm(clamp((vx + 0.8) / 4.4)), aR = sm(clamp((-vx + 0.8) / 4.4));
    const cL = Math.max(0.05, px - 2 - CX0), cR = Math.max(0.05, CX1 - (px + 2));
    chamL.scale.set(1, cL, 1); chamL.position.set(CX0 + cL / 2, 0, ZR); chamL.material.opacity = 0.5 * aL;
    chamR.scale.set(1, cR, 1); chamR.position.set(CX1 - cR / 2, 0, ZR); chamR.material.opacity = 0.5 * aR;
    portL.material.opacity = 0.9 * aL; portR.material.opacity = 0.9 * aR;
    chestGlow.material.opacity = 0.16;
    // track
    const off = (R * (TH0 - th)) % SPC;                        // ground slides left at rim speed
    sleepers.forEach((s, i) => { s.position.x = -150 + i * SPC - off; });
    // puffs: 4 slots, one chuff per beat, period 2.5 s
    puffs.forEach((m, s) => {
      const u = (((t / BEAT) + s) % 4 + 4) % 4 / 4;
      const a = Math.min(1, u * 8) * Math.pow(1 - u, 1.2);
      m.position.set(stackX - u * 46, 142 + u * 105, -4 + Math.sin(s * 2.1) * 3); const sc = 6 + u * 24; m.scale.setScalar(sc);
      m.material.opacity = 0.3 * a;
    });
    // x-ray
    const xr = xrAt(t), op = lerp(1, 0.06, xr);
    shellMats.forEach(m => { m.opacity = op; m.depthWrite = op > 0.9; });
    lineM.opacity = 0.75 * xr;
  }
  // ---------------- camera: [t, tx, ty, tz, dist, az, el] ----------------
  const KF = [
    [0, 12, 16, 0, 305, 0.16, 0.06], [0.8, 12, 16, 0, 305, 0.16, 0.06],
    [2.8, 86, 24, 0, 450, 0.12, 0.06], [3.4, 86, 24, 0, 450, 0.12, 0.06],
    [4.9, 128, 10, 0, 255, -0.2, 0.1], [6.7, 128, 10, 0, 255, -0.2, 0.1],
    [7.9, 86, 24, 0, 450, 0.12, 0.06],
    [10, 12, 16, 0, 305, 0.16, 0.06]];
  const camAt = t => { for (let i = 0; i < KF.length - 1; i++) { const a = KF[i], b = KF[i + 1]; if (t <= b[0]) { const u = sm(b[0] === a[0] ? 1 : (t - a[0]) / (b[0] - a[0])); return a.slice(1).map((x, k) => lerp(x, b[k + 1], u)); } } return KF[KF.length - 1].slice(1); };
  function cam(pos, subj, fov = 36) {
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.fov = fov; camera.lookAt(subj);
    const d = pos.distanceTo(subj); camera.near = Math.max(0.05, d * 0.02); camera.far = Math.max(60000, d * 80); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }
  const orbit = (c, r, az, el) => c.clone().add(v3(Math.cos(el) * Math.sin(az) * r, Math.sin(el) * r, Math.cos(el) * Math.cos(az) * r));
  const TW = TAU / P;
  function stateAt(t) {
    engineSet(t);
    const [tx, ty, tz, d, az, el] = camAt(t), c = v3(tx, ty + 760, tz), wide = clamp((d - 200) / 250);
    cam(orbit(c, d, az + 0.04 * Math.sin(t * TW), el + 0.015 * Math.sin(t * TW + 1.0)), c, 36);
    rig(c, lerp(60, 140, wide), 2.0);
    ctx.renderer.toneMappingExposure = 1.05 * lerp(1.0, 1.1, wide);
    scene.updateMatrixWorld(true);
  }
  const shots = [[0, 2.5], [2.5, 5], [5, 7.5], [7.5, 10]];
  const ev = [];
  for (let b = 0; b < 16; b++) ev.push({ t: b * BEAT + 0.02, n: b % 4 === 0 ? 'press_thud' : 'ui_tick' }, { t: b * BEAT + 0.03, n: 'whoosh_soft' });
  ev.push({ t: 2.6, n: 'metal_click' }, { t: 4.9, n: 'metal_tink' }, { t: 8.3, n: 'metal_click' });
  const sfx = ev.filter(x => x.t < END - 0.05);
  function seek(t, g, opts = {}) {
    const plate_ = opts.plate !== false;
    stateAt(t);
    lens.uniforms.uSeed.value = (t < 1 / 30) ? 0 : Math.floor(t * 30) % 1000;
    if (plate_) { ctx.composer.render(); g.drawImage(ctx.canvas3d, 0, 0, W, H); }
  }
  return { seek, END, sfx, lines: [], shots, caps: [], lockTicks: () => [] };
}
