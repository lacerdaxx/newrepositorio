// Carro e ícones 3D, modelados por código (three.js r160)
try {
const T = THREE, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x,y,z) => new T.Vector3(x,y,z);

function studio(r) { // luzes de estúdio refletidas na pintura
  const s = new T.Scene(), b = (w,h,x,y,z,c,i) => { const m = new T.Mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i), side:2})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
  s.background = new T.Color('#0a0708');
  b(9,1.3,0,6,2.5,'#fff',9); b(9,.7,0,5,-4,'#fff',5); b(1.2,5,-8,2.5,3,'#fff',6); b(7,.6,2,1.6,9,'#fff',4); b(2,4,8,2,1,'#ff1830',5); b(12,2,0,.5,-9,'#ff1830',2);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s,.02).texture; p.dispose(); return t;
}
function renderer(canvas) {
  const r = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'high-performance'});
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; return r;
}
const chrome = new T.MeshStandardMaterial({color:'#d9d5d6',metalness:1,roughness:.18}), dark = new T.MeshStandardMaterial({color:'#0b0a0a',metalness:.4,roughness:.45}),
  red = new T.MeshPhysicalMaterial({color:'#a8000f',metalness:.45,roughness:.25,clearcoat:1,clearcoatRoughness:.05}), white = new T.MeshPhysicalMaterial({color:'#f4f1f1',roughness:.25,clearcoat:1});
const M = (g,m,x=0,y=0,z=0) => { const o = new T.Mesh(g,m); o.position.set(x,y,z); return o; };

/* ---------- carro ---------- */
{
const stage = document.getElementById('stage'), R = renderer(document.getElementById('car3d'));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(27,1,.1,60); scene.environment = studio(R);
const curve = pts => x => { // interpolação suave entre pontos de controle
  if (x <= pts[0][0]) return pts[0][1]; const n = pts.length; if (x >= pts[n-1][0]) return pts[n-1][1];
  let i = 0; while (x > pts[i+1][0]) i++;
  const m = k => k <= 0 || k >= n-1 ? 0 : (pts[k+1][1]-pts[k-1][1])/(pts[k+1][0]-pts[k-1][0]);
  const [a,ya] = pts[i], [b,yb] = pts[i+1], h = b-a, t = (x-a)/h, t2 = t*t, t3 = t2*t;
  return (2*t3-3*t2+1)*ya + (t3-2*t2+t)*h*m(i) + (3*t2-2*t3)*yb + (t3-t2)*h*m(i+1);
};
const L = 2.3, top_ = curve([[-2.3,.7],[-2,.8],[-1.35,.93],[-.8,.97],[.4,.98],[1.35,1.04],[2,1.05],[2.3,1.02]]), bot = curve([[-2.3,.26],[-1.4,.2],[1.3,.2],[2.3,.34]]),
  wid = curve([[-2.3,.86],[-1.9,.95],[-1.35,1],[-.4,.93],[.5,.94],[1.4,1.02],[2,.97],[2.3,.88]]), roof = curve([[-1.02,.9],[-.6,1.12],[-.1,1.33],[.35,1.385],[.8,1.35],[1.4,1.17],[1.95,1]]);
const pw = (v,e) => Math.sign(v)*Math.pow(Math.abs(v),e);
const body = (u,v) => { const x = L*Math.sin(u*Math.PI/2), a = v*Math.PI, k = Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/L,22)),.36);
  const yt = top_(x), yb = bot(x), c = (yt+yb)/2 , h = (yt-yb)/2, s = -Math.cos(a), z = pw(Math.sin(a),.3);
  const waist = 1 - .07*Math.exp(-Math.pow((s+.15)/.28,2));
  const y = c+h*pw(s,.75)*(.35+.65*k); let zz = wid(x)*z*waist*k;
  const d = Math.min(Math.hypot(x+1.38,y-.36), Math.hypot(x-1.4,y-.36)), f = Math.max(0,Math.min(1,(.66-d)/.24)); // para-lamas
  if (z > .35) zz += Math.max(0,1.0-zz)*f*f*(3-2*f);
  return V(x, y, zz); };
const cabin = (u,v) => { const x = -1.02+2.97*(u+1)/2, a = v*Math.PI/2, e = Math.pow(Math.max(0,1-Math.pow(Math.abs(u),6)),.5), s = Math.sin(a), b = top_(x)-.05;
  return V(x, b+Math.max(0,roof(x)-b)*Math.pow(s,.8), (.36+.45*e)*Math.pow(Math.max(0,Math.cos(a)),.4)*(1-.2*s)); };
function loft(f,nu,nv) { // superfície das duas laterais
  const p = [], uv = [], ix = [];
  for (const side of [1,-1]) { const o = p.length/3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(-1+2*i/nu, j/nv); p.push(q.x,q.y,q.z*side); uv.push(i/nu, j/nv); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o+i*(nv+1)+j, b = a+nv+1; side > 0 ? ix.push(a,b,a+1,b,b+1,a+1) : ix.push(a,a+1,b,b,a+1,b+1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p,3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv,2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function mesh(f,us,vs) { // malha de contorno do raio-X
  const p = [], n = 60;
  const line = q => { for (let i = 0; i < n; i++) for (const s of [1,-1]) for (const k of [i,i+1]) { const w = q(k/n); p.push(w.x,w.y,w.z*s); } };
  for (let i = 0; i <= us; i++) line(t => f(-1+2*i/us, t)); for (let j = 0; j <= vs; j++) line(t => f(-1+2*t, j/vs));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p,3)); return g;
}
const scan = {value:-2.6};
const arch = 'if((min(distance(vP.xy,vec2(-1.38,.36)),distance(vP.xy,vec2(1.4,.36)))<.405)&&abs(vP.z)>.45)discard;';
function patch(m, cut, paint='') { m.onBeforeCompile = s => { s.uniforms.scan = scan;
  s.vertexShader = 'varying vec3 vP;varying vec2 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vQ=' + (paint ? 'uv' : 'vec2(0.)') + ';');
  s.fragmentShader = 'varying vec3 vP;varying vec2 vQ;uniform float scan;\n' + s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n' + cut + paint); };
  m.customProgramCacheKey = () => cut+paint; return m; }
const solid = 'if(vP.x>scan)discard;', wire = 'if(vP.x<scan)discard;';
const paintM = o => new T.MeshPhysicalMaterial({color:'#9c000e',metalness:.5,roughness:.3,clearcoat:1,clearcoatRoughness:.04,side:2,...o});
const car = new T.Group();
const bodyM = patch(paintM(), solid+arch, `
  float ln=min(min(abs(vP.x+.74),abs(vP.x-.3)),abs(vP.x-1.12+.12*vP.y)); if(ln<.007&&vP.y>.33&&abs(vP.z)>.6)diffuseColor.rgb*=.08;
  if(vP.y<.3+.05*smoothstep(1.5,2.3,abs(vP.x)))diffuseColor.rgb=vec3(.006);
  if(vP.x<-2.1&&vP.y>.31&&vP.y<.52&&abs(vP.z)<.7)diffuseColor.rgb=vec3(.004);
  if(vP.x>2.15&&vP.y>.36&&vP.y<.58&&abs(vP.z)<.6)diffuseColor.rgb=vec3(.004);`);
const cabM = patch(paintM({roughness:.12}), solid, `
  float side=1.-smoothstep(.5,.52,vQ.y); float glass=1.;
  if(vQ.y>.56&&vP.x>-.12&&vP.x<.95)glass=0.;
  if(side>.5&&(abs(vP.x-.42)<.03))glass=.3;
  float edge=abs(vQ.y-.53); if(edge<.035&&vP.x<1.6)glass=0.;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004,.003,.004),glass);`);
car.add(new T.Mesh(loft(body,150,56),bodyM), new T.Mesh(loft(cabin,110,36),cabM));
const lineM = patch(new T.LineBasicMaterial({color:'#ff2a42',transparent:true,opacity:.55}), wire);
car.add(new T.LineSegments(mesh(body,46,16),lineM), new T.LineSegments(mesh(cabin,30,8),lineM));
// caixas de roda, faróis, lanternas, retrovisores
const liner = patch(new T.MeshBasicMaterial({color:'#030202',side:2}),solid);
for (const x of [-1.38,1.4]) for (const s of [1,-1]) car.add(M(new T.CylinderGeometry(.408,.408,.36,48,1,true).rotateX(Math.PI/2),liner,x,.36,.8*s), M(new T.CircleGeometry(.41,48),liner,x,.36,.64*s));
const glow = (c,i) => patch(new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),toneMapped:false}), solid);
const strip = (us,v,r,m,out=1.006) => { for (const s of [1,-1]) { const p = us.map(u => { const q = body(u,typeof v === 'function' ? v(u) : v); return V(q.x*out,q.y,q.z*s*out); }); car.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,r,8),m)); } };
const span = (a,b,n=9) => Array.from({length:n},(_,i) => a+(b-a)*i/(n-1));
strip(span(-.93,-.76), u => .6+(u+.93)*.3, .014, glow('#fff',2.6)); strip(span(-.925,-.84), .54, .008, glow('#fff',1.8));
car.add(M(new T.CapsuleGeometry(.007,.95,4,8).rotateX(Math.PI/2), glow('#fff',1.6), -2.3,.6,0));
strip(span(.83,.985), .66, .019, glow('#ff1028',2.2));
car.add(M(new T.CapsuleGeometry(.014,1.15,4,8).rotateX(Math.PI/2), glow('#ff1028',2.2), 2.295,.8,0));
for (const s of [1,-1]) { const e = M(new T.SphereGeometry(1,24,16), patch(paintM(),solid), -.62,1.03,.93*s); e.scale.set(.1,.065,.12); car.add(e, M(new T.BoxGeometry(.05,.02,.2),dark,-.6,.99,.83*s)); }
// rodas
const wheels = [];
const spoke = new T.BoxGeometry(.035,.25,.03);
for (const x of [-1.38,1.4]) for (const s of [1,-1]) {
  const w = new T.Group(); w.position.set(x,.363,.87*s);
  w.add(M(new T.TorusGeometry(.285,.078,18,56).scale(1,1,1.5),new T.MeshStandardMaterial({color:'#0a0909',roughness:.75})), M(new T.TorusGeometry(.238,.016,10,56),chrome,0,0,.07*s), M(new T.CylinderGeometry(.24,.24,.04,40).rotateX(Math.PI/2),dark,0,0,-.05*s), M(new T.CylinderGeometry(.17,.17,.05,40).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#777',metalness:1,roughness:.4}),0,0,-.02*s), M(new T.CylinderGeometry(.045,.045,.06,24).rotateX(Math.PI/2),red,0,0,.07*s));
  for (let i = 0; i < 10; i++) { const g = new T.Group(), b = M(spoke,chrome,i%2?.02:-.02,.125,.06*s); g.rotation.z = Math.floor(i/2)*Math.PI*2/5; b.rotation.z = i%2?-.16:.16; g.add(b); w.add(g); }
  wheels.push(w); car.add(w);
}
scene.add(car);
const mirror = car.clone(); mirror.scale.y = -1; scene.add(mirror); // reflexo no piso
const tex = (stops,w=256) => { const c = document.createElement('canvas'); c.width = c.height = w; const g = c.getContext('2d'), d = g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); stops.forEach(([o,k]) => d.addColorStop(o,k)); g.fillStyle = d; g.fillRect(0,0,w,w); return new T.CanvasTexture(c); };
const plane = (w,h,m,y) => { const o = M(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),m,0,y); scene.add(o); return o; };
plane(10,7.5,new T.MeshBasicMaterial({map:tex([[0,'rgba(10,2,3,.8)'],[.55,'rgba(10,2,3,.86)'],[1,'rgba(10,2,3,0)']]),transparent:true,depthWrite:false}),.001).renderOrder = 1;
plane(5.6,3,new T.MeshBasicMaterial({map:tex([[0,'rgba(0,0,0,.95)'],[.55,'rgba(0,0,0,.75)'],[1,'rgba(0,0,0,0)']]),transparent:true,depthWrite:false}),.004).renderOrder = 2;
// faixas de luz no piso
const streaks = Array.from({length:16},(_,i) => { const m = M(new T.BoxGeometry(.7+i%4*.4,.004,.014),new T.MeshBasicMaterial({color:i%3?'#d4001a':'#fff',transparent:true}),0,.01,(i%2?1:-1)*(1.25+(i*.37)%1.7)); m.userData = {o:i*.61,v:2.4+i%5*.5}; m.renderOrder = 3; scene.add(m); return m; });
// feixe do scanner
const beam = new T.Group();
const veil = new T.Mesh(new T.PlaneGeometry(2.7,1.75).rotateY(Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:T.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float e=pow(max(abs(u.x-.5),abs(u.y-.5))*2.,7.);gl_FragColor=vec4(1.,.07,.14,.07+.5*e);}'}));
veil.position.y = .88; veil.renderOrder = 5; beam.add(veil); scene.add(beam);
const key = new T.DirectionalLight('#fff',1.6); key.position.set(-3,6,5); scene.add(key);

const tags = [...stage.querySelectorAll('.tag')].map(el => ({el, p:V(...el.dataset.p.split(',').map(Number))}));
let W = 0, H = 0, yaw = 0, aim = 0, drag = null, vis = true;
function size() { W = stage.clientWidth; H = stage.clientHeight; R.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 2 : 1.6)); R.setSize(W,H,false); cam.aspect = W/H; const d = Math.max(7.9, 12.9/cam.aspect); cam.position.set(-.46*d, .2*d, .84*d); cam.lookAt(-.02,.62,0); cam.updateProjectionMatrix(); if (calmo) frame(0); }
stage.onpointerdown = e => { drag = e.clientX - aim*260; };
addEventListener('pointermove', e => { if (drag !== null) aim = Math.max(-1.1, Math.min(1.1,(e.clientX-drag)/260)); else if (e.pointerType === 'mouse') aim = (e.clientX/innerWidth-.5)*.28; });
for (const n of ['pointerup','pointercancel']) addEventListener(n, () => drag = null);
const ease = t => t*t*(3-2*t);
function frame(ms) {
  const t = ms/1000, c = (t+.6)%13; // 0-4 s revela, 4-9 s carro completo, 9-12 s volta ao raio-X
  const k = calmo ? .62 : c < 4 ? ease(c/4) : c < 9 ? 1 : c < 12 ? 1-ease((c-9)/3) : 0;
  scan.value = -2.55+5.1*k; beam.position.x = scan.value; beam.visible = k > 0 && k < 1;
  yaw += (aim-yaw)*.06; const r = calmo ? 0 : yaw+Math.sin(t*.35)*.1; car.rotation.y = r; mirror.rotation.y = r; beam.rotation.y = r; beam.position.set(scan.value*Math.cos(r),0,-scan.value*Math.sin(r));
  if (!calmo) { wheels.forEach(w => w.rotation.z = t*5); mirror.children.forEach(o => { if (o.isGroup) o.rotation.z = t*5; }); }
  streaks.forEach(s => { const x = ((s.userData.o*3+t*s.userData.v)%9)-4.5; s.position.x = x; s.material.opacity = .75*Math.max(0,1-Math.pow(Math.abs(x)/4.5,2)); });
  scene.updateMatrixWorld();
  tags.forEach(({el,p}) => { const q = p.clone().applyAxisAngle(V(0,1,0),r).project(cam), x = (q.x+1)/2*W, y = (1-q.y)/2*H, w = el.offsetWidth, up = el.dataset.up && W < 700 ? 54 : 26; el.style.setProperty('--up',up+'px'); el.style.transform = `translate(${Math.max(8,Math.min(W-w-8,x-w/2))}px,${y-el.offsetHeight-up}px)`; el.style.opacity = scan.value > p.x ? 1 : 0; });
  R.render(scene,cam);
}
const carRO = new ResizeObserver(size); carRO.observe(stage);
const carIO = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); carIO.observe(stage);
if (!calmo) R.setAnimationLoop(ms => { if (vis && W) frame(window.__t ?? ms); });
}

/* ---------- ícones ---------- */
{
const off = document.createElement('canvas'), R = renderer(off), N = 420; R.setPixelRatio(1); R.setSize(N,N,false);
const env = studio(R), cam = new T.PerspectiveCamera(28,1,.1,30); cam.position.set(0,.9,6.2); cam.lookAt(0,0,0);
const ext = (sh,d=.5) => new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:.09,bevelSize:.09,bevelSegments:6,curveSegments:32}).translate(0,0,-d/2);
const cyl = (r,h,s=48) => new T.CylinderGeometry(r,r,h,s), G = (...a) => { const g = new T.Group(); g.add(...a); return g; };
const lamp = new T.MeshBasicMaterial({color:'#ff2038',toneMapped:false});
const make = {
  ima() { const s = new T.Shape(); s.moveTo(-.95,.35); s.lineTo(-.95,-.1); s.absarc(0,-.1,.95,Math.PI,0,false); s.lineTo(.95,.35); s.lineTo(.4,.35); s.lineTo(.4,-.1); s.absarc(0,-.1,.4,0,Math.PI,true); s.lineTo(-.4,.35);
    const tip = x => { const q = new T.Shape(); q.moveTo(x-.275,.5); q.lineTo(x+.275,.5); q.lineTo(x+.275,.95); q.lineTo(x-.275,.95); return M(ext(q),white); }; const g = G(M(ext(s),red),tip(-.675),tip(.675)); g.rotation.z = -.35; return g; },
  balao() { const s = new T.Shape(), w = 1.05, h = .7, r = .35; s.moveTo(-w+r,-h); s.lineTo(-.45,-h); s.lineTo(-.75,-1.15); s.lineTo(.1,-h); s.lineTo(w-r,-h); s.absarc(w-r,-h+r,r,-Math.PI/2,0); s.absarc(w-r,h-r,r,0,Math.PI/2); s.absarc(-w+r,h-r,r,Math.PI/2,Math.PI); s.absarc(-w+r,-h+r,r,Math.PI,Math.PI*1.5);
    return G(M(ext(s,.4),red),...[-.5,0,.5].map(x => M(new T.SphereGeometry(.15,24,16),white,x,0,.32)),...[-.5,0,.5].map(x => M(new T.SphereGeometry(.15,24,16),white,x,0,-.32))); },
  chave() { const f = new T.Shape(); f.absellipse(0,0,.62,.72,0,Math.PI*2); const h = new T.Path(); h.absellipse(0,.42,.15,.13,0,Math.PI*2); f.holes.push(h);
    const b = new T.Shape(); b.moveTo(-.17,0); b.lineTo(-.17,-1.45); b.lineTo(0,-1.62); b.lineTo(.17,-1.45); b.lineTo(.17,-1.25); b.lineTo(.36,-1.15); b.lineTo(.17,-1); b.lineTo(.17,-.85); b.lineTo(.36,-.72); b.lineTo(.17,-.58); b.lineTo(.17,0);
    const g = G(M(ext(f,.24),red,0,.62),M(ext(b,.04),chrome,0,.1),M(new T.TorusGeometry(.32,.045,12,40),chrome,0,1.42),...[.22,-.22].map(z => M(cyl(.17,.08).rotateX(Math.PI/2),white,0,.5,z))); g.scale.setScalar(.78); g.position.y = .12; g.rotation.z = .5; return g; },
  medidor() { const g = G(M(cyl(1.15,.36).rotateX(Math.PI/2),dark),M(new T.TorusGeometry(1.15,.13,20,72),chrome),M(new T.TorusGeometry(.8,.07,12,60,Math.PI*1.35).rotateZ(-.55),red,0,0,.2));
    for (let i = 0; i < 7; i++) { const a = -.55+i*Math.PI*1.35/6, m = M(new T.BoxGeometry(.16,.045,.04),white,Math.cos(a)*.56,Math.sin(a)*.56,.2); m.rotation.z = a; g.add(m); }
    const n = G(M(new T.BoxGeometry(.08,.8,.05),lamp,0,.34,.28)); n.name = 'needle'; g.add(n,M(cyl(.16,.2).rotateX(Math.PI/2),chrome,0,0,.25)); return g; },
  moedas() { const g = new T.Group(); [[-.5,3,0],[.52,5,.1]].forEach(([x,n,z]) => { for (let i = 0; i < n; i++) { const c = G(M(cyl(.52,.19),i%2?white:red),M(new T.TorusGeometry(.52,.05,10,48).rotateX(Math.PI/2),i%2?chrome:red),M(new T.TorusGeometry(.32,.03,8,40).rotateX(Math.PI/2),chrome,0,.1)); c.position.set(x+Math.sin(i*2.1)*.05,-.85+i*.3,z); g.add(c); } }); return g; },
  volante() { const g = G(M(new T.TorusGeometry(1.05,.15,20,72),dark),M(new T.TorusGeometry(1.05,.157,20,30,1.1).rotateZ(Math.PI/2-.55),red),M(cyl(.36,.26).rotateX(Math.PI/2),red),M(new T.TorusGeometry(.36,.045,12,48),chrome,0,0,.12));
    for (const a of [0,Math.PI,-Math.PI/2]) { const s = M(new T.BoxGeometry(.72,.2,.12),chrome,Math.cos(a)*.66,Math.sin(a)*.66); s.rotation.z = a; g.add(s); } return g; }
};
const list = [...document.querySelectorAll('canvas[data-icon]')].map((c,i) => { c.width = c.height = N; const s = new T.Scene(), g = make[c.dataset.icon](), p = G(g); s.environment = env; s.add(p); const l = new T.DirectionalLight('#fff',1.5); l.position.set(-3,5,5); s.add(l); return {c,s,p,g,i,x:c.getContext('2d'),on:false,boost:0,kind:c.dataset.icon}; });
const draw = (o,t) => { o.boost *= .95; o.spin = (o.spin||0)+o.boost;
  o.p.rotation.set(.18+Math.sin(t*.8+o.i)*.08, Math.sin(t*.7+o.i*.9)*.55-.25+o.spin, 0); o.p.position.y = Math.sin(t*1.1+o.i)*.06;
  if (o.kind === 'medidor') o.g.getObjectByName('needle').rotation.z = -.5+Math.sin(t*1.3)*.5; if (o.kind === 'volante') o.g.rotation.z = Math.sin(t*.9)*.6;
  R.render(o.s,cam); o.x.clearRect(0,0,N,N); o.x.drawImage(off,0,0); };
const icIO = new IntersectionObserver(es => es.forEach(e => { list.find(o => o.c === e.target).on = e.isIntersecting; }));
let last = 0; const loop = ms => { requestAnimationFrame(loop); if (ms-last < 30) return; last = ms; list.forEach(o => o.on && draw(o,ms/1000)); };
list.forEach(o => { icIO.observe(o.c); draw(o,1); o.c.parentNode.onpointerenter = () => { if (!calmo) o.boost = .3; }; });
if (!calmo) requestAnimationFrame(loop);
}
} catch (e) { // sem WebGL: imagem no lugar do 3D
  console.warn(e); document.documentElement.classList.add('nogl'); const s = document.getElementById('stage'); s.classList.add('off'); s.querySelector('canvas').style.display = 'none';
}
