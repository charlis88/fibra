// Cuerpo muscular 3D: carga, fibras, colores, capas y selección.
import {crearSangre} from './sangre.js';
import * as THREE from 'three';
import {OrbitControls} from './lib/OrbitControls.js';
import {crearSolver, crearEquipo, POSES} from './maniqui.js';
import {MeshoptDecoder} from './lib/meshopt_decoder.module.js';

const NG = 72;
const FIBRAS_PARS = `
varying vec3 vQ; varying vec4 vA; varying float vG; varying float vF; varying float vS; varying vec3 vO;
uniform float uPeel, uAO2, uAnySel, uPulse, uLuz, uT, uVe, uLat;
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// ruido con derivada: (valor, gradiente)
vec4 nd(vec3 x){vec3 p=floor(x),w=fract(x);vec3 u=w*w*w*(w*(w*6.-15.)+10.),du=30.*w*w*(w*(w-2.)+1.);
 float a=h13(p),b=h13(p+vec3(1,0,0)),c=h13(p+vec3(0,1,0)),d=h13(p+vec3(1,1,0)),e=h13(p+vec3(0,0,1)),f=h13(p+vec3(1,0,1)),g=h13(p+vec3(0,1,1)),h=h13(p+vec3(1,1,1));
 float k0=a,k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f,k7=-a+b+c-d+e-f-g+h;
 return vec4(k0+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
  du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}
float fH; vec2 fD; float fTen; float fFib;
void fibras(){
  vec3 dx=dFdx(vQ),dy=dFdy(vQ); float w=max(length(dx),length(dy));
  fH=0.;fD=vec2(0.);fFib=0.;
  float fr=260.,am=1.;
  for(int i=0;i<3;i++){
    float k=smoothstep(1.1,.25,w*fr);
    if(k>.001){
      vec4 n=nd(vQ*fr+vec3(7.3*float(i)));
      float r=abs(n.x*2.-1.); float s=sign(n.x*2.-1.);        // surcos entre fascículos
      float v=1.-pow(1.-r,2.2); float dv=2.2*pow(max(1.-r,1e-3),1.2)*2.*s;
      vec3 g=n.yzw*dv*fr;
      fH+=v*am*k; fD+=vec2(dot(g,dx),dot(g,dy))*am*k*(i==0?.0016:i==1?.0008:.0003)*.42; fFib+=(v-.62)*k*am;
    }
    fr*=2.35; am*=.72;
  }
}`;

const GIRO = `
vec3 rq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 dqR,dqD;
void huesos(){ ivec4 b=ivec4(aBI+.5); vec4 r0=uDQ[b.x*2]; dqR=r0*aBW.x; dqD=uDQ[b.x*2+1]*aBW.x;
 for(int i=1;i<4;i++){float w=aBW[i]; if(w<.002) continue; vec4 r=uDQ[b[i]*2]; if(dot(r,r0)<0.) w=-w; dqR+=r*w; dqD+=uDQ[b[i]*2+1]*w;}
 float n=length(dqR); dqR/=n; dqD/=n; }
vec3 mover(vec3 p){return rq(dqR,p)+2.*(dqR.w*dqD.xyz-dqD.w*dqR.xyz+cross(dqR.xyz,dqD.xyz));}`;

function material(tipo, U) {
  const m = new THREE.MeshPhysicalMaterial({roughness: .5, metalness: 0, clearcoat: tipo ? .38 : 0, clearcoatRoughness: .36, side: tipo ? THREE.DoubleSide : THREE.FrontSide});
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aQ; attribute vec4 aA; attribute float aG; attribute vec4 aBI; attribute vec4 aBW; uniform vec4 uDQ[38]; uniform vec3 uOff[${NG}]; uniform float uPosa; uniform float uF[${NG}]; uniform float uSel; uniform float uSelK;
varying vec3 vQ; varying vec4 vA; varying float vG; varying float vF; varying float vS; varying vec3 vO;
${GIRO}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if(uPosa>.5){huesos();objectNormal=rq(dqR,objectNormal);}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vQ=aQ; vA=aA; vG=aG; int gi=int(aG+.5); vF=gi<${NG}?uF[gi]:0.; vS=abs(aG-uSel)<.5?uSelK:0.; vO=position; if(uPosa>.5) transformed=mover(position); if(gi<${NG}) transformed+=uOff[gi];`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + FIBRAS_PARS)
      .replace('#include <map_fragment>', tipo ? `
float dis=nd(vO*38.).x*.6+nd(vO*160.).x*.4;
#ifdef PIEL_SUP
if(uPeel>.001 && dis*.8+.1<uPeel) discard;
#endif
fibras();
float man=nd(vQ*46.).x, man2=nd(vO*14.+3.).x;
fTen=smoothstep(.36,.66,vA.z+(man-.5)*.42+(fFib)*.13);
vec3 fresco=mix(vec3(.235,.062,.048),vec3(.43,.150,.112),clamp(.45+fFib*.42+(man-.5)*.55,0.,1.));
fresco=mix(fresco,fresco*vec3(.80,.72,.72),man2*.7);
vec3 trab=mix(vec3(.50,.004,.006),vec3(1.,.040,.022),clamp(.45+fFib*.5+(man-.5)*.4,0.,1.));
float fk=clamp(vF,0.,1.);
vec3 carne=mix(fresco,trab,smoothstep(0.,.75,fk)*.96);
vec3 tend=mix(vec3(.52,.44,.35),vec3(.80,.745,.655),clamp(.55+fFib*.5,0.,1.));
tend=mix(tend,tend*vec3(1.,.55,.50),fk*.45);
diffuseColor.rgb=mix(carne,tend,fTen);
diffuseColor.rgb*=mix(1.,.58+.7*uLat,uVe*fk*(1.-fTen*.6));
float gris=dot(diffuseColor.rgb,vec3(.4,.4,.2));
diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(gris),.55)*.5,uAnySel*(1.-step(.001,vS))*.85);
diffuseColor.rgb*=1.+vS*.45*(1.-fk)*(1.-uLuz);
` : `
float dis=nd(vO*90.).x, d2=nd(vO*420.).x;
diffuseColor.rgb=mix(mix(vec3(.60,.50,.37),vec3(.80,.72,.58),dis),vec3(.62,.66,.66),vA.z*.75)*(.88+.2*d2);
diffuseColor.rgb*=mix(1.,.5,uAnySel*.85);
`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=${tipo ? 'mix(.50,.36,fTen)-fFib*.05' : '.62'};`)
      .replace('#include <normal_fragment_maps>', tipo ? `{
 vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); vec3 R1=cross(sy,normal),R2=cross(normal,sx); float det=dot(sx,R1)*faceDirection;
 vec3 gr=sign(det)*(fD.x*R1+fD.y*R2)*mix(1.,.42,fTen); vec3 nn=abs(det)*normal-gr; if(dot(nn,nn)>0.) normal=normalize(nn);
}` : '')
      .replace('#include <aomap_fragment>', `float ao=mix(vA.x,vA.y,uAO2); ao=clamp(ao*1.18,0.,1.); ao=mix(ao,.42+.58*ao,uLuz); float ao2=pow(ao,1.55);
reflectedLight.indirectDiffuse*=ao2; reflectedLight.directDiffuse*=mix(ao2,1.,.30); reflectedLight.indirectSpecular*=ao2*ao; reflectedLight.directSpecular*=ao2;
#ifdef USE_CLEARCOAT
clearcoatSpecularIndirect*=ao2*ao; clearcoatSpecularDirect*=ao2;
#endif`)
      .replace('#include <emissivemap_fragment>', tipo ? `
float rim=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6);
totalEmissiveRadiance+=vec3(1.,.03,.015)*fk*(1.-fTen)*(.055+.05*uPulse)*(1.-uAnySel*(1.-step(.001,vS))*.8);
if(uVe>.01&&fk>.12){ float dc=distance(vO,vec3(0.,1.26,.03)); float on=pow(.5+.5*cos(dc*17.-uT*5.2),5.); vec4 r1=nd(vO*vec3(62.,40.,62.)),r2=nd(vO*135.+4.); float red=smoothstep(.09,.0,abs(r1.x-.5))+.6*smoothstep(.09,.0,abs(r2.x-.5));
 totalEmissiveRadiance+=vec3(1.,.035,.02)*uVe*fk*(1.-fTen*.8)*(uLat*.42+on*.10)+vec3(1.,.16,.09)*uVe*fk*red*(.06+on*.62)*(1.-fTen*.6); }
totalEmissiveRadiance+=vec3(1.,.72,.58)*rim*vS*mix(.5,.16,fk)*(1.-.7*uLuz);` : '');
  };
  if (tipo === 2) m.defines = {...m.defines, PIEL_SUP: 1};
  m.customProgramCacheKey = () => 'f' + tipo;
  return m;
}

function entorno(r) {
  const s = new THREE.Scene(), g = new THREE.BoxGeometry();
  const caja = (c, k, x, y, z, sx, sy, sz) => { const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide})); b.position.set(x, y, z); b.scale.set(sx, sy, sz); s.add(b); };
  caja('#2a2b30', .55, 0, 0, 0, 20, 20, 20);
  caja('#fff4e6', 9, 0, 8, 3, 7, .1, 4); caja('#ffe9d6', 6, -7, 2, 5, .1, 7, 2.2);
  caja('#d5e4ff', 7, 7.5, 2, -3, .1, 8, 1.6); caja('#d5e4ff', 5, -7, 2, -6, .1, 8, 1.4); caja('#ffffff', 1.6, 3, 0, 9, 4, 5, .1);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

export async function crearCuerpo(canvas, {alTocar, progreso}) {
  const pedir = async (u, n) => { const r = await fetch(u); if (!r.ok) throw Error(u); if (!n || !r.body) return r.arrayBuffer(); const rd = r.body.getReader(), out = new Uint8Array(n); let k = 0; for (;;) { const {done, value} = await rd.read(); if (done) break; out.set(value, k); k += value.length; progreso?.(k / n); } return out.buffer; };
  const M = await (await fetch('./data/cuerpo.json')).json();
  const b64 = JSON.parse(new TextDecoder().decode(await pedir('./data/malla.json', M.peso))), txt = atob(b64.join('')), bruto = new Uint8Array(txt.length);
  for (let i = 0; i < txt.length; i++) bruto[i] = txt.charCodeAt(i);
  let dec = MeshoptDecoder; try { if (!dec.supported) throw 0; await dec.ready; } catch { dec = (await import('./lib/meshopt_js.js')).MeshoptDecoder; await dec.ready; }
  const vb = new Uint8Array(M.nv * 32), ib = new Uint8Array(M.ni * 4);
  dec.decodeVertexBuffer(vb, M.nv, 32, bruto.subarray(0, M.vb)); dec.decodeIndexBuffer(ib, M.ni, 4, bruto.subarray(M.vb));
  const I = new Uint32Array(ib.buffer), u16 = new Uint16Array(vb.buffer), P = new Float32Array(M.nv * 3), Q = new Float32Array(M.nv * 3), G = new Uint8Array(M.nv);
  for (let i = 0; i < M.nv; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = u16[i * 16 + k] / 65535 * M.sc + M.lo[k]; Q[i * 3 + k] = u16[i * 16 + 4 + k] / 65535 * M.sc + M.lo[k]; } G[i] = vb[i * 32 + 6]; }
  const E8 = new THREE.InterleavedBuffer(new Int8Array(vb.buffer), 32), U8 = new THREE.InterleavedBuffer(vb, 32);
  const base = new THREE.BufferGeometry();
  base.setAttribute('position', new THREE.BufferAttribute(P, 3)); base.setAttribute('aQ', new THREE.BufferAttribute(Q, 3));
  base.setAttribute('normal', new THREE.InterleavedBufferAttribute(E8, 3, 16, true)); base.setAttribute('aA', new THREE.InterleavedBufferAttribute(U8, 4, 20, true));
  base.setAttribute('aBI', new THREE.InterleavedBufferAttribute(U8, 4, 24, false)); base.setAttribute('aBW', new THREE.InterleavedBufferAttribute(U8, 4, 28, true));
  base.setAttribute('aG', new THREE.BufferAttribute(G, 1)); base.setIndex(new THREE.BufferAttribute(I, 1));
  base.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .86, 0), 1.1);

  const r = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, .05, 20);
  esc.environment = entorno(r); esc.environmentIntensity = .62;
  const key = new THREE.DirectionalLight('#fff0e2', 2.5), rim = new THREE.DirectionalLight('#cfe0ff', 1.7), rim2 = new THREE.DirectionalLight('#ffd9c4', .9);
  key.position.set(-1.1, 1.5, 1.6); rim.position.set(1.8, .9, -1.5); rim2.position.set(-2, .2, -1.2);
  const luces = new THREE.Group(); luces.add(key, rim, rim2, key.target, rim.target, rim2.target); esc.add(luces);

  const U = {uF: {value: new Float32Array(NG)}, uSel: {value: -1}, uSelK: {value: 0}, uPeel: {value: 0}, uAO2: {value: 0}, uAnySel: {value: 0}, uPulse: {value: 0}, uLuz: {value: 0}, uPosa: {value: 0}, uT: {value: 0}, uVe: {value: 0}, uLat: {value: 0}, uOff: {value: Array.from({length: NG}, () => new THREE.Vector3())}};
  const DQ = [0, 1].map(() => Array.from({length: 38}, (_, i) => new THREE.Vector4(0, 0, 0, i % 2 ? 0 : 1))), UL = {...U, uDQ: {value: DQ[0]}}, UR = {...U, uDQ: {value: DQ[1]}};
  const mats = [0, 1, 2].map(t => material(t, UL)), matsR = [0, 1, 2].map(t => material(t, UR)), cuerpo = new THREE.Group(), mallas = {};
  for (const k in M.ranges) { const [a, n] = M.ranges[k], g = new THREE.BufferGeometry(); for (const t in base.attributes) g.setAttribute(t, base.attributes[t]); g.setIndex(base.index); g.setDrawRange(a, n); g.boundingSphere = base.boundingSphere;
    const c = +k[0]; mallas[k] = [new THREE.Mesh(g, mats[c])]; if (k[1] === 'l') { const e = new THREE.Mesh(g, matsR[c]); e.scale.x = -1; mallas[k].push(e); } for (const e of mallas[k]) e.frustumCulled = false; cuerpo.add(...mallas[k]); }
  // ojos
  const cabeza = new THREE.Group(); cuerpo.add(cabeza);
  const ojoM = new THREE.MeshPhysicalMaterial({color: '#d9d2c8', roughness: .18, clearcoat: 1, clearcoatRoughness: .05}), iris = new THREE.MeshPhysicalMaterial({color: '#1d120c', roughness: .1, clearcoat: 1});
  for (const s of [1, -1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.0112, 28, 20), ojoM), z = M.eyeb[1][2] - .0205; o.position.set(s * M.eye[0] * .97, M.eye[1], z); const p = new THREE.Mesh(new THREE.SphereGeometry(.0058, 20, 14), iris); p.position.set(0, -.0004, .0061); o.add(p); cabeza.add(o); }
  const mundo = new THREE.Group(); esc.add(mundo); mundo.add(cuerpo); const sangre = crearSangre({grupos: M.groups, P, G, vb, nv: M.nv, DQ, GIRO, uPosa: U.uPosa}); mundo.add(sangre.g); const quietud = matchMedia('(prefers-reduced-motion: reduce)').matches; const latir = dt => { const ve = ej ? Math.max(0, (mez - .7) / .3) : 0; sangre.paso(dt, ve); U.uT.value = sangre.U.uT.value; U.uVe.value = ve; U.uLat.value = quietud ? .3 : sangre.U.uLat.value; };
  // sombra en el piso
  let sombra;
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(.5, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const p = new THREE.Mesh(new THREE.PlaneGeometry(.85, .6), new THREE.MeshBasicMaterial({map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false})); p.rotation.x = -Math.PI / 2; p.position.y = .002; mundo.add(p); sombra = p; }

  // centro y tamaño de cada músculo (lado izquierdo del cuerpo)
  const info = M.groups.map(() => ({c: new THREE.Vector3(), n: new THREE.Vector3(), k: 0, min: new THREE.Vector3(9, 9, 9), max: new THREE.Vector3(-9, -9, -9), capa: 1, lateral: true}));
  { const nr = new Int8Array(vb.buffer), v = new THREE.Vector3(), capaDe = {}; for (const k in M.ranges) { const [a, n] = M.ranges[k]; for (let j = a; j < a + n; j += 3) { const i = I[j], g = G[i]; if (g < 255) { info[g].capa = Math.max(info[g].capa, +k[0]); } } }
    for (let i = 0; i < M.nv; i++) { const o = info[G[i]]; if (!o) continue; v.fromArray(P, i * 3); o.min.min(v); o.max.max(v); o.c.add(v); const w = vb[i * 32 + 20] / 255; o.n.x += nr[i * 32 + 16] * w; o.n.y += nr[i * 32 + 17] * w; o.n.z += nr[i * 32 + 18] * w; o.k++; } for (const o of info) { o.c.divideScalar(o.k || 1); o.n.normalize(); } }

  const ctl = new OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.enablePan = true; ctl.minDistance = .35; ctl.maxDistance = 14; ctl.rotateSpeed = .75; ctl.zoomSpeed = .9;
  let W = 1, H = 1, margen = 0, arr = 62, sucio = 3, vuelo = null, capa = 2, giro = !matchMedia('(prefers-reduced-motion: reduce)').matches, dist0 = 4;
  let sepD = 0, prT = 0, prN = 0, pr = 0; const obj = {peel: 0, ao2: 0, sel: 0}; const meta = new Float32Array(NG);
  function encuadre() { const am = sepD ? 1.12 : 1; const a = W / Math.max(1, H - margen); const f = Math.tan(cam.fov * Math.PI / 360); const alt = .94 / f * (H / Math.max(1, H - margen - arr)), anc = .5 / (f * (W / H)); dist0 = Math.max(alt, anc * (sepD ? 1.35 : 1)) * am; return a; }
  function vista() { if (margen) cam.setViewOffset(W, H, 0, (margen - arr) / 2, W, H); else cam.clearViewOffset(); cam.aspect = W / H; cam.updateProjectionMatrix(); encuadre(); sucio = 3; }
  function tam() { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; H = b.height; pr = pr || Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(pr); r.setSize(W, H, false); vista(); }
  function volar(pos, tar, ms = 900) { const p0 = cam.position.clone(), t0 = ctl.target.clone(), s0 = new THREE.Spherical().setFromVector3(p0.clone().sub(t0)), s1 = new THREE.Spherical().setFromVector3(pos.clone().sub(tar)); let d = s1.theta - s0.theta; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; vuelo = {t: performance.now(), ms, t0, t1: tar.clone(), s0, s1, d}; }
  function ir(ang = 0, ms) { giro = false; encuadre(); const t = new THREE.Vector3(0, .865, 0); volar(new THREE.Vector3(Math.sin(ang) * dist0, .93, Math.cos(ang) * dist0), t, ms); }
  tam(); cam.position.set(Math.sin(-.5) * dist0, .95, Math.cos(-.5) * dist0); ctl.target.set(0, .865, 0); ctl.update();
  new ResizeObserver(() => tam()).observe(canvas.parentElement);
  ctl.addEventListener('start', () => { giro = false; vuelo = null; sucio = 3; });

  // triángulos agrupados por músculo, para tocar y para saber qué se ve
  const trozos = []; for (const k in M.ranges) { const [a, n] = M.ranges[k], m = new Map(); for (let j = a; j < a + n; j += 3) { const g = G[I[j]]; let l = m.get(g); if (!l) m.set(g, l = []); l.push(I[j], I[j + 1], I[j + 2]); } for (const [g, l] of m) { const mi = [9, 9, 9], ma = [-9, -9, -9]; for (const i of l) for (let q = 0; q < 3; q++) { const v = P[i * 3 + q]; if (v < mi[q]) mi[q] = v; if (v > ma[q]) ma[q] = v; } trozos.push({g, capa: +k[0], par: k[1] === 'l', I: Uint32Array.from(l), mi, ma}); } }
  const OFF = U.uOff.value;
  function lanzar(o, d) {
    let mejor = null, bt = 1e9; const lim = sepD ? 2 : capa;
    for (const T of trozos) { if (T.capa > lim) continue; const of = T.g < NG ? OFF[T.g] : null;
      for (const s of T.par ? [1, -1] : [1]) { const ox = o.x * s - (of ? of.x : 0), oy = o.y - (of ? of.y : 0), oz = o.z - (of ? of.z : 0), dx = d.x * s, dy = d.y, dz = d.z;
        let t0 = 0, t1 = bt; const O = [ox, oy, oz], Dd = [dx, dy, dz]; for (let q = 0; q < 3 && t0 <= t1; q++) { const iv = 1 / (Dd[q] || 1e-12); let u = (T.mi[q] - O[q]) * iv, v = (T.ma[q] - O[q]) * iv; if (u > v) [u, v] = [v, u]; if (u > t0) t0 = u; if (v < t1) t1 = v; } if (t0 > t1) continue;
        const L = T.I; for (let j = 0; j < L.length; j += 3) { const A = L[j] * 3, B = L[j + 1] * 3, C = L[j + 2] * 3, ax = P[A], ay = P[A + 1], az = P[A + 2], e1x = P[B] - ax, e1y = P[B + 1] - ay, e1z = P[B + 2] - az, e2x = P[C] - ax, e2y = P[C + 1] - ay, e2z = P[C + 2] - az;
          const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, de = e1x * px + e1y * py + e1z * pz; if (de > -1e-12 && de < 1e-12) continue; const inv = 1 / de, tx = ox - ax, ty = oy - ay, tz = oz - az, u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t > .01 && t < bt) { bt = t; mejor = {g: T.g, lado: T.par ? s : 0}; } } } }
    if (mejor) { mejor.p = o.clone().addScaledVector(d, bt); if (mejor.g < NG) { const f = OFF[mejor.g]; mejor.p.x -= f.x * (mejor.lado || 1); mejor.p.y -= f.y; mejor.p.z -= f.z; } } return mejor;
  }
  function rayo(cx, cy) { const b = canvas.getBoundingClientRect(), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2((cx - b.left) / b.width * 2 - 1, -(cy - b.top) / b.height * 2 + 1), cam); return lanzar(rc.ray.origin, rc.ray.direction); }

  // ---------- separar los músculos ----------
  const sep = new Float32Array(NG), DIR = [], FAS = [];
  { const J = M.rig.j, hueso = {b: [J.hombro, J.codo], a: [J.codo, J.muneca], m: [J.cadera, J.rodilla], t: [J.rodilla, J.tobillo]}, EXT = {};
    'bic braq coraco tri_la tri_lat tri_med'.split(' ').forEach(g => EXT[g] = 'b'); 'brr a_flex a_ext'.split(' ').forEach(g => EXT[g] = 'a'); 'aduct grac sart rf vl vm vi bf st sm tfl'.split(' ').forEach(g => EXT[g] = 'm'); 'gas sol tib_a per tib_p'.split(' ').forEach(g => EXT[g] = 't');
    const FIJO = {del_a: [.13, .05, .13], del_l: [.21, .06, 0], del_p: [.13, .05, -.15], trap_s: [.05, .12, -.13], trap_m: [.05, .03, -.24], trap_i: [.02, -.03, -.24], recto: [0, 0, .25], obl_e: [.17, -.02, .06], obl_i: [.10, 0, .03], transv: [.03, 0, .05], pec_s: [.03, .06, .19], pec_m: [.03, 0, .24], pec_i: [.05, -.04, .20], pec_min: [.02, 0, .10], serr: [.13, 0, .07], dorsal: [.09, -.03, -.19], romb: [.02, .02, -.15], infra: [.09, 0, -.12], red_men: [.13, -.01, -.13], red_may: [.12, -.05, -.10], supra: [.05, .07, -.05], subesc: [.10, -.02, .03], erect: [0, 0, -.09], ql: [.03, 0, -.07], psoas: [.02, 0, .08], glu_may: [.07, 0, -.20], glu_med: [.15, .04, -.06], glu_min: [.09, .02, -.02], rot: [.04, 0, -.09], ecm: [.06, .02, .08], cuello: [.02, .01, .02], eleva: [.05, .06, -.05], cara: [0, .01, .07], mano: [.17, -.06, .02], pie: [.05, 0, .03], interc: [.05, 0, .02], lig: [.07, 0, 0], tfl: [.16, 0, .03]};
    M.groups.forEach((g, i) => { const o = info[i], v = new THREE.Vector3(), e = EXT[g]; if (FIJO[g]) v.fromArray(FIJO[g]); else if (e) { const [A, B] = hueso[e], k = (o.c.y - A[1]) / (B[1] - A[1]), x = A[0] + (B[0] - A[0]) * k, z = A[2] + (B[2] - A[2]) * k; v.set(o.c.x - x, 0, o.c.z - z).normalize().multiplyScalar(o.capa === 2 ? .115 : .065); if (e === 'b' || e === 'a') v.x += .15; else v.x = Math.max(v.x + .05, .012 - o.min.x); } DIR[i] = v; FAS[i] = (1 - (o.c.y / 1.75)) * .55 + (i * .618 % 1) * .25; }); }
  let sepT = 0; function separarPaso(dt, ahora) { let vivo = false; if (sepD || sepT > 0) { sepT = Math.max(0, Math.min(1.9, sepT + (sepD ? dt : -dt * 1.25))); vivo = true; M.groups.forEach((g, i) => { const k = Math.max(0, Math.min(1, (sepT - FAS[i]) / .95)), e = sepD ? 1 - (1 - k) ** 3 * Math.cos(k * 4.2) : k * k * (3 - 2 * k); sep[i] = e; const b = sepD ? Math.sin(ahora / 900 + i * 1.7) * .0045 * e : 0; OFF[i].copy(DIR[i]).multiplyScalar(e); OFF[i].y += b; }); if (!sepD && sepT === 0) OFF.forEach(o => o.set(0, 0, 0)); } if (vivo) sucio = 2; }

  // ---------- nombres con flechas ----------
  const ANC = info.map(() => ({d: 1e9, p: new THREE.Vector3(), n: new THREE.Vector3()}));
  { const nr = new Int8Array(vb.buffer), v = new THREE.Vector3(), n = new THREE.Vector3(); for (let i = 0; i < M.nv; i++) { const o = info[G[i]], a = ANC[G[i]]; if (!o) continue; n.set(nr[i * 32 + 16], nr[i * 32 + 17], nr[i * 32 + 18]).multiplyScalar(1 / 127); const al = n.dot(o.n); if (al < .25) continue; v.fromArray(P, i * 3); const q = v.distanceTo(o.c) - al * .02 - vb[i * 32 + 20] / 255 * .03; if (q < a.d) { a.d = q; a.p.copy(v); a.n.copy(n); } } }
  let onNom = null, nomT = 0, nomL = []; const v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const PRI = 'pec_m dorsal glu_may recto rf vl bf del_l bic tri_lat trap_m gas obl_e trap_s del_a del_p vm tri_la st sol tib_a pec_s a_flex a_ext brr serr aduct sart glu_med erect infra romb red_may ecm trap_i braq per grac tfl pec_i sm vi obl_i transv ql psoas glu_min rot supra subesc red_men tri_med tib_p pec_min eleva coraco cuello mano pie cara'.split(' ');
  function nombres() { const l = [], lej = cam.position.distanceTo(ctl.target) > dist0 * .72, n = {l: 0, r: 0}, tope = Math.max(4, Math.min(lej ? 8 : 9, Math.floor((H - margen - arr - 34) / 38))); for (const g of PRI) { const i = M.groups.indexOf(g); if (i < 0 || (lej && /^(cara|mano|pie|cuello|lig)$/.test(g))) continue; const a = ANC[i]; if (!sepD && info[i].capa > capa) continue; let m = null; for (const s of [1, -1]) { v1.copy(a.p).add(OFF[i]); v1.x *= s; v2.copy(a.n); v2.x *= s; const vis = v1.clone().sub(cam.position).normalize(); if (v2.dot(vis) > -.12) continue; const pr3 = v1.clone().project(cam), x = (pr3.x + 1) / 2 * W, y = (1 - pr3.y) / 2 * H; if (x < 6 || x > W - 6 || y < arr + 22 || y > H - margen - 12) continue; const h = lanzar(cam.position, vis); if (!h || h.g !== i) continue; const la = x < W / 2 ? 'l' : 'r'; if (n[la] >= tope) continue; const cen = -v2.dot(vis) - n[la] * .12; if (!m || cen > m.cen) m = {g, i, s, x, y, cen, la}; } if (m) { l.push(m); n[m.la]++; if (n.l >= tope && n.r >= tope) break; } } nomL = l; }
  function nomPos() { return nomL.map(o => { v1.copy(ANC[o.i].p).add(OFF[o.i]); v1.x *= o.s; v1.project(cam); return {g: o.g, x: (v1.x + 1) / 2 * W, y: (1 - v1.y) / 2 * H}; }); }

  // ---------- ejercicios en movimiento ----------
  const sol = crearSolver(M.rig); let ej = null, mez = 0, mezD = 0, ritmo = 1, quieto = false, onFase = null;
  const qa = new THREE.Quaternion(), qd = new THREE.Quaternion(), pa = new THREE.Vector3(), I0 = new THREE.Quaternion();
  function ponerHuesos(S, m) { [S.L, S.R].forEach((l, s) => { for (let i = 0; i < 19; i++) { const r = sol.JH[i]; qa.copy(I0).slerp(l.q[i], m); pa.copy(r).lerp(l.pos[i], m); const t = r.clone().applyQuaternion(qa).negate().add(pa); qd.set(t.x, t.y, t.z, 0).multiply(qa); DQ[s][i * 2].set(qa.x, qa.y, qa.z, qa.w); DQ[s][i * 2 + 1].set(qd.x * .5, qd.y * .5, qd.z * .5, qd.w * .5); if (!s && i === 5) { cabeza.quaternion.copy(qa); cabeza.position.copy(t); } } }); }
  const suave = k => k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
  function fase(t, T) { const s = T[0] + T[1] + T[2] + T[3]; t %= s; return t < T[0] ? [suave(t / T[0]), 0] : t < T[0] + T[1] ? [1, 0] : t < T[0] + T[1] + T[2] ? [1 - suave((t - T[0] - T[1]) / T[2]), 1] : [0, 1]; }
  function cuadro(k) { const S = sol.resolver(sol.pose(ej.id, k)); ponerHuesos(S, suave(mez)); ej.eq.mover(S, sol); const e = suave(Math.max(0, mez * 1.6 - .6)); for (const m of ej.eq.mats) { m.opacity = e; m.transparent = e < 1; } ej.eq.g.visible = e > .01; const c = ej.centro; sombra.position.set(c.x * mez, .002, (c.z - .0) * mez); sombra.scale.set(1 + (ej.tam.x * 1.5 - 1) * mez, 1 + (ej.tam.z * 2.2 - 1) * mez, 1); }
  function limites(id) { const a = new THREE.Vector3(9, 9, 9), b = new THREE.Vector3(-9, 0, -9); for (const k of [0, .5, 1]) { const S = sol.resolver(sol.pose(id, k)); [S.L, S.R].forEach((l, s) => { const add = v => { const x = s ? -v.x : v.x; a.min(new THREE.Vector3(x, v.y, v.z)); b.max(new THREE.Vector3(x, v.y, v.z)); }; l.pos.forEach(add); add(l.agarre); add(sol.enHueso(l, 'cabeza', new THREE.Vector3(0, 1.71, .02))); add(sol.enHueso(l, 'puntas', new THREE.Vector3(.09, .01, .12))); }); } a.y = Math.min(a.y, 0); if (POSES[id].x.some(x => x[0] === 'barra' && x[1] >= 1 || /barrafija/.test(x[0]))) { a.x = Math.min(a.x, -.78); b.x = Math.max(b.x, .78); } return [a, b]; }
  function animar(dt) { latir(dt); if (!ej) return; mez += Math.sign(mezD - mez) * Math.min(Math.abs(mezD - mez), dt * 1.25); if (mez > .85 && !quieto) ej.t += dt * ritmo; const f = fase(ej.t, POSES[ej.id].t); if (mezD === 0 && mez === 0) { mundo.remove(ej.eq.g); ej.eq.soltar(); ej = null; U.uPosa.value = 0; sombra.position.set(0, .002, 0); sombra.scale.set(1, 1, 1); cabeza.position.set(0, 0, 0); cabeza.quaternion.identity(); sucio = 3; return; } cuadro(f[0]); if (onFase && mezD) onFase(f[1], f[0], Math.floor(ej.t / POSES[ej.id].t.reduce((x, y) => x + y))); sucio = 2; }

  let abajo = null, dedos = 0;
  canvas.addEventListener('pointerdown', e => { dedos++; abajo = dedos === 1 ? {x: e.clientX, y: e.clientY, t: performance.now()} : null; });
  addEventListener('pointercancel', () => { dedos = 0; abajo = null; });
  addEventListener('pointerup', e => { dedos = Math.max(0, dedos - 1); if (!abajo) return; const m = Math.hypot(e.clientX - abajo.x, e.clientY - abajo.y), t = performance.now() - abajo.t; abajo = null; if (e.target !== canvas || m > 9 || t > 600 || ej) return; const h = rayo(e.clientX, e.clientY); alTocar(h && h.g < 255 ? M.groups[h.g] : null, h); });

  let ra = null, dormido = false, anclaG = -1, anclaS = 1, ancla = null, onAncla = null, ult = 0, prA = 0;
  function paso(ahora, cuadroXR) {
    if (ra) { if (!cuadroXR && ra.xr) return; } else requestAnimationFrame(paso); if (dormido || (document.hidden && !ra)) return; const dt = Math.min(.05, (ahora - ult) / 1000); ult = ahora;
    animar(dt);
    if (ra) { ra.paso(cuadroXR, ahora); r.render(esc, ra.cam || cam); return; }
    if (vuelo) { const k = Math.min(1, (ahora - vuelo.t) / vuelo.ms), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2, s = new THREE.Spherical(vuelo.s0.radius + (vuelo.s1.radius - vuelo.s0.radius) * e, vuelo.s0.phi + (vuelo.s1.phi - vuelo.s0.phi) * e, vuelo.s0.theta + vuelo.d * e); ctl.target.lerpVectors(vuelo.t0, vuelo.t1, e); cam.position.setFromSpherical(s).add(ctl.target); sucio = 3; if (k === 1) vuelo = null; }
    if (giro) { const p = cam.position.clone().sub(ctl.target); p.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * .22); cam.position.copy(p.add(ctl.target)); sucio = 2; }
    separarPaso(dt, ahora);
    if (onNom) { if (ahora - nomT > 420 && (sucio > 0 || nomT === 0)) { nomT = ahora; nombres(); } }
    if (ctl.update()) sucio = Math.max(sucio, 2);
    const ac = (u, v, q) => { const d = v - U[u].value; if (Math.abs(d) > .002) { U[u].value += d * Math.min(1, dt * q); sucio = 2; } else U[u].value = v; };
    ac('uPeel', sepD ? 0 : obj.peel, 3.2); ac('uLuz', sepD ? .75 : ej ? .55 : 0, 3); ac('uAO2', obj.ao2, 3.2); ac('uAnySel', obj.sel, 6); ac('uSelK', obj.sel, 6);
    for (let i = 0; i < NG; i++) { const d = meta[i] - U.uF.value[i]; if (Math.abs(d) > .002) { U.uF.value[i] += d * Math.min(1, dt * 1.8); sucio = 2; } else U.uF.value[i] = meta[i]; }
    if (sucio > 0) { sucio--; pintar(); if (sucio) { prT += ahora - prA; if (++prN === 40) { const m = prT / 40; if (m > 34 && pr > 1) { pr = Math.max(1, pr * .8); r.setPixelRatio(pr); r.setSize(W, H, false); } prT = prN = 0; } } } prA = ahora;
  }
  function pintar() { luces.quaternion.copy(cam.quaternion); luces.position.copy(ctl.target);
    const s = U.uPeel.value < .98; for (const k in mallas) for (const m of mallas[k]) m.visible = k[0] === '2' ? s : k[0] === '1' ? capa > 0 || sepD || U.uPeel.value < .6 : true;
    r.render(esc, cam);
    if (onNom) onNom(nomPos(), W, H, arr, margen);
    if (onAncla) { if (!ancla) onAncla(null); else { const v = ancla.clone(); if (anclaG >= 0) { const f = OFF[anclaG]; v.x += f.x * anclaS; v.y += f.y; v.z += f.z; } v.project(cam); onAncla({x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H}); } } }
  // ---------- realidad aumentada: el cuerpo en tu sala ----------
  const ret = new THREE.Mesh(new THREE.RingGeometry(.16, .2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({color: '#e9dfcf'})); ret.visible = false; ret.matrixAutoUpdate = false; esc.add(ret);
  const poner = (x, y, z, cx, cz) => { mundo.position.set(x, y, z); const E = ej ? POSES[ej.id].cam[0] * Math.PI / 180 : 0; mundo.rotation.y = Math.atan2(cx - x, cz - z) - E; mundo.visible = true; };
  function luzFija() { luces.quaternion.identity(); luces.position.set(0, 0, 0); luces.scale.setScalar(4); }
  async function abrirRA(capaDom, cb) { // Android con Chrome: se ancla de verdad al piso
    const xr = navigator.xr; if (!xr || !await xr.isSessionSupported('immersive-ar').catch(() => false)) return abrirGiro(capaDom, cb);
    const s = await xr.requestSession('immersive-ar', {requiredFeatures: ['hit-test', 'local-floor'], optionalFeatures: ['dom-overlay'], domOverlay: {root: capaDom}}); r.xr.enabled = true; r.xr.setReferenceSpaceType('local-floor'); await r.xr.setSession(s); const vs = await s.requestReferenceSpace('viewer'), hs = await s.requestHitTestSource({space: vs}); let puesto = false; mundo.visible = false; luzFija(); giro = false; const pv = new THREE.Vector3();
    s.addEventListener('select', () => { if (ret.visible) { pv.setFromMatrixPosition(ret.matrix); const c = r.xr.getCamera().position; poner(pv.x, pv.y, pv.z, c.x, c.z); if (!puesto) cb('puesto'); puesto = true; } });
    ra = {xr: true, cam, paso(f) { const h = f?.getHitTestResults(hs)?.[0]; if (h && !puesto) { ret.visible = true; ret.matrix.fromArray(h.getPose(r.xr.getReferenceSpace()).transform.matrix); } else ret.visible = false; }, mover() { puesto = false; mundo.visible = false; cb('buscando'); }, cerrar() { s.end(); }};
    s.addEventListener('end', () => finRA(cb)); r.setAnimationLoop(paso); cb('buscando'); return 'xr'; }
  async function abrirGiro(capaDom, cb) { // iPhone y otros: cámara de fondo y giro del teléfono
    if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission().catch(() => 0);
    const st = await navigator.mediaDevices.getUserMedia({video: {facingMode: 'environment', width: {ideal: 1280}}}), v = document.createElement('video'); v.playsInline = v.muted = true; v.srcObject = st; v.className = 'fondoRA'; canvas.parentElement.prepend(v); await v.play(); const c2 = new THREE.PerspectiveCamera(58, W / H, .05, 30); c2.position.set(0, 1.45, 0); let o = null, y0 = null; const on = e => { if (e.alpha !== null) o = e; }; addEventListener('deviceorientation', on);
    const q = new THREE.Quaternion(), e = new THREE.Euler(), q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), z = new THREE.Vector3(0, 0, 1), q0 = new THREE.Quaternion(); let dist = 2.9, ap = 0; luzFija(); cam.clearViewOffset(); const tac = {}; const tp = ev => { if (ev.type === 'pointerdown') tac.y = ev.clientY; else if (tac.y !== undefined && ev.type === 'pointermove') { dist = Math.max(1.4, Math.min(7, dist + (tac.y - ev.clientY) * .008)); tac.y = ev.clientY; coloca(); } else tac.y = undefined; }; for (const k of ['pointerdown', 'pointermove', 'pointerup']) canvas.addEventListener(k, tp);
    const coloca = () => poner(-Math.sin(ap) * dist, 0, -Math.cos(ap) * dist, 0, 0); ctl.enabled = false; coloca();
    ra = {xr: false, cam: c2, paso() { c2.aspect = W / H; c2.updateProjectionMatrix(); if (o) { const R = Math.PI / 180; e.set(o.beta * R, o.alpha * R, -o.gamma * R, 'YXZ'); q.setFromEuler(e).multiply(q1).multiply(q0.setFromAxisAngle(z, -(screen.orientation?.angle || 0) * R)); c2.quaternion.copy(q); if (y0 === null) { y0 = 1; this.mover(); } } else c2.lookAt(0, .85, -dist); }, mover() { const d = new THREE.Vector3(0, 0, -1).applyQuaternion(c2.quaternion); ap = Math.atan2(-d.x, -d.z); coloca(); cb('puesto'); }, cerrar() { st.getTracks().forEach(t => t.stop()); removeEventListener('deviceorientation', on); for (const k of ['pointerdown', 'pointermove', 'pointerup']) canvas.removeEventListener(k, tp); v.remove(); finRA(cb); }};
    cb('puesto'); return 'giro'; }
  function finRA(cb) { if (!ra) return; const x = ra.xr; ra = null; if (x) { r.setAnimationLoop(null); r.xr.enabled = false; } requestAnimationFrame(paso); mundo.position.set(0, 0, 0); mundo.rotation.y = 0; mundo.visible = true; ret.visible = false; luces.scale.setScalar(1); ctl.enabled = true; tam(); cam.quaternion.identity(); ctl.update(); if (ej) api.camEjercicio(1); sucio = 4; cb('fin'); }
  requestAnimationFrame(paso);

  const api = {
    abrirRA, moverRA() { ra?.mover(); }, cerrarRA() { ra?.cerrar(); }, dormir(v) { dormido = v; if (!v) sucio = 4; },
    grupos: M.groups, info, camara: cam, control: ctl, pintar, U,
    margen(px) { if (px !== margen) { margen = px; vista(); } },
    colores(f) { meta.fill(0); for (const g in f) { const i = M.groups.indexOf(g); if (i >= 0) meta[i] = f[g]; } if (Object.keys(f).length) sangre.hacia(f); sucio = 3; },
    capa(c) { capa = c; obj.peel = c === 2 ? 0 : 1; obj.ao2 = c === 2 ? 0 : 1; sucio = 3; }, get capaActual() { return capa; },
    frente(ms) { ir(0, ms); }, espalda(ms) { ir(Math.PI, ms); }, girar(v) { giro = v; },
    get angulo() { return Math.atan2(cam.position.x - ctl.target.x, cam.position.z - ctl.target.z); },
    elegir(id, toque, cb) { onAncla = cb || onAncla; if (!id) { obj.sel = 0; ancla = null; sucio = 3; return; }
      const i = M.groups.indexOf(id), o = info[i]; if (i < 0) return; U.uSel.value = i; obj.sel = 1; if (o.capa < 2 && capa === 2 && !toque && !sepD) this.capa(1); if (capa === 0) this.capa(o.capa);
      const lado = toque?.lado === -1 ? -1 : 1, c = o.c.clone(); c.x *= lado; const n = o.n.clone(); n.x *= lado; n.y *= .25; if (Math.abs(n.x) + Math.abs(n.z) < .2) n.z = 1; n.normalize();
      anclaG = i; anclaS = lado; ancla = toque?.p || (sepD || !toque ? ANC[i].p.clone().setX(ANC[i].p.x * lado) : c); if (sepD) c.add(DIR[i].clone().setX(DIR[i].x * lado)); const t = o.max.clone().sub(o.min), f = Math.tan(cam.fov * Math.PI / 360), d = Math.min(dist0, Math.max(.75, Math.max(t.y * 1.9 / (2 * f) * (H / Math.max(1, H - margen)), Math.max(t.x, .16) * 2.4 / (2 * f * W / H))));
      let dir = n; if (toque?.p) { const v = cam.position.clone().sub(ctl.target).normalize(); dir = v.lerp(n, .25).normalize(); }
      giro = false; volar(c.clone().addScaledVector(dir, d), c, 950); },
    separar(v) { if (!!sepD === !!v) return; sepD = v ? 1 : 0; if (!v) sepT = Math.min(sepT, 1.5); nomT = 0; sucio = 3; }, get separado() { return !!sepD; },
    nombres(cb) { onNom = cb; nomT = 0; if (!cb) nomL = []; sucio = 3; },
    ejercicio(id, cb) { onFase = cb || null; if (!id) { mezD = 0; return; } if (!POSES[id]) return; if (ej) { mundo.remove(ej.eq.g); ej.eq.soltar(); } const [a, b] = limites(id), eq = crearEquipo(id, M.rig); ej = {id, t: 0, eq, centro: a.clone().add(b).multiplyScalar(.5), tam: b.clone().sub(a)}; mundo.add(eq.g); mezD = 1; U.uPosa.value = 1; quieto = false; ritmo = 1; this.camEjercicio(1200); sucio = 3; },
    camEjercicio(ms) { if (!ej) return; const [az, al] = POSES[ej.id].cam.map(v => v * Math.PI / 180), c = ej.centro.clone(), t = ej.tam, f = Math.tan(cam.fov * Math.PI / 360), an = Math.abs(Math.cos(az)) * t.x + Math.abs(Math.sin(az)) * t.z + .30, h = t.y * Math.cos(al) + Math.sin(al) * (Math.abs(Math.sin(az)) * t.x + Math.abs(Math.cos(az)) * t.z) + .16, prof = .5 * (Math.abs(Math.sin(az)) * t.x + Math.abs(Math.cos(az)) * t.z), d = Math.max(h / (2 * f) * (H / Math.max(1, H - margen - 30)), an / (2 * f * W / H)) + prof * .6; giro = false; volar(new THREE.Vector3(Math.sin(az) * Math.cos(al), Math.sin(al), Math.cos(az) * Math.cos(al)).multiplyScalar(d).add(c), c, ms); },
    hueso(n) { return sol.resolver(sol.pose(ej.id, 0 + ej.t / POSES[ej.id].t[0])).L.pos[sol.I[n]]; },
    get haciendo() { return ej?.id || null; }, pausa(v) { quieto = v; }, velocidad(v) { ritmo = v; },
    _k(id, k, az, eqv, seg) { if (!ej || ej.id !== id) this.ejercicio(id); mez = mezD = 1; quieto = true; ej.t = k * POSES[id].t[0]; cuadro(k); if (eqv === false) ej.eq.g.visible = false; vuelo = null; const m = margen; this.camEjercicio(1); if (az !== undefined) vuelo.s1.theta = az; cam.position.setFromSpherical(vuelo.s1).add(vuelo.t1); ctl.target.copy(vuelo.t1); vuelo = null; ctl.enableDamping = false; ctl.update(); U.uF.value.set(meta); if (seg) { sangre.U.uT.value = seg; } latir(0); pintar(); },
    enfocar(ids, ms = 1100) { const a = new THREE.Vector3(9, 9, 9), b = a.clone().negate(); let z = 0; for (const g of ids) { const o = info[M.groups.indexOf(g)]; a.min(o.min); b.max(o.max); z += o.n.z; } const w = b.x * 2, h = b.y - a.y, f = Math.tan(cam.fov * Math.PI / 360), t = new THREE.Vector3(0, (a.y + b.y) / 2, 0), d = Math.max(.9, h * 1.3 / (2 * f) * (H / Math.max(1, H - margen - 40)), w * 1.12 / (2 * f * W / H)), s = z < 0 ? -1 : 1; giro = false; volar(new THREE.Vector3(.18 * d * s, t.y + d * .06, d * s), t, ms); },
    despertar() { sucio = 3; }
  }; return api;
}
