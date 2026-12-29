/* GMG demo 8: the night landscape. World units are roughly metres; the line runs towards -z. */
import * as T from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const LIME = 0xc8ff3e, AMBER = 0xffb765;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const lx = z => 8 * Math.sin(z * .011);
const V = (x, y, z) => new T.Vector3(x, y, z);

/* camera stops: position, target, side of the subject (1 right, -1 left, 0 centre) */
export const STOPS = {
  hero: [[-15, 4.5, 64], [4, 21, 4], 1],
  about: [[34, 44, 34], [2, 12, -120], -1],
  services: [[-46, 34, -150], [0, 2, -236], 1],
  s1: [[-34, 13, -190], [2, 5, -240], 1],
  s2: [[8, 9.6, -222.5], [-16, 4.4, -236], -1],
  s3: [[22, 17, -290], [63, 17, -347], 1],
  s4: [[-41, 7.5, -388], [-61, 3.5, -425], -1],
  s5: [[44, 92, -400], [-4, 0, -600], 1],
  s6: [[17, 35, -536], [-2, 28.5, -568], -1],
  process: [[-26, 39, -606], [2, 22, -742], 0],
  clients: [[10, 50, -690], [0, 22, -850], 0],
  contacts: [[0, 128, -650], [0, 0, -880], 1]
};

export function start(canvas, phone) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let ratio = Math.min(devicePixelRatio || 1, phone ? 1.4 : 1.75);
  renderer.setPixelRatio(ratio);
  const scene = new T.Scene(), FOG = new T.Color(0x121147), fogD = .0036;
  scene.background = new T.Color(0x0b0930); scene.fog = new T.FogExp2(FOG, fogD);
  const cam = new T.PerspectiveCamera(50, 1, .5, 1800);
  const moonDir = V(-.55, .75, .5).normalize();
  const moon = new T.DirectionalLight(0xc4ccff, 2.5); moon.position.copy(moonDir); scene.add(moon, new T.HemisphereLight(0x4348c0, 0x0a0828, .95));
  const lampA = new T.PointLight(0xd8ff9a, 1500, 90, 2); lampA.position.set(0, 20, -232); scene.add(lampA);
  const lampB = new T.PointLight(AMBER, 420, 40, 2); lampB.position.set(-60, 4, -412); scene.add(lampB);
  const lampC = new T.PointLight(0xffd9a0, 1500, 80, 2); lampC.position.set(44, 30, -326); scene.add(lampC);

  /* ---- sky ---- */
  const sky = new T.Mesh(new T.SphereGeometry(1500, 24, 14), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 d; void main(){ float h=max(d.y,0.); vec3 c=mix(vec3(.013,.011,.085),vec3(.003,.0025,.020),smoothstep(0.,.5,h)); float g=exp(-h*9.); c+=vec3(.020,.045,.17)*g*(.5+.5*max(-d.z,0.)); c+=vec3(.20,.34,.07)*exp(-h*17.)*pow(max(-d.z,0.),7.)*.55; gl_FragColor=vec4(c,1.); \n#include <colorspace_fragment>\n}" }));
  scene.add(sky);
  const sp = []; for (let i = 0; i < (phone ? 350 : 900); i++) { const a = rnd() * 6.283, y = .1 + rnd() * .85, r = Math.sqrt(1 - y * y); sp.push(Math.cos(a) * r * 1400, y * 1400, Math.sin(a) * r * 1400); }
  const sg = new T.BufferGeometry(); sg.setAttribute("position", new T.Float32BufferAttribute(sp, 3));
  const stars = new T.Points(sg, new T.PointsMaterial({ color: 0xc9d0ff, size: 1.7, sizeAttenuation: false, transparent: true, opacity: .65, fog: false, depthWrite: false })); scene.add(stars);

  /* ---- ground with contour lines ---- */
  const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const sst = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ground = (x, z) => { const s = sst(86, 260, Math.abs(x)); return (noise(x * .012 + 9, z * .012) * 62 + noise(x * .035, z * .035 + 4) * 20) * s + (noise(x * .06, z * .06) - .5) * 1.6 * sst(12, 60, Math.abs(x - lx(z))) - .4; };
  const gg = new T.PlaneGeometry(900, 1350, phone ? 60 : 100, phone ? 90 : 150); gg.rotateX(-Math.PI / 2); gg.translate(0, 0, -480);
  const gp = gg.attributes.position; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i) + (hash(i, 1) - .5) * 4, z = gp.getZ(i) + (hash(i, 2) - .5) * 4; gp.setXYZ(i, x, ground(x, z), z); }
  scene.add(new T.Mesh(gg, new T.ShaderMaterial({ uniforms: { fc: { value: FOG }, m: { value: moonDir }, l: { value: new T.Color(LIME) } },
    vertexShader: "varying vec3 w; varying float e; void main(){ w=position; vec4 v=modelViewMatrix*vec4(position,1.); e=-v.z; gl_Position=projectionMatrix*v; }",
    fragmentShader: `varying vec3 w; varying float e; uniform vec3 fc,m,l;
      void main(){ vec3 n=normalize(cross(dFdx(w),dFdy(w))); if(n.y<0.) n=-n;
        float d=max(dot(n,m),0.); vec3 c=mix(vec3(.003,.0025,.017),vec3(.022,.022,.100),pow(d,2.6));
        float h=w.y/5.; float q=abs(fract(h-.5)-.5)/max(fwidth(h),1e-4); float k=(1.-smoothstep(.6,1.7,q))*smoothstep(2.,8.,w.y);
        c+=vec3(.07,.09,.42)*k*.8;
        vec2 s=(w.xz-vec2(0.,-235.))/vec2(62.,52.); c+=vec3(.055,.085,.012)*exp(-dot(s,s)*1.5);
        vec2 r=(w.xz-vec2(-60.,-411.))/15.; c+=vec3(.42,.17,.03)*exp(-dot(r,r)*1.8);
        vec2 b=(w.xz-vec2(56.,-338.))/34.; c+=vec3(.13,.075,.022)*exp(-dot(b,b)*1.6);
        float f=1.-exp(-e*e*${(fogD * fogD).toFixed(8)}); gl_FragColor=vec4(mix(c,fc,f),1.);
        #include <colorspace_fragment>
      }` })));

  /* ---- everything built from boxes and cylinders goes into two instanced meshes ---- */
  const boxes = [], cyls = [], lit = [], lamps = [], M = new T.Matrix4(), Q = new T.Quaternion(), UP = V(0, 1, 0);
  const col = h => new T.Color(h);
  const STEEL = col(0xa9b0ee), DARK = col(0x3a3b86), CONC = col(0x7d80bd), BODY = col(0x5a5eb4), GLASS = col(0xd7dcff), HOT = col(LIME);
  const box = (x, y, z, w, h, d, c, ry = 0, list = boxes) => { M.compose(V(x, y, z), Q.setFromAxisAngle(UP, ry), V(w, h, d)); list.push([M.clone(), c]); };
  const bar = (a, b, t, c = STEEL, list = boxes) => { const d = b.clone().sub(a), L = d.length(); Q.setFromUnitVectors(UP, d.normalize()); M.compose(a.clone().add(b).multiplyScalar(.5), Q, V(t, L, t)); list.push([M.clone(), c]); };
  const cyl = (a, b, r, c) => bar(a, b, r * 2, c, cyls);
  const lamp = (x, y, z, c, s) => lamps.push([x, y, z, c, s]);
  const ins = (x, y, z, h, c = GLASS) => { for (let i = 0; i < 4; i++) cyl(V(x, y + h * (i + .1) / 4, z), V(x, y + h * (i + .72) / 4, z), .3, c); cyl(V(x, y, z), V(x, y + h, z), .11, STEEL); };

  /* pylon */
  const ARMS = [[21, 7.2], [27, 9.2], [33, 6.4]], TOP = 39;
  const half = y => y < 19 ? 4.6 + (1.35 - 4.6) * y / 19 : 1.35 + (.55 - 1.35) * (y - 19) / 20;
  function pylon(x, z, ry) {
    const c = Math.cos(ry), s = Math.sin(ry), P = (a, y, b) => V(x + a * c + b * s, y - .3, z - a * s + b * c);
    const ys = [0, 5.6, 10.6, 15, 19, 21, 24, 27, 30, 33, 36, TOP], K = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < ys.length - 1; i++) { const a = half(ys[i]), b = half(ys[i + 1]), t = i < 4 ? .2 : .13;
      for (let k = 0; k < 4; k++) { const p = K[k], q = K[(k + 1) % 4];
        bar(P(p[0] * a, ys[i], p[1] * a), P(p[0] * b, ys[i + 1], p[1] * b), t * 1.7);
        bar(P(p[0] * a, ys[i], p[1] * a), P(q[0] * b, ys[i + 1], q[1] * b), t); bar(P(q[0] * a, ys[i], q[1] * a), P(p[0] * b, ys[i + 1], p[1] * b), t);
        bar(P(p[0] * b, ys[i + 1], p[1] * b), P(q[0] * b, ys[i + 1], q[1] * b), t); } }
    const tips = [];
    for (const [y, w] of ARMS) for (const s1 of [-1, 1]) { const h = half(y), tip = P(s1 * w, y, 0);
      for (const f of [-1, 1]) { bar(P(s1 * h, y, f * h), tip, .17); bar(P(s1 * half(y + 2.6), y + 2.6, f * half(y + 2.6)), tip, .14);
        for (let k = 1; k < 4; k++) { const u = k / 4, v = (k + 1) / 4, lo = P(s1 * (h + (w - h) * u), y, f * h * (1 - u)), hi = P(s1 * (h + (w - h) * u), y + 2.6 * (1 - u), f * h * (1 - u)); bar(lo, hi, .09); if (k < 3) bar(hi, P(s1 * (h + (w - h) * v), y, f * h * (1 - v)), .09); } }
      ins(tip.x, tip.y - 2.6, tip.z, 2.5); tips.push(V(tip.x, tip.y - 2.7, tip.z)); }
    lamp(x, TOP + .4, z, LIME, 2.4); tips.push(P(0, TOP, 0)); return tips;
  }
  const zsA = [32, -35, -100, -160], zsB = [-306, -371, -436, -501, -568, -634, -700, -766];
  const tA = zsA.map(z => pylon(lx(z), z, .06)), tB = zsB.map(z => pylon(lx(z), z, -.04));

  /* substation */
  const SZ = -235; box(0, -.1, SZ, 92, .5, 78, col(0x34357a));
  const cols = [-30, -10, 10, 30], gate = z => { for (const x of cols) for (let i = 0; i < 5; i++) { const y = i * 2.9, y2 = y + 2.9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bar(V(x + a * .7, y, z + b * .7), V(x + a * .7, y2, z + b * .7), .17); bar(V(x - .7, y, z + .7), V(x + .7, y2, z + .7), .1); bar(V(x + .7, y, z - .7), V(x - .7, y2, z - .7), .1); bar(V(x + .7, y, z + .7), V(x + .7, y2, z - .7), .1); }
    for (const [a, y] of [[-.7, 13.2], [.7, 13.2], [-.7, 14.5], [.7, 14.5]]) bar(V(-31, y, z + a), V(31, y, z + a), .16); for (let x = -30; x < 30; x += 2) bar(V(x, 13.2, z + .7), V(x + 2, 14.5, z + .7), .09);
    const o = []; for (const x of [-26, -20, -14, 14, 20, 26]) { ins(x, 10.6, z, 2.5); o.push(V(x, 10.6, z)); } o.push(V(0, 14.5, z)); return o; };
  const g1 = gate(-206), g2 = gate(-264);
  for (const y of [8.2]) for (const z of [-214, -217, -220, -250, -253, -256]) { cyl(V(-34, y, z), V(26, y, z), .13, HOT); for (let x = -32; x <= 26; x += 11.6) { bar(V(x, 0, z), V(x, 5.4, z), .3, DARK); ins(x, 5.4, z, 2.7); } }
  for (const x of [-26, -20, -14, 14, 20]) for (const z of [-210, -224, -246, -260]) { bar(V(x, 0, z), V(x, 3, z), .45, DARK); ins(x, 3, z, 2.4); box(x, 5.6, z, 1.2, .5, .5, STEEL); }
  for (const tx of [-17, 9]) { const z = SZ;
    box(tx, 3.6, z, 9, 5.2, 5, BODY); box(tx, .7, z, 11, .7, 7, CONC); box(tx, 6.3, z, 9.4, .3, 5.4, STEEL);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) box(tx - 3.8 + i * .95, 3.5, z + s * 3.4, .22, 4.2, 1.5, STEEL);
    cyl(V(tx - 5.2, 8.3, z - 1), V(tx + 2.8, 8.3, z - 1), .85, STEEL); bar(V(tx - 4, 6.3, z - 1), V(tx - 4, 8, z - 1), .3, DARK); bar(V(tx + 2, 6.3, z - 1), V(tx + 2, 8, z - 1), .3, DARK);
    for (let i = -1; i <= 1; i++) { ins(tx + i * 2.6, 6.4, z + 1.3, 3.4, HOT); }
    box(tx - 7.6, 4.2, z, .6, 8.4, 11, CONC); lamp(tx, 10.6, z + 1.3, LIME, 5); }
  box(37, 3.2, SZ, 11, 6.4, 34, CONC); box(37, 6.7, SZ, 12, .5, 35, STEEL);
  for (let i = 0; i < 9; i++) { box(31.4, 3.6, SZ - 14 + i * 3.5, .1, 2, 2.3, i % 4 === 2 ? DARK : col(AMBER), 0, lit); }
  for (const x of [-44, 44]) for (const z of [-272, -235, -198]) { bar(V(x, 0, z), V(x, 11, z), .28); lamp(x, 11, z, 0xf2ffd0, 9); }
  for (let x = -46; x <= 46; x += 4) for (const z of [-274, -196]) { bar(V(x, 0, z), V(x, 2.4, z), .12); if (x < 46) { bar(V(x, 2.3, z), V(x + 4, 2.3, z), .07); bar(V(x, 1.2, z), V(x + 4, 1.2, z), .07); } }

  /* building under construction and a crane */
  const BX = 64, BZ = -350;
  for (let f = 0; f < 6; f++) { const w = f > 4 ? 18 : 30, ox = f > 4 ? 6 : 0; box(BX + ox, f * 4.4 + .1, BZ, w + 1.6, .55, 19.6, CONC); if (f < 5) for (let x = -15; x <= 15; x += 6) for (const z of [-9, 0, 9]) if (f < 4 || x > -4) box(BX + x, f * 4.4 + 2.2, BZ + z, .8, 4.4, .8, CONC); }
  for (let x = -12; x <= 12; x += 6) for (let f = 0; f < 3; f++) if (rnd() > .35) box(BX + x, f * 4.4 + 2.4, BZ + 5, 4.4, 2.8, .1, col(AMBER), 0, lit);
  for (let x = -16; x <= 16; x += 2.7) { bar(V(BX + x, 0, BZ + 11.5), V(BX + x, 19.5, BZ + 11.5), .11); if (x < 15) for (let f = 0; f < 5; f++) { bar(V(BX + x, f * 4.4 + 1, BZ + 11.5), V(BX + x + 2.7, f * 4.4 + 1, BZ + 11.5), .09); if (f < 4) bar(V(BX + x, f * 4.4 + 1, BZ + 11.5), V(BX + x + 2.7, f * 4.4 + 5.4, BZ + 11.5), .07); } }
  const CX = 42, CZ = -352, CH = 45; for (let i = 0; i < 15; i++) { const y = i * 3, h = 1.1; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bar(V(CX + a * h, y, CZ + b * h), V(CX + a * h, y + 3, CZ + b * h), .2, HOT); for (const s of [-1, 1]) { bar(V(CX - h, y, CZ + s * h), V(CX + h, y + 3, CZ + s * h), .12, HOT); bar(V(CX + s * h, y, CZ - h), V(CX + s * h, y + 3, CZ + h), .12, HOT); } }
  const jib = u => V(CX + u * .93, CH, CZ + u * .2); for (const s of [-.8, .8]) bar(jib(-14).add(V(0, 0, s)), jib(44).add(V(0, 0, s)), .18, HOT); bar(jib(0).add(V(0, 1.8, 0)), jib(44).add(V(0, .6, 0)), .16, HOT);
  for (let u = 0; u < 43; u += 2.4) { bar(jib(u), jib(u + 1.2).add(V(0, 1.6, 0)), .1, HOT); bar(jib(u + 1.2).add(V(0, 1.6, 0)), jib(u + 2.4), .1, HOT); }
  bar(V(CX, CH, CZ), V(CX, CH + 8, CZ), .4, HOT); bar(V(CX, CH + 8, CZ), jib(30).add(V(0, 1.6, 0)), .09); bar(V(CX, CH + 8, CZ), jib(-13), .09); box(CX - 12, CH - 1.2, CZ - 2.4, 3, 2.6, 2.4, CONC); bar(jib(28), jib(28).add(V(0, -15, 0)), .08); box(CX + 26, CH - 16, CZ + 5.6, 5, .5, 1, STEEL); lamp(CX, CH + 8.4, CZ, 0xff7a5c, 5); lamp(CX + 41, CH, CZ + 8.8, 0xff7a5c, 4);

  /* shelter in a mound */
  const HX = -60, HZ = -428, mound = new T.SphereGeometry(1, phone ? 14 : 20, 8, 0, 6.2832, 0, 1.5708); const mp = mound.attributes.position;
  for (let i = 0; i < mp.count; i++) { const y = mp.getY(i), k = 1 + (hash(Math.round(mp.getX(i) * 50), Math.round(mp.getZ(i) * 50)) - .5) * .12; mp.setXYZ(i, mp.getX(i) * k * 30, y * 11.5 * k - .5, mp.getZ(i) * k * 21); if (mp.getZ(i) > 11.5 && Math.abs(mp.getX(i)) < 9.5) mp.setZ(i, 7); }
  mound.computeVertexNormals(); const md = new T.Mesh(mound, new T.MeshLambertMaterial({ color: 0x35378c, flatShading: true })); md.position.set(HX, 0, HZ - 8); scene.add(md);
  box(HX, 7.1, HZ + 4, 15, 1.4, 15, CONC); for (const s of [-1, 1]) { box(HX + s * 6.8, 3.2, HZ + 4, 1.4, 7, 15, CONC); bar(V(HX + s * 7.6, 5.8, HZ + 11), V(HX + s * 15, .2, HZ + 25), 1.5, CONC); bar(V(HX + s * 7.6, 3.6, HZ + 11), V(HX + s * 13.6, .2, HZ + 23), 1.8, CONC); }
  box(HX, 3.2, HZ + 5, 12.2, 6.6, .2, col(0xffa24a), 0, lit); box(HX - 3.6, 3, HZ + 5.3, .5, 6, .4, DARK); box(HX + 3.6, 3, HZ + 5.3, .5, 6, .4, DARK); box(HX + 1.9, 2.8, HZ + 5.6, 3, 5.6, .5, BODY); box(HX, 6.2, HZ + 10.8, 9, .16, .3, col(0xfff0d0), 0, lit);
  for (let i = 0; i < 9; i++) box(HX + i * .55, .12, HZ + 14 + i * 4.4, 5.4, .3, 3.7, CONC); lamp(HX, 4, HZ + 8, AMBER, 26); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) lamp(HX + s * 4 + i * .9, .9, HZ + 24 + i * 8, AMBER, 2.6);
  cyl(V(HX + 9, 8, HZ - 5), V(HX + 9, 13, HZ - 5), .7, STEEL); cyl(V(HX + 9, 13, HZ - 5), V(HX + 9, 13.8, HZ - 5), 1.2, STEEL);

  /* service road with lamps along the line */
  for (let z = -290; z > -780; z -= 34) { const x = lx(z) + 21; bar(V(x, 0, z), V(x, 7, z), .18); bar(V(x, 7, z), V(x + 2, 7.4, z), .14); lamp(x + 2, 7.2, z, 0xffe2b0, 5); }
  for (let z = -285; z > -800; z -= 9) box(lx(z) + 25, .05, z, 6, .3, 9.6, col(0x26276a), Math.cos(z * .011) * .088);

  const inst = (geo, mat, list) => { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach((e, i) => { m.setMatrixAt(i, e[0]); if (e[1]) m.setColorAt(i, e[1]); }); m.frustumCulled = false; scene.add(m); return m; };
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial(), boxes);
  inst(new T.CylinderGeometry(.5, .5, 1, phone ? 6 : 8), new T.MeshLambertMaterial(), cyls);
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial(), lit);

  /* forest */
  const trees = [], TC = [0x23256c, 0x2b2e7d, 0x1c1d5c].map(col), want = phone ? 700 : 2200; let guard = 0;
  while (trees.length < want && guard++ < 30000) { const x = (rnd() - .5) * 640, z = 90 - rnd() * 860; if (Math.abs(x) < 74 + noise(z * .03, 2) * 40 || noise(x * .02, z * .02 + 30) < .42) continue; const h = 6 + rnd() * 8; M.compose(V(x, ground(x, z) + h * .45, z), Q.identity(), V(h * .42, h, h * .42)); trees.push([M.clone(), TC[Math.floor(rnd() * 3)]]); }
  inst(new T.ConeGeometry(.5, 1, 5), new T.MeshLambertMaterial({ flatShading: true }), trees);

  /* city */
  const cv = document.createElement("canvas"); cv.width = 48; cv.height = 128; const cx = cv.getContext("2d"); cx.fillStyle = "#000"; cx.fillRect(0, 0, 48, 128);
  for (let y = 2; y < 126; y += 4) for (let x = 2; x < 46; x += 4) if (rnd() > .5) { cx.fillStyle = rnd() > .18 ? `rgba(255,${190 + rnd() * 40 | 0},130,${.35 + rnd() * .65})` : "#d8ff80"; cx.fillRect(x, y, 2, 2); }
  const wt = new T.CanvasTexture(cv); wt.colorSpace = T.SRGBColorSpace; wt.magFilter = T.NearestFilter;
  const city = []; for (let i = 0; i < (phone ? 130 : 230); i++) { const x = (rnd() - .5) * 420, z = -800 - rnd() * 230, c = Math.exp(-(x * x) / 9000), h = 8 + rnd() * 20 + c * rnd() * 62, w = 9 + rnd() * 9; if (Math.abs(x - lx(z)) < 9 && z > -830) continue; M.compose(V(x, h / 2 - 1, z), Q.setFromAxisAngle(UP, (rnd() - .5) * .3), V(w, h, w)); city.push([M.clone(), null]); if (h > 60) lamp(x, h + 1, z, 0xff7a5c, 5); }
  inst(new T.BoxGeometry(1, 1, 1), new T.MeshLambertMaterial({ color: 0x3f429a, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 1.9 }), city);

  /* ---- wires: thin tubes that never get thinner than a pixel, with travelling light ---- */
  const wires = []; const sag = (a, b, k) => { const o = []; for (let i = 0; i <= 18; i++) { const u = i / 18, p = a.clone().lerp(b, u); p.y -= 4 * k * u * (1 - u); o.push(p); } return o; };
  const run = groups => { for (let w = 0; w < 7; w++) { let pts = []; for (let i = 0; i < groups.length - 1; i++) { const a = groups[i][w], b = groups[i + 1][w], L = a.distanceTo(b); pts = pts.concat(sag(a, b, w === 6 ? L * .03 : L * .075).slice(i ? 1 : 0)); } wires.push({ pts, seed: w === 6 ? -1 : (w * .37) % 1 }); } };
  const back = tA[0].map(p => V(p.x - 4, p.y, p.z + 66)); const order = [0, 2, 4, 1, 3, 5, 6], gA = order.map((_, i) => g1[[0, 3, 1, 4, 2, 5, 6][i]]), gB = order.map((_, i) => g2[[0, 3, 1, 4, 2, 5, 6][i]]);
  run([back, ...tA, gA]); run([gB, ...tB, tB[7].map(p => V(p.x, p.y - 8, p.z - 60))]);
  const PER = 118, SPEED = 34, pos = [], nor = [], at = [], se = [], idx = []; let base = 0;
  for (const w of wires) { let L = 0; w.len = [0]; for (let i = 0; i < w.pts.length; i++) { const p = w.pts[i], q = w.pts[Math.min(i + 1, w.pts.length - 1)], o = w.pts[Math.max(i - 1, 0)], d = q.clone().sub(o).normalize(), s = V(-d.z, 0, d.x).normalize(), u = s.clone().cross(d); if (i) { L += p.distanceTo(o); w.len.push(L); }
      for (let k = 0; k < 3; k++) { const a = k * 2.0944, n = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a)); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); at.push(L); se.push(w.seed); if (i < w.pts.length - 1) { const A = base + i * 3 + k, B = base + i * 3 + (k + 1) % 3; idx.push(A, B, A + 3, B, B + 3, A + 3); } } } base += w.pts.length * 3; }
  const wg = new T.BufferGeometry(); wg.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); wg.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); wg.setAttribute("aT", new T.Float32BufferAttribute(at, 1)); wg.setAttribute("aS", new T.Float32BufferAttribute(se, 1)); wg.setIndex(idx);
  const wu = { time: { value: 0 }, px: { value: .001 }, fc: { value: FOG } };
  const wm = new T.Mesh(wg, new T.ShaderMaterial({ uniforms: wu, side: T.DoubleSide,
    vertexShader: "attribute float aT,aS; varying float t,s,e; uniform float px; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); e=-v.z; float r=max(.055,e*px); v=modelViewMatrix*vec4(position+normal*r,1.); t=aT; s=aS; gl_Position=projectionMatrix*v; }",
    fragmentShader: `varying float t,s,e; uniform float time; uniform vec3 fc; void main(){ vec3 c=vec3(.20,.23,.70); float f=1.-exp(-e*e*${(fogD * fogD * .5).toFixed(8)}); c=mix(c,fc,f);
      if(s>=0.){ float d=mod(time*${SPEED}.+s*${PER}.-t,${PER}.); float g=exp(-d*.075); c=mix(c,vec3(.60,1.,.06)*1.25,g*(1.-f*.55)); }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` })); wm.frustumCulled = false; scene.add(wm);

  /* ---- glows ---- */
  const gc = document.createElement("canvas"); gc.width = gc.height = 64; const g2d = gc.getContext("2d"), gr = g2d.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.12, "rgba(255,255,255,.75)"); gr.addColorStop(.35, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g2d.fillStyle = gr; g2d.fillRect(0, 0, 64, 64);
  const gt = new T.CanvasTexture(gc), scale = { value: 800 };
  const glow = (n) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("size", new T.BufferAttribute(new Float32Array(n), 1));
    const p = new T.Points(g, new T.ShaderMaterial({ uniforms: { map: { value: gt }, k: scale }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: "attribute float size; attribute vec3 color; varying vec3 c; uniform float k; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); float e=-v.z; c=color*exp(-e*e*.0000042); gl_PointSize=clamp(size*k/max(e,1.),2.,k*.35); gl_Position=projectionMatrix*v; }",
      fragmentShader: "uniform sampler2D map; varying vec3 c; void main(){ gl_FragColor=vec4(c*texture2D(map,gl_PointCoord).a,1.); }" })); p.frustumCulled = false; scene.add(p); return g; };
  const lg = glow(lamps.length); lamps.forEach((l, i) => { const c = col(l[3]); lg.attributes.position.setXYZ(i, l[0], l[1], l[2]); lg.attributes.color.setXYZ(i, c.r, c.g, c.b); lg.attributes.size.setX(i, l[4]); });
  const pulses = []; wires.forEach(w => { if (w.seed < 0) return; const L = w.len[w.len.length - 1], n = Math.ceil(L / PER); for (let j = 0; j < n; j++) pulses.push({ w, j, n, L }); });
  const pg = glow(pulses.length), lc = col(LIME); pulses.forEach((p, i) => { pg.attributes.color.setXYZ(i, lc.r, lc.g, lc.b); pg.attributes.size.setX(i, 7); });
  function pulse(t) { const a = pg.attributes.position; pulses.forEach((p, i) => { let d = ((t * SPEED + p.w.seed * PER) % PER) + p.j * PER; if (d >= p.L) { a.setXYZ(i, 0, -500, 0); return; } const l = p.w.len; let k = Math.min(l.length - 2, Math.floor(d / p.L * (l.length - 1))); while (k > 0 && l[k] > d) k--; while (k < l.length - 2 && l[k + 1] < d) k++; const u = (d - l[k]) / (l[k + 1] - l[k]), A = p.w.pts[k], B = p.w.pts[k + 1]; a.setXYZ(i, A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u); }); a.needsUpdate = true; }

  /* ---- camera ---- */
  const names = Object.keys(STOPS), S = names.map(n => STOPS[n]);
  const cp = new T.CatmullRomCurve3(S.map(s => V(...s[0])), false, "centripetal"), ct = new T.CatmullRomCurve3(S.map(s => V(...s[1])), false, "centripetal");
  let W = 1, H = 1, goal = 0, u = 0, mx = 0, my = 0, ex = 0, ey = 0, on = true, raf = 0, clock = 0, last = 0, slow = 0, frames = 0; const look = V(0, 0, 0);
  function size() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = W < H ? 66 : 48; scale.value = H * ratio * .9; wu.px.value = 1.15 * Math.tan(cam.fov * Math.PI / 360) / (H * ratio) * 1.1; }
  function place() {
    const n = S.length - 1, k = Math.min(n, Math.max(0, u)), i = Math.min(n - 1, Math.floor(k)), f = k - i;
    cp.getPoint(k / n, cam.position); ct.getPoint(k / n, look);
    const near = cam.position.distanceTo(look) * .012; ex += (mx - ex) * .04; ey += (my - ey) * .04;
    cam.position.x += Math.sin(clock * .16) * near * .9 + ex * near * 2.2; cam.position.y += Math.cos(clock * .13) * near * .5 - ey * near * 1.2;
    cam.lookAt(look); const side = S[i][2] * (1 - f) + S[i + 1][2] * f;
    if (W < H) cam.setViewOffset(W, H, 0, H * .2, W, H); else cam.setViewOffset(W, H, -side * W * .2, 0, W, H);
    sky.position.copy(cam.position); stars.position.copy(cam.position);
  }
  function frame(now) {
    raf = 0; if (!on) return; const dt = Math.min(.05, (now - last) / 1000 || .016);
    if (last && now - last < 200 && ++frames > 30) { slow = slow * .95 + (now - last) * .05; if (slow > 30 && ratio > .8) { ratio = Math.max(.8, ratio * .8); renderer.setPixelRatio(ratio); size(); slow = 16; frames = 0; } }
    last = now; clock += dt; u += (goal - u) * (1 - Math.exp(-dt * 4.2)); wu.time.value = clock; pulse(clock); place(); renderer.render(scene, cam); raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); } };
  size(); addEventListener("resize", size);
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  place(); renderer.render(scene, cam); wake();
  return { names, go(v, jump) { goal = v; if (jump) u = v; }, run(v) { on = v; if (v) wake(); }, stop() { on = false; renderer.dispose(); } };
}
