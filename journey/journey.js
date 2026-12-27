{
// One fixed scene, driven by the scroll. T counts the sections of the page (0 = title); every value below is keyframes on T.
// This file: the scroll, the clock, the maps, and the land from T = 0 to 12.6. From there people.js paints the people.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const cv = $('#scene'), steps = $$('.step'), says = $$('.say'), whens = $$('.when'), names = $('.names'), wait = $('.wait'), keys = $$('.play');
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches; try { if (localStorage.getItem('move')) calm = false; } catch {}            // still pictures until Play is pressed, once
const small = Math.min(innerWidth, innerHeight) < 700;
const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const key = (T, k, soft = true) => {                       // k = [T0, v0, T1, v1, ...]
  if (T <= k[0]) return k[1];
  for (let i = 2; i < k.length; i += 2) if (T < k[i]) { let t = (T - k[i - 2]) / (k[i] - k[i - 2]); if (soft) t = t * t * (3 - 2 * t); return lerp(k[i - 1], k[i + 1], t); }
  return k[k.length - 1];
};
console.assert(key(1.5, [1, 0, 2, 10]) === 5 && key(0, [1, 3, 2, 4]) === 3 && key(9, [1, 3, 2, 4]) === 4, 'keyframes');

// ---------- the clock ----------
const root = document.documentElement, bn = () => root.lang === 'bn', digits = v => bn() ? String(v).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(v);
const YEARS = [1, 4.6e9, 1.35, 4.54e9, 2, 4.52e9, 2.9, 4.45e9, 3.6, 4.38e9, 4, 3.8e9, 4.35, 3.48e9, 4.62, 2.45e9, 4.9, 1.2e9, 5.04, 5.4e8, 5.22, 3.2e8, 5.6, 2.95e8, 6, 2.85e8, 6.52, 2.55e8, 6.8, 1.9e8, 7.04, 1.3e8, 7.5, 6.6e7, 7.64, 6.6e7, 8, 5.5e7, 8.5, 5e7, 9, 3.9e7, 10, 2e6, 10.9, 1e5, 11.3, 2.1e4, 11.42, 2e4, 12, 7e3, 12.2, 3e3];
const LOG = YEARS.map((v, i) => i % 2 ? Math.log(v) : v);
const deep = T => {
  const y = Math.exp(key(T, LOG, false)), near = k => (Math.round(y / k) * k).toLocaleString('en-US');
  if (bn()) return digits(y > 1e9 ? Math.round(y / 1e7) + ' কোটি' : y > 1e7 ? +(y / 1e7).toFixed(1) + ' কোটি' : y > 1e5 ? Math.round(y / 1e5) + ' লাখ' : y > 1e4 ? Math.round(y / 1e3) + ' হাজার' : near(100)) + ' বছর আগে';
  return y > 1e9 ? (y / 1e9).toFixed(2) + ' billion years ago' : y > 1e6 ? Math.round(y / 1e6) + ' million years ago' : near(y > 1e5 ? 1e4 : y > 1e4 ? 1e3 : 100) + ' years ago';
};
// the calendar: [T, year, T, year, y = years, d = days]; a year is a decimal, so that days can run too
const day = (y, m, d) => y + (Date.UTC(y, m - 1, d, 12) - Date.UTC(y, 0, 1)) / (Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1));
const CALENDAR = [[13, -3000, 13.95, -2300, ''], [14, -2000, 14.85, -800, 'y'], [15, -400, 15.5, -230, 'y'], [16, 750, 16.5, 820, 'y'], [17, 1040, 17.8, 1054, 'y'], [18, 1204, 18.7, 1352, 'y'], [19, 1414, 19.7, 1459, 'y'], [20, 1610, 20.8, 1700, 'y'], [21, 1700, 21.5, 1747, 'y'],
  [22, day(1757, 6, 23), 22.9, day(1757, 6, 23), 'd'], [23, 1765, 23.72, 1770, 'y'], [24, 1787, 24.8, 1860, 'y'], [25, 1872, 25.7, 1901, 'y'], [26, 1905, 26.75, 1911, 'y'], [27, 1943, 27.9, 1943.95, 'y'], [28, day(1947, 8, 14), 28.9, day(1947, 8, 14), 'd'], [29, day(1952, 2, 21), 29.9, day(1952, 2, 21), 'd'],
  [30, day(1970, 11, 12), 30.9, day(1970, 11, 12), 'd'], [31, day(1970, 12, 7), 31.5, day(1971, 3, 7), 'd'], [32, day(1971, 3, 25), 32.9, day(1971, 3, 25), 'd'], [33, day(1971, 3, 26), 33.92, day(1971, 12, 2), 'd'], [34, day(1971, 12, 3), 34.5, day(1971, 12, 16), 'd'], [35, day(1971, 12, 16), 35.6, day(1972, 1, 17), 'd'],
  [36, 1974, 36.32, 1998, 'y'], [36.32, 1998, 36.8, 2022, 'y'], [37, day(2024, 7, 1), 37.55, day(2024, 8, 5), 'd'], [38, 2026.95, 41, 2026.95, 'm']];
const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const row = T => CALENDAR.findLast(r => T >= r[0]) || CALENDAR[0], yearAt = T => { const [a, v, b, w] = row(T); return lerp(v, w, clamp((T - a) / (b - a))); };
const clock = T => {
  if (T < 13) return deep(T);
  const kind = row(T)[4], y = yearAt(T);
  if (!kind) return bn() ? 'হাজার হাজার বছর আগে' : 'Thousands of years ago';
  if (kind === 'y') { const n = Math.floor(y + 1e-6), k = Math.round(-y / 10) * 10; return n < 0 ? digits(bn() ? 'খ্রিষ্টপূর্ব ' + k : k + ' BCE') : digits(n < 1000 ? (bn() ? n + ' খ্রিষ্টাব্দ' : n + ' CE') : n); }
  const Y = Math.floor(y), d = new Date(Date.UTC(Y, 0, 1) + (y - Y) * (Date.UTC(Y + 1, 0, 1) - Date.UTC(Y, 0, 1))), en = { month: 'long', year: 'numeric', timeZone: 'UTC' };
  return bn() ? digits((kind === 'd' ? d.getUTCDate() + ' ' : '') + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear()) : d.toLocaleDateString('en-GB', kind === 'd' ? { day: 'numeric', ...en } : en);
};
if (!bn()) console.assert(clock(29.5) === '21 February 1952' && clock(34.6) === '16 December 1971' && clock(15) === '400 BCE' && clock(16) === '750 CE' && clock(12.9) === '3,000 years ago', 'clock', clock(29.5), clock(34.6), clock(15), clock(16), clock(12.9));

const other = () => bn() ? 'en' : 'bn', tongue = $('.lang'), dates = () => whens.forEach((w, i) => { w.textContent = clock(i + 1.5); });
const speak = l => { root.lang = l; const t = other(); document.title = TEXT[l].title; tongue.textContent = { en: 'English', bn: 'বাংলা' }[t]; tongue.lang = t; dates(); };
speak(root.lang); tongue.addEventListener('click', () => { speak(other()); try { localStorage.setItem('lang', root.lang); } catch {} });
const menu = $('.jump'); addEventListener('click', e => { if (!e.target.closest('.jump') || e.target.closest('.jump a')) menu.open = false; }); addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });
addEventListener('scroll', () => $('.bar').classList.toggle('on', $('.after').getBoundingClientRect().top < 60), { passive: true });       // over the book the bar needs a ground
const still = () => { root.classList.add('still'); wait.remove(); keys.forEach(b => { b.hidden = true; }); };
const start = () => {
// ---------- small WebGL helpers ----------
const build = (vs, fs) => {
  const p = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(k); gl.shaderSource(h, '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n' + s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
  return { p, u };
};
const SET = { [gl.FLOAT]: 'uniform1f', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv', [gl.SAMPLER_2D]: 'uniform1i' };
const use = (q, v) => { gl.useProgram(q.p); for (const k in v) if (q.u[k]) { const [at, t] = q.u[k]; if (t === gl.FLOAT_MAT4 || t === gl.FLOAT_MAT3) gl[t === gl.FLOAT_MAT4 ? 'uniformMatrix4fv' : 'uniformMatrix3fv'](at, false, v[k]); else gl[SET[t]](at, v[k]); } };
const buffer = (data, what = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(what, b); gl.bufferData(what, data, gl.STATIC_DRAW); return b; };
const shape = (data, sizes, index) => {                     // interleaved floats, in attribute order 0, 1, 2
  const a = gl.createVertexArray(); gl.bindVertexArray(a); const b = buffer(data), st = sizes.reduce((x, y) => x + y) * 4; let off = 0;
  sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, off); off += n * 4; });
  if (index) buffer(index, gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { a, b, n: index ? index.length : data.length * 4 / st, index: !!index };
};
const draw = (s, mode = gl.TRIANGLES) => { gl.bindVertexArray(s.a); if (s.index) gl.drawElements(mode, s.n, gl.UNSIGNED_INT, 0); else gl.drawArrays(mode, 0, s.n); };
const texture = (unit, mip = true) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; };
const unpack = async src => { const f = await fetch(src); if (!f.ok) throw Error(src); return createImageBitmap(await f.blob(), { colorSpaceConversion: 'none' }); };
const upload = (unit, im, mip = true) => { const t = texture(unit, mip); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); if (mip) gl.generateMipmap(gl.TEXTURE_2D); im.close(); return t; };
const picture = async (unit, src, mip) => upload(unit, await unpack(src), mip);
const SCREEN = shape(new Float32Array([-1, -1, 3, -1, -1, 3]), [2]), FLAT = 'layout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

// ---------- noise, painted once on the graphics card: r land, g cracks, b clouds, a grain ----------
const NOISE = `const float PI=3.14159265;
vec3 g3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453)*2.-1.;}
float n3(vec3 x){vec3 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.);vec2 e=vec2(0,1);
return .5+.62*mix(mix(mix(dot(g3(i),f),dot(g3(i+e.yxx),f-e.yxx),u.x),mix(dot(g3(i+e.xyx),f-e.xyx),dot(g3(i+e.yyx),f-e.yyx),u.x),u.y),mix(mix(dot(g3(i+e.xxy),f-e.xxy),dot(g3(i+e.yxy),f-e.yxy),u.x),mix(dot(g3(i+e.xyy),f-e.xyy),dot(g3(i+e.yyy),f-e.yyy),u.x),u.y),u.z);}
float fbm(vec3 p,int o){float a=.5,s=0.,w=0.;for(int i=0;i<9;i++){if(i>=o)break;s+=a*n3(p);w+=a;p=p*2.03+vec3(1.7,9.2,3.1);a*=.52;}return s/w;}
float h2(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 g2(vec2 p){float a=h2(p)*6.2831853;return vec2(cos(a),sin(a));}
float n2(vec2 x,float P){vec2 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),a=mod(i,P),b=mod(i+1.,P);return .5+.7*mix(mix(dot(g2(a),f),dot(g2(vec2(b.x,a.y)),f-vec2(1,0)),u.x),mix(dot(g2(vec2(a.x,b.y)),f-vec2(0,1)),dot(g2(b),f-1.),u.x),u.y);}
float f2(vec2 u,float P,int o){float a=.5,s=0.,w=0.;for(int i=0;i<9;i++){if(i>=o)break;s+=a*n2(u*P+float(i)*7.3,P);w+=a;P*=2.;a*=.53;}return s/w;}`;
const ball = build(FLAT, NOISE + `out vec4 o;uniform vec2 res;void main(){vec2 u=gl_FragCoord.xy/res;float a=(u.x-.5)*2.*PI,b=(.5-u.y)*PI;vec3 q=vec3(cos(b)*sin(a),sin(b),cos(b)*cos(a))+4.;
vec3 w=vec3(fbm(q*2.1,5),fbm(q*2.1+7.,5),fbm(q*2.1+13.,5))-.5;float land=smoothstep(.30,.70,fbm(q*2.2+w*1.4,8));
float cr=1.-abs(2.*fbm(q*3.6+w*2.,6)-1.)*2.2;float cl=smoothstep(.30,.72,fbm(q*vec3(2.6,5.2,2.6)+w*vec3(6.,2.6,6.),9));o=vec4(land,pow(max(cr,0.),3.),cl,smoothstep(.3,.7,fbm(q*21.,5)));}`);
const tile = build(FLAT, NOISE + `out vec4 o;uniform vec2 res;void main(){vec2 u=gl_FragCoord.xy/res;vec2 w=vec2(f2(u,4.,5),f2(u+.37,4.,5))-.5;
o=vec4(smoothstep(.28,.72,f2(u+w*.10,5.,8)),pow(max(1.-abs(2.*f2(u+w*.12+.21,6.,6)-1.)*2.2,0.),3.),smoothstep(.30,.72,f2(u+w*.34+.6,5.,8)),smoothstep(.30,.70,f2(u+.13,32.,5)));}`);
const paintTo = (unit, prog, w, h, sides) => {
  const t = texture(unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, h); use(prog, { res: [w, h] }); draw(SCREEN); gl.deleteFramebuffer(fb);
  gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, sides);
};
const NW = small ? 1024 : 2048, NF = small ? 512 : 1024; paintTo(0, ball, NW, NW / 2, gl.MIRRORED_REPEAT); paintTo(8, tile, NF, NF, gl.REPEAT);

// ---------- the planet ----------
const planet = build(FLAT, `out vec4 o;const float PI=3.14159265;uniform sampler2D N,F,A,B;uniform vec4 moon;uniform mat3 toA,toB;uniform vec3 inNow,inA,inB,deccan;uniform vec2 res,ctr,hot;
uniform vec3 mist;uniform float R,NH,NF,time,lon,lat,melt,crust,seas,air,atm,paleo,m,cover,white,flash,lava,heat,grow,dusty,inner,warm,drift;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 burn(float t){return vec3(smoothstep(.05,.85,t),pow(clamp((t-.3)/1.3,0.,1.),1.45),pow(clamp((t-.75)/1.2,0.,1.),1.7));}
vec2 uvOf(vec3 q){return vec2(atan(q.x,q.z)/(2.*PI)+.5,.5-asin(clamp(q.y,-1.,1.))/PI);}
vec4 tri(vec3 q,float k,float l){vec3 w=q*q*q*q;w/=w.x+w.y+w.z;return textureLod(F,q.yz*k,l)*w.x+textureLod(F,q.zx*k+.37,l)*w.y+textureLod(F,q.xy*k+.71,l)*w.z;}
vec3 sky(vec2 f){vec3 c=vec3(.008,.011,.023);for(int k=0;k<2;k++){float s=k==0?3.2:7.;vec2 g=floor(f/s/res.y*760.),r=vec2(hash(g+float(k)*7.),hash(g+3.7));float on=step(.9915,hash(g+9.1));vec2 d=fract(f/s/res.y*760.)-.2-.6*r;float tw=.75+.25*sin(time*(1.+3.*r.x)+r.y*40.);c+=on*tw*mix(vec3(.75,.85,1.),vec3(1.,.86,.7),r.y)*exp(-dot(d,d)*(k==0?46.:30.))*(k==0?.75:1.);}return c;}
vec4 disc(vec2 p){                                          // the dust around the young Earth: a flat, turning disc seen at a slant
p=vec2(p.x*.9713+p.y*.2377,p.y*.9713-p.x*.2377);vec2 f=vec2(p.x,p.y/.3523);float r=length(f),a=atan(-f.y,f.x)/(2.*PI),w=.72/pow(r+.18,1.3),x=fract(time/9.),y=fract(time/9.+.5),v=r*.22+.11,l=max(0.,log2(NH*.22/(R/grow))+.5);
float d=mix(textureLod(N,vec2(a-(y-.5)*w+.4,v),l).r,textureLod(N,vec2(a-(x-.5)*w,v),l).r,1.-abs(2.*x-1.)),e=mix(textureLod(F,vec2(a*3.-(y-.5)*w*3.,r*.9),l).b,textureLod(F,vec2(a*3.-(x-.5)*w*3.,r*.9),l).b,1.-abs(2.*x-1.)),t=r-inner;
d=smoothstep(.22,.95,d*.62+e*.45)*smoothstep(0.,.16,t)*exp(-max(t,0.)*.50)*(.70+.30*cos(r*4.6+1.));vec3 c=mix(vec3(1.,.74,.44),vec3(.44,.25,.16),smoothstep(0.,2.1,t))*1.25/(.55+t*1.1);c=mix(c,burn(1.25-.42*t)*1.3,warm);
return vec4(c*d,d*.75)*(1.-step(0.,f.y)*step(length(p),grow))*dusty;}
void main(){vec2 p=(gl_FragCoord.xy-ctr)/R;float r=length(p),px=1.5/R;vec3 L=normalize(vec3(-.62,.36,.62)),col=sky(gl_FragCoord.xy),airc=mix(vec3(1.,.56,.30),vec3(.34,.62,1.),air);
float lit=.30+.70*max(dot(normalize(vec3(p,.3)),L),0.),out1=max(r-1.,0.);
col+=burn(1.)*melt*melt*.55*exp(-out1*4.6)+airc*atm*lit*exp(-out1*24.)*.95+dusty*(1.-warm*.6)*vec3(1.,.62,.34)*.50*exp(-r*grow*1.9);
if(moon.w<0.||r>1.){vec2 d=(p-moon.xy)/max(moon.z,1e-4);float q=length(d);if(moon.z>0.&&q<1.06){vec3 n=vec3(d,sqrt(max(1.-q*q,0.)));vec4 t=tri(n,.45,log2(NF*.45/(R*moon.z))),u=tri(n.zxy,1.3,log2(NF*1.3/(R*moon.z)));float s=max(dot(n,L)+(t.r-.5)*.25*(1.-n.z*.5),0.);vec3 g=vec3(.52,.50,.48)*(.50+.45*t.r+.25*u.b)*(1.-.42*smoothstep(.45,.75,t.b))*(.02+1.15*s)+burn(heat*(.45+.75*t.r+.35*u.g));col=mix(col,g,smoothstep(1.,1.-1.5*px/moon.z,q));}col+=burn(heat)*heat*.4*exp(-max(q-1.,0.)*3.5)*step(1.,q)*step(.001,moon.z);}
if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));float c=cos(lat),s=sin(lat),cl0=cos(lon),sl0=sin(lon);vec3 q=vec3(n.x,n.y*c+n.z*s,n.z*c-n.y*s),sf=vec3(q.x*cl0+q.z*sl0,q.y,q.z*cl0-q.x*sl0);vec2 uv=uvOf(q);uv.x+=lon/(2.*PI);float lod=max(0.,log2(NH/(PI*R)*1.4)),day=smoothstep(-.10,.75,dot(n,L)),d0=dot(n,L),fl=log2(NF*.8/R);
vec4 fine=tri(sf,.8,fl);vec3 g=vec3(0);
if(paleo<1.){vec4 a=textureLod(N,uv,lod),e=textureLod(N,uv+vec2(-.0024,-.0024),lod),b=tri(sf.zxy,2.3,fl+1.5);float hg=a.r*.72+fine.r*.28,rel=(a.r-e.r)*2.6+(fine.r-.5)*.55+(b.r-.5)*.35;
vec3 rock=mix(vec3(.15,.12,.105),vec3(.36,.285,.235),b.r*.5+a.r*.5);rock*=.03+1.05*day*clamp(.8+rel,.2,1.8);
float T=melt*(.70+.95*(a.r-.5)+.55*(fine.r-.5)+.30*(b.r-.5)+.05*sin(time*.6+a.b*18.)),solid=smoothstep(1.-crust-.06,1.-crust+.06,hg),crk=max(a.g*smoothstep(.25,.75,fine.b),fine.g*.8);
vec3 w=mix(burn(T)*(.62+.38*n.z),rock+burn(crk*(.55+.75*melt))*step(.02,melt)*(.5+.5*smoothstep(.2,.6,b.b)),solid);
float sl=seas*.72,sea=smoothstep(.015,-.005,hg-sl)*step(.01,seas);vec3 wc=mix(vec3(.02,.085,.075),vec3(.012,.07,.19),air)*(.10+1.25*day)+vec3(.9,.8,.65)*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),34.)*.5;
wc+=vec3(.05,.10,.09)*smoothstep(-.11,.0,hg-sl)*day;g=mix(w,wc,sea);}
if(paleo>0.){vec3 ta=textureLod(A,uv,lod).rgb,tb=textureLod(B,uv,lod).rgb,t=mix(ta,tb,m);
if(drift>0.){vec3 k=smoothstep(.938,.950,vec3(dot(sf,inNow),dot(sf,inA),dot(sf,inB)));float a=(1.-m)*(1.-.999*k.y),b=m*(1.-.999*k.z);t=mix(t,mix((ta*a+tb*b)/(a+b+1e-6),mix(textureLod(A,uvOf(toA*sf),lod).rgb,textureLod(B,uvOf(toB*sf),lod).rgb,m),k.x),drift);}
float sea=smoothstep(.02,.16,t.b-t.r);float hs=exp(-(1.-dot(sf,deccan))*300.);
t*=.07+1.16*day;t+=sea*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),38.)*vec3(.42,.42,.38);t+=burn(.9+.5*fine.g)*hs*lava*(.70+.30*sin(time*2.+uv.x*90.));g=mix(g,t,paleo);}
vec2 cu=uv+vec2(time*.0011,0.);float lo=.86-.80*cover,hi=1.12-.52*cover,dt=fine.b*.7+tri(sf.yzx,2.1,fl+1.4).b*.3,cv=smoothstep(lo,hi,textureLod(N,cu,lod).b*.72+dt*.30),sh=smoothstep(lo,hi,textureLod(N,cu+vec2(-.006,-.005),lod).b*.72+dt*.30);
g*=1.-.45*sh*(1.-cv);g=mix(g,mix(vec3(.78,.62,.48),vec3(.97,.98,1.),air)*(.045+1.02*day)*(.80+.20*dt)+burn(melt*.75)*.35*melt,cv*.95*step(.001,cover));
g+=airc*atm*pow(1.-n.z,2.6)*(.10+.95*smoothstep(-.25,.6,d0));col=mix(col,g,smoothstep(1.,1.-px,r));}
if(moon.w>0.&&r<1.){vec2 d=(p-moon.xy)/moon.z;float q=length(d);if(q<1.){vec3 n=vec3(d,sqrt(1.-q*q));vec4 t=tri(n,.45,log2(NF*.45/(R*moon.z)));col=mix(col,vec3(.34,.29,.26)*(.4+.7*t.r)*(.03+1.1*max(dot(n,L),0.))+burn(heat*(.45+.75*t.r+.5*t.g)),smoothstep(1.,1.-1.5*px/moon.z,q));}}
if(dusty>0.){vec4 d=disc(p*grow);col=col*(1.-d.a)+d.rgb;}
float f=length(p-hot);col+=flash*(vec3(1.,.90,.72)*1.5*exp(-f*f*5.)+vec3(1.,.62,.28)*.95*exp(-f*1.7)+vec3(1.,.8,.5)*.5*exp(-abs(p.y-hot.y-(p.x-hot.x)*.25)*9.-f*.9));col=mix(col,mist,white)+(hash(gl_FragCoord.xy)-.5)/140.;o=vec4(col,1.);}`);

// ---------- dust that falls together ----------
const dust = build(`layout(location=0) in vec4 r;uniform float t,g,asp,R,dpr,ring,ball;uniform vec2 c;out float heat;out float a;
void main(){float rad=mix(.34+6.*pow(r.x,1.15),1.22+1.6*r.x,ring),f=smoothstep(r.w*.62,r.w*.62+.38,g);rad=mix(rad,.3,f*f);float an=r.y*6.28318+t*.55/pow(max(rad,.4),1.5)+f*5.;vec3 p=vec3(cos(an)*rad,(r.z-.5)*(.10+.16*rad)*(1.-f*.7),sin(an)*rad);
float s=.36,k=.24;p=vec3(p.x,p.y*cos(s)-p.z*sin(s),p.y*sin(s)+p.z*cos(s));p.xy=mat2(cos(k),sin(k),-sin(k),cos(k))*p.xy;float hid=step(length(p.xy),ball)*step(p.z,0.);
gl_Position=vec4(c.x+p.x*R/asp,c.y+p.y*R,0.,hid>.5?0.:1.);if(hid>.5)gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=(1.+2.1*r.z*r.z+1.2*f)*dpr*(1.+.12*p.z)*(R*2.2+.35);heat=clamp(1.25-rad*.24+f*.5,0.,1.3);a=(.35+.65*r.w)*(1.-smoothstep(.93,1.,f))*(1.+.10*p.z);}`,
`in float heat;in float a;out vec4 o;uniform float on;void main(){vec2 d=gl_PointCoord-.5;float k=smoothstep(.5,.1,length(d));o=vec4(mix(vec3(.50,.36,.27),vec3(1.,.62,.26),heat)*k*a*on,0.);}`);
const COUNT = small ? 12000 : 40000, rnd = new Float32Array(COUNT * 4).map(() => Math.random()), grains = shape(rnd, [4]);

// ---------- the dotted trail that our rock leaves on the globe ----------
const dots = build(`layout(location=0) in vec3 p;uniform float size;out float a;void main(){gl_Position=vec4(p.xy,0.,1.);a=p.z;gl_PointSize=size;}`, `in float a;out vec4 o;uniform vec3 tone;void main(){float k=smoothstep(.5,.3,length(gl_PointCoord-.5))*a;o=vec4(tone*k,k);}`);
const path = new Float32Array(26 * 3), trail = shape(path, [3]);

// ---------- the land in 3D ----------
const HAZE = 'vec3 haze(vec3 d){return mix(vec3(.75,.83,.91),vec3(.95,.87,.76),pow(max(dot(d,normalize(vec3(-.75,.55,.0))),0.),3.)*.75);}';
// SL holds, for every place: slope east, slope north, height (square root) and the moment it became land
const slopes = build(FLAT, `out vec4 o;uniform vec2 res;uniform sampler2D HT,LA;float raw(vec2 u){float v=textureLod(HT,u,0.).r;return v*v*8400.;}float enc(float x){return .5+.5*sign(x)*sqrt(min(abs(x)/4000.,1.));}
void main(){vec2 u=gl_FragCoord.xy/res,e=1./res;o=vec4(enc(raw(u+vec2(e.x,0))-raw(u-vec2(e.x,0))),enc(raw(u-vec2(0,e.y))-raw(u+vec2(0,e.y))),textureLod(HT,u,0.).r,textureLod(LA,u,0.).r);}`);
const BEND = 'uniform vec4 B;float sunk(vec2 p){float d=max(length(p-B.xy)-B.z,0.);return d*d*B.w;}';   // the round Earth: past B.z from the eye the ground bends down
const LAND = `${BEND}uniform sampler2D SL,ZO;uniform float himal,shil,burma,gap,ex,TOPY,SPAN;
vec2 uvw(vec2 w){return vec2((w.x+12.)/24.,(TOPY-w.y)/SPAN);}
vec4 zones(vec2 u,vec2 sh){vec3 a=textureLod(ZO,u,0.).rgb;return vec4(smoothstep(.4,.6,a.r),a.g,a.b,smoothstep(.4,.6,gap<.001?a.r:textureLod(ZO,u+sh,0.).r));}
float sq(float v){return v*v*8400.;}float dec(float v){v=v*2.-1.;return v*abs(v)*4000.;}
float own(vec4 z){return mix(1.,shil,z.y)*mix(1.,burma,z.z)*(1.-z.x);}
float high(vec2 u,vec2 sh,vec4 z){float a=sq(textureLod(SL,u,0.).b);return gap<.001?a*mix(own(z),himal,z.w):mix(a*own(z),sq(textureLod(SL,u+sh,0.).b)*himal,z.w);}`;
const land = build(`layout(location=0) in vec2 u;uniform mat4 M;uniform float now;out vec2 v;out vec3 w;${LAND}
void main(){v=u;vec2 sh=vec2(0.,gap/SPAN);vec4 z=zones(u,sh);float dry=max(z.w,smoothstep(-.02,.05,now-textureLod(SL,u,0.).a*1.3)*(1.-z.x));w=vec3(u.x*24.-12.,TOPY-u.y*SPAN,high(u,sh,z)*ex*dry);w.z-=sunk(w.xy);gl_Position=M*vec4(w,1.);}`,
`in vec2 v;in vec3 w;out vec4 o;uniform sampler2D DE,GR,F;uniform float now,low,mud,today,time,fog,cloud,white,zoom;uniform vec3 eye;${HAZE}${LAND}
void main(){vec2 sh=vec2(0.,gap/SPAN);vec4 z=zones(v,sh),n1=texture(F,w.xy*.55+.3),n2=texture(F,w.xy*1.9),a=texture(SL,v);
vec3 q=vec3(dec(a.r),dec(a.g),sq(a.b))*mix(own(z),himal,z.w*step(gap,.001));if(gap>.001){vec4 b=textureLod(SL,v+sh,0.);q=mix(q,vec3(dec(b.r),dec(b.g),sq(b.b))*himal,z.w);}float hx=q.x,hy=q.y,h=q.z;vec3 L=normalize(vec3(-.66,-.30,.60)),V=normalize(eye-w);
float A=a.a*1.3,s=now-A+(n1.r-.5)*.035*step(A,.99),wet=max(min(A,1.)-now,0.),dep=pow(texture(DE,v).r,2.)*3500.,shelf=step(.99,A)*smoothstep(0.,16.,low-dep+(n1.r-.5)*26.*min(low*.03,1.)),dry=max(max(z.w,smoothstep(0.,.012,s)*(1.-z.x)),shelf);dry=mix(dry,step(A,1.12),step(1.04,now)*(1.-shelf));
vec3 nn=normalize(vec3(-hx*ex*mix(1.,.55,z.w),-hy*ex*mix(1.,.55,z.w),.04));float lit=.42+.86*max(dot(nn,L),0.);
vec3 g0=texture(GR,mix(v,v+sh,z.w)).rgb,g=g0;float lum=dot(g,vec3(.33)),sat=max(g.r,max(g.g,g.b))-min(g.r,min(g.g,g.b)),snow=smoothstep(.50,.72,lum)*(1.-smoothstep(.09,.20,sat));
vec3 wild=mix(vec3(.105,.175,.085),vec3(.215,.255,.120),n1.r*.6+n2.r*.4)*(.75+.8*lum),bare=mix(vec3(.21,.23,.13),vec3(.36,.30,.22),n1.r);
g=mix(g,wild,(1.-today)*.74*(1.-smoothstep(500.,2600.,h)));float lake=smoothstep(.0,.05,g.b-g.r);g=mix(g,bare,max(max(snow,lake)*(1.-smoothstep(3300.,5200.,h)),.55*z.w*(1.-himal))*(1.-today));
g=mix(mix(vec3(.50,.41,.28),vec3(.37,.33,.20),n1.a),g,mix(smoothstep(.0,.085,s),1.,max(z.w,step(1.04,now))));g=mix(g,mix(vec3(.40,.38,.24),vec3(.24,.30,.15),n1.r),shelf);
g*=mix(lit*1.14,mix(1.,lit*1.1,.45),today);
float front=exp(-wet*7.-dep*.045),d1=wet*1500.+dep;d1=mix(d1,900.,z.x*(1.-z.w));vec3 wc=mix(mix(vec3(.055,.40,.43),vec3(.035,.20,.27),mud),vec3(.012,.062,.150),smoothstep(15.,900.,d1));
wc=mix(wc,vec3(.47,.375,.245),front*mud*(.50+.35*n1.b)*step(now,1.03));vec3 wn=normalize(vec3((texture(F,w.xy*2.3+time*.004).ar-.5)*.16,1.));
wc=wc*(.80+.35*n2.a)+vec3(1.,.93,.80)*pow(max(dot(reflect(-L,wn),V),0.),46.)*.42;wc=mix(wc,g0,today);
vec3 c=mix(wc,g,dry);float cs=smoothstep(.50,.95,texture(F,(w.xy+vec2(.25,.10))*.075+vec2(time*.0010,0.)).b);c*=1.-.40*cs*cloud;
float dist=length(eye-w)/zoom,eg=min(min(v.x,1.-v.x),min(v.y,1.-v.y)),f=max((1.-exp(-pow(dist*.050,2.2)))*fog,(1.-smoothstep(.01,.13,eg))*smoothstep(0.,.35,fog));c=mix(c,haze(-V),f);
o=vec4(mix(c,vec3(.76,.82,.87),white),1.);}`);
const plane = NX => {
  const NY = Math.round(NX * .92), grid = new Float32Array((NX + 1) * (NY + 1) * 2), quads = new Uint32Array(NX * NY * 6);
  for (let j = 0, i = 0; j <= NY; j++) for (let k = 0; k <= NX; k++) { grid[i++] = k / NX; grid[i++] = j / NY; }
  for (let j = NY - 1, i = 0; j >= 0; j--) for (let k = 0; k < NX; k++) { const a = j * (NX + 1) + k, b = a + NX + 1; quads.set([a, b, a + 1, a + 1, b, b + 1], i); i += 6; }
  return shape(grid, [2], quads);
};
const mesh = plane(small ? 260 : 460), cloth = plane(48);
const air = build(FLAT, `out vec4 o;${HAZE}uniform vec2 res,shift;uniform vec3 fwd,rgt,upp,mist;uniform float tanf,white,dip,night,gold;void main(){vec2 p=((gl_FragCoord.xy*2.-res)/res-shift)*vec2(res.x/res.y,1.)*tanf;vec3 d=normalize(fwd+rgt*p.x+upp*p.y);float e=max(d.z-dip,0.);vec3 c=mix(haze(d),vec3(.32,.52,.80),smoothstep(.0,.24,e));c=mix(c,vec3(.03,.07,.18),smoothstep(.10,.75,e));
c=mix(c,mix(vec3(.98,.72,.48),mix(vec3(.55,.50,.60),vec3(.08,.12,.26),smoothstep(.12,.6,e)),smoothstep(.0,.20,e)),gold);
if(night>0.){vec3 n=mix(vec3(.034,.054,.100),vec3(.007,.012,.030),smoothstep(0.,.32,e));vec2 g=vec2(atan(d.x,d.y),asin(clamp(d.z,-1.,1.)))*95.,i=floor(g);float h=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5453);vec2 r=fract(h*vec2(917.,613.)),q=fract(g)-.2-.6*r;n+=step(.94,h)*exp(-dot(q,q)*70.)*smoothstep(.015,.10,e)*(.25+.75*fract(h*77.))*vec3(.85,.92,1.);c=mix(c,n,night);}
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/140.;o=vec4(mix(c,mist,white),1.);}`);
const sheet = build(`layout(location=0) in vec2 u;uniform mat4 M;uniform float TOPY,SPAN,z;out vec3 w;${BEND}void main(){w=vec3(u.x*24.-12.,TOPY-u.y*SPAN,z);w.z-=sunk(w.xy);gl_Position=M*vec4(w,1.);}`,
`in vec3 w;out vec4 o;uniform sampler2D F;uniform float time,cloud,zoom;uniform vec3 eye;void main(){vec2 p=w.xy*.075+vec2(time*.0010,0.);float c=texture(F,p).b*.82+texture(F,p*3.7+.2).b*.22,a=smoothstep(.50,.95,c)*cloud,d=length(eye-w)/zoom;a*=smoothstep(1.,4.,d)*(1.-smoothstep(15.,24.,d));vec2 e=abs(w.xy)/vec2(12.,11.);a*=1.-smoothstep(.8,1.,max(e.x,e.y));o=vec4(vec3(.98,.985,1.)*(.80+.24*c),1.)*a*.88;}`);
const ribbon = build(`layout(location=0) in vec4 a;layout(location=1) in vec3 b;uniform mat4 M;uniform float wide,lift;out vec3 q;out vec2 v;${LAND}
void main(){vec2 p=a.xy+a.zw*b.y*wide*b.z;v=uvw(p);vec2 sh=vec2(0.,gap/SPAN);q=vec3(b.x,b.y,b.z);gl_Position=M*vec4(p,high(v,sh,zones(v,sh))*ex+lift-sunk(p),1.);}`,
`in vec3 q;in vec2 v;out vec4 o;uniform vec4 tint;uniform float from,to,time,flow,now,tail;uniform sampler2D SL;void main(){if(q.x<from||q.x>to)discard;float a=tint.a*smoothstep(1.,.55,abs(q.y));vec3 c=tint.rgb;if(flow!=0.){a*=1.-smoothstep(-.01,.03,textureLod(SL,v,0.).a*1.3-now);float s=.5+.5*sin(q.x*5.+time*2.6*flow);c=mix(c,vec3(.97,.80,.52),pow(s,5.)*.75);a*=.72+.28*s;}if(tail>0.){float k=exp(-(to-q.x)*tail);c=mix(c,vec3(1.,.97,.88),k);a=min(1.,a*(.55+1.1*k));}o=vec4(c*a,a);}`);
const strip = lines => {                                    // lines of [x, y, distance, width] to ribbons
  const d = [], ix = []; let n = 0;
  for (const l of lines) l.forEach((p, i) => {
    const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    for (const s of [-1, 1]) d.push(p[0], p[1], nx, ny, p[2], s, p[3]);
    if (i) ix.push(n - 2, n - 1, n, n - 1, n + 1, n); n += 2;
  });
  return shape(new Float32Array(d), [4, 3], new Uint32Array(ix));
};

// ---------- matrices ----------
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), unit = a => a.map(v => v / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const camera = (eye, at, fov, asp) => {
  const f = unit(sub(at, eye)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f), t = Math.tan(fov / 2), n = .1, F = 90, e = 1 / t, z = (F + n) / (n - F), w = 2 * F * n / (n - F);
  const V = [r[0], u[0], -f[0], r[1], u[1], -f[1], r[2], u[2], -f[2]], tx = -dot(r, eye), ty = -dot(u, eye), tz = dot(f, eye), k = e / asp;
  return { f, r, u, t, eye, M: new Float32Array([V[0] * k, V[1] * e, V[2] * z, -V[2], V[3] * k, V[4] * e, V[5] * z, -V[5], V[6] * k, V[7] * e, V[8] * z, -V[8], tx * k, ty * e, tz * z + w, -tz]) };
};
const project = (M, p) => { const q = [0, 1, 3].map(i => M[i] * p[0] + M[i + 4] * p[1] + M[i + 8] * p[2] + M[i + 12]); return q[2] > 0 ? [(q[0] / q[2] + 1) / 2, (1 - q[1] / q[2]) / 2] : null; };

// the camera, and the horizon just inside the nearest edge of the map in view; shift moves the picture on the screen without turning the camera
const view = (at, off, zoom, W, H, asp, shift = [0, 0]) => {
  const cam = camera(at.map((v, i) => v + off[i] * zoom), at, .70, asp), [x0, y0, z0] = cam.eye, aim = Math.atan2(cam.f[1], cam.f[0]), half = Math.atan(cam.t * asp * (1 + Math.abs(shift[0]))) + .12; let edge = 99;
  for (let c = 0; c < 16; c += 4) { cam.M[c] += shift[0] * cam.M[c + 3]; cam.M[c + 1] += shift[1] * cam.M[c + 3]; }
  for (let i = -4; i <= 4; i++) { const x = Math.cos(aim + half * i / 4) || 1e-9, y = Math.sin(aim + half * i / 4) || 1e-9; edge = Math.min(edge, ((x > 0 ? 12 : -12) - x0) / x, (far.top - (y > 0 ? 0 : far.span) - y0) / y); }
  const D = Math.max(edge, 4), d0 = .74 * D, dh = .97 * D, k = z0 / (dh * dh - d0 * d0) * key(-cam.f[2], [.70, 1, .85, 0]), slope = (z0 + k * (dh - d0) ** 2) / dh, dip = -slope / Math.hypot(1, slope);
  return { ...cam, zoom, shift, B: [x0, y0, d0, k], px: 2 * Math.hypot(...off) * zoom * Math.tan(.35) / cv.clientHeight, sunk: (x, y) => k * Math.max(Math.hypot(x - x0, y - y0) - d0, 0) ** 2, sky: { res: [W, H], fwd: cam.f, rgt: cam.r, upp: cam.u, tanf: cam.t, dip, shift } };
};

// ---------- words on the map: [from, to, longitude, latitude, height, English, Bangla] ----------
const merc = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI, M23 = merc(23);
const two = (el, [en, bangla]) => { for (const [lang, textContent] of [['en', en], ['bn', bangla]]) el.append(Object.assign(document.createElement('i'), { lang, textContent })); return el; };
const labels = [], label = list => list.map(([a, b, lo, la, z, en, bangla, cls = '']) => { const el = two(document.createElement('span'), [en, bangla]), w = { a, b, p: [lo - 90, merc(la) - M23, z], el, mid: cls.includes('mid') }; el.className = cls; names.append(el); labels.push(w); return w; });
const clear = (x, y) => { const i = Math.floor(goal), [top, right] = boxes[i]; return y > top - 38 && x < right + 14 ? 1 - says[i].style.opacity : 1; };        // never a name on top of the words
const write = (list, T, cam, himal = 1) => { for (const w of list) {
  const a = clamp(Math.min(T - w.a, w.b - T) / .08), q = a > 0 && project(cam.M, [w.p[0], w.p[1], w.p[2] * himal - cam.sunk(w.p[0], w.p[1])]), x = q ? q[0] * cv.clientWidth : 0, wide = q ? w.wide ||= w.el.offsetWidth : 0, left = w.mid ? x - wide / 2 : x, room = Math.min(left, cv.clientWidth - left - wide), y = q ? q[1] * cv.clientHeight - 10 : 0;
  if (q || w.el.style.opacity !== '0') show(w.el, x, y, q ? a * clamp(room / 12) * clear(left, y) : 0);
} };
const WORDS = label([[8.02, 8.5, 83, 23.4, .1, 'India', 'ভারত'], [8.1, 8.6, 88.6, 30.2, .1, 'Asia', 'এশিয়া'], [8.12, 9.1, 90.6, 23.6, .1, 'A warm, shallow sea', 'উষ্ণ, অগভীর সাগর'], [8.6, 9.6, 87.6, 28.0, .95, 'Himalaya', 'হিমালয়'], [9.15, 10, 83.6, 25.6, .1, 'Ganges', 'গঙ্গা'], [9.15, 10, 93.2, 26.7, .1, 'Brahmaputra', 'ব্রহ্মপুত্র'],
  [10.2, 10.95, 91.5, 25.5, .3, 'Shillong Plateau', 'শিলং মালভূমি'], [10.3, 10.95, 92.5, 22.7, .2, 'Chittagong hills', 'চট্টগ্রামের পাহাড়'], [10.35, 10.95, 91.2, 24.6, .05, 'Sylhet', 'সিলেট'], [11.2, 11.62, 89.4, 20.9, 0, 'Swatch of No Ground', 'সোয়াচ অব নো গ্রাউন্ড'], [11.28, 11.62, 91.0, 21.5, 0, 'Dry land', 'শুকনো ডাঙা'], [11.9, 12.55, 89.9, 20.6, 0, 'Bay of Bengal', 'বঙ্গোপসাগর']]);
const FAIR = [.76, .82, .87], LANDS = [[['Africa', 'আফ্রিকা'], [14, -14]], [['Asia', 'এশিয়া'], [88, 40]], [['Antarctica', 'অ্যান্টার্কটিকা'], [62, -76]], [['India', 'ভারত'], null]].map(([text, at]) => { const el = two(document.createElement('span'), text); el.className = 'mid'; names.append(el); return [el, at]; }), ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const ring = document.createElement('span'); ring.className = 'ring'; ring.append(two(document.createElement('b'), ['The rock under Dinajpur', 'দিনাজপুরের নিচের শিলা'])); names.append(ring);

// ---------- loading ----------
const AGES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200, 220, 250, 280, 300, 340, 400, 450, 500, 540], globes = new Map(); let far = null, world = null, rivers = null, border = null, track = null, tip = null, HEART = [0, 0, 1], DECCAN = HEART, INDIA = null;
const globe = a => {
  let g = globes.get(a);
  if (g) globes.delete(a); else { g = { t: null }; unpack(`img/globe/t${String(a).padStart(3, '0')}.webp`).then(im => { if (globes.get(a) === g) g.t = upload(9, im); else im.close(); }, () => globes.delete(a)); }
  globes.set(a, g); if (globes.size > 6) { const [old, o] = globes.entries().next().value; globes.delete(old); if (o.t) gl.deleteTexture(o.t); }
  return g.t;
};
(async () => {
  const D = await (await fetch('journey/lines.json')).json(); track = D.track; tip = D.tip; far = D; { const F = axes(0), own = p => F.map(f => dot(f, vec(p))); HEART = own([81, 23]); DECCAN = own([75, 19]); INDIA = own([76, 17]); }
  rivers = strip(D.rivers.map(([rank, l]) => l.map(([x, y, d]) => [x, y, d, (rank < 4 ? 1.25 : rank < 6 ? .9 : .7) * (.6 + .4 * clamp(1 - d / 16))])));
  border = strip(D.border.map(l => { let d = 0; const r = l.concat([l[0]]).map((p, i, a) => { if (i) d += Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]); return [p[0], p[1], d, 1]; }); r.forEach((p, i) => { const a = r[Math.max(0, i - 12)], b = r[Math.min(r.length - 1, i + 12)]; p[3] = clamp(1.6 * Math.hypot(b[0] - a[0], b[1] - a[1]) / (b[2] - a[2]) - .15, .28, 1) * (d < 9 ? .6 : 1); });   // thin where the coast is all creeks
    r.forEach(p => { p[2] = d > 9 ? p[2] / d : .7 + .3 * p[2] / d; }); return r; }));   // the islands follow when the mainland is nearly drawn
  await Promise.all([picture(4, 'journey/height.webp', false), picture(5, 'journey/land.webp', false), picture(6, 'journey/depth.webp', false), picture(7, 'journey/zones.webp', false), picture(3, `journey/ground-${small || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096 ? 2048 : 4096}.webp`)]);
  const t = texture(10); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1200, 1102, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, 1200, 1102); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); use(slopes, { HT: 4, LA: 5, res: [1200, 1102] }); draw(SCREEN); gl.deleteFramebuffer(fb); gl.activeTexture(gl.TEXTURE10); gl.generateMipmap(gl.TEXTURE_2D);
  world = true;
  folk = await people({ gl, build, use, draw, shape, texture, unpack, picture, key, clamp, lerp, label, write, clear, view, project, show, strip, merc, M23, LAND, HAZE, BEND, SCREEN, air, ribbon, planet, dots, sheet, mesh, cloth, border, far, cv, small, NW, NF, yearAt, digits, bn, again: () => { drawn = ''; } });
  root.dataset.maps = 'all';
  for (const a of [...AGES].reverse()) if (a >= 40) await fetch(`img/globe/t${String(a).padStart(3, '0')}.webp`).then(f => f.blob()).catch(() => {});   // so that scrolling fast does not outrun them
})().catch(e => { console.error(e); failed = true; wait.textContent = ''; two(wait, ['en', 'bn'].map(l => TEXT[l][location.protocol === 'file:' ? 'file' : 'fail'])); });

// ---------- the scroll ----------
let folk = null, failed = false, was = 0, playing = false, frozen = false, at = 0, now0 = 20, tops = [], heights = [], boxes = [], T = 0, goal = 0, sharp = Math.min(devicePixelRatio || 1, 1.75), drawn = '', took = [], skip = 20, before = 0, last = 0;
const measure = () => { tops = steps.map(s => s.offsetTop); heights = steps.map(s => s.offsetHeight); boxes = says.map(s => { const l = [...s.children].filter(k => k.offsetWidth); return [l[0].offsetTop, Math.max(...l.map(k => { const r = document.createRange(); r.selectNodeContents(k); return r.getBoundingClientRect().right; }))]; }); says.forEach((s, i) => s.style.setProperty('--top', boxes[i][0] + 'px')); };   // where the words of each scene stand
const where = () => { const y = scrollY; let i = tops.findLastIndex(t => t <= y + 1); i = Math.max(0, i); return i + clamp((y - tops[i]) / heights[i], 0, .9999); };
const ending = () => tops.at(-1) + heights.at(-1) - innerHeight;                    // here the film is over and the book begins
addEventListener('resize', measure); addEventListener('load', measure); document.fonts.ready.then(measure); measure(); T = goal = where();
const place = (t, way = track) => { const i = Math.min(way.length - 2, Math.floor(t / 5)), a = way[i], b = way[i + 1], f = (t - a[0]) / (b[0] - a[0]); let d = b[1] - a[1]; d -= 360 * Math.round(d / 360); return [a[1] + d * f, a[2] + (b[2] - a[2]) * f]; };
const captions = () => { keys.forEach(b => { b.textContent = TEXT[root.lang][playing ? 'pause' : 'play']; }); for (const e of $$('.calm')) e.hidden = !calm; };
const press = on => {                                        // Play runs the scroll like a film; any scrolling by hand takes over again
  playing = on; if (on) { if (calm) try { localStorage.setItem('move', 1); } catch {} calm = false; if (scrollY > ending() - innerHeight * .4) scrollTo({ top: 0, behavior: 'instant' }); at = scrollY; } frozen = !on; captions();
};
keys.forEach(b => { b.hidden = false; b.addEventListener('click', () => press(!playing)); }); captions();
tongue.addEventListener('click', () => { captions(); measure(); for (const w of labels) w.wide = 0; drawn = ''; });
for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, v => { if (!v.target.closest?.('.bar, .play')) { if (playing) press(false); frozen = false; } }, { passive: true });
const vec = ([lo, la]) => { const d = Math.PI / 180; return [Math.cos(la * d) * Math.sin(lo * d), Math.sin(la * d), Math.cos(la * d) * Math.cos(lo * d)]; };
const axes = t => { const a = vec(place(t)), n = unit(cross(a, vec(place(t, tip)))); return [a, cross(n, a), n]; };                 // India's own three directions at age t, from two points on it
const carry = (v, F) => [0, 1, 2].map(r => F[0][r] * v[0] + F[1][r] * v[1] + F[2][r] * v[2]);                                         // a place on India, wherever India is then
const from = (F, G) => new Float32Array([0, 1, 2].flatMap(c => [0, 1, 2].map(r => F[0][r] * G[0][c] + F[1][r] * G[1][c] + F[2][r] * G[2][c])));
const show = (el, x, y, a) => { el.style.opacity = a; if (a > 0) el.style.transform = `translate(${x}px,${y}px)`; };

const paint = ms => {
  requestAnimationFrame(paint);
  const dt = Math.min(.1, (ms - last) / 1000 || 0); if (!frozen && !calm) now0 += dt;
  if (playing) { if (Math.abs(scrollY - at) > 60) press(false); else { at += innerHeight * .24 * dt; scrollTo({ top: Math.min(at, ending()), behavior: 'instant' }); if (at >= ending()) press(false); } }
  goal = where(); T = calm ? Math.floor(goal) + +(steps[Math.floor(goal)].dataset.still || .62) : Math.abs(goal - T) > 1.5 ? goal : T + (goal - T) * Math.min(1, (ms - last) / 130);
  if (!calm && last && ms - last < 200 && --skip < 0) { took.push(ms - last); if (took.length === 45) { const each = took.sort((a, b) => a - b).slice(0, 40).reduce((s, v) => s + v) / 40; took = []; skip = 20;   // without the worst five: a hiccup while loading is not slowness
    if (before > 0 && each > before * .93) { sharp /= .8; before = -1; } else if (before >= 0 && each > 20 && sharp > .65) { before = each; sharp *= .8; } else if (before > 0) before = 0; } }
  last = ms;
  const time = now0, W = Math.round(cv.clientWidth * sharp), H = Math.round(cv.clientHeight * sharp), asp = W / H, tall = asp < .8;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  whens.forEach((w, i) => { if (Math.abs(T - i - 1.5) < 1) { const s = clock(clamp(T, i + 1, i + 1.999)); if (w.textContent !== s) w.textContent = s; } });
  says.forEach((el, i) => { if (Math.abs(goal - i) < 2) el.style.opacity = goal < i ? key(goal, [i - .20, 0, i - .03, 1]) : i < says.length - 1 ? key(goal, [i + (i ? .56 : .33), 1, i + (i ? .74 : .6), 0]) : 1; });
  wait.hidden = !failed && !!(T < 7 || (T < 12.62 ? world : folk)); if (scrollY > ending() + innerHeight) return;                 // the book covers the scene
  const now = [T, W, H, world, !!folk, [...globes.values()].filter(g => g.t).length].join(); if ((calm || frozen) && now === drawn) return; drawn = now;   // a picture that holds still is painted once
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  const ms2 = { W, H, asp, tall, time, dpr: sharp }, crowd = T >= 12.62 && folk; if (folk && was >= 12.62 && !crowd) folk(12.62, ms2); was = T;   // leaving the people: their names and photographs go too
  if (crowd) { for (const e of [ring, ...LANDS.map(l => l[0]), ...WORDS.map(w => w.el)]) if (e.style.opacity !== '0') show(e, 0, 0, 0); folk(T, ms2); return; }
  const landing = T >= 8.0 && world; let hid = 0;
  if (!landing) {
    const age = Math.exp(key(T, LOG, false)) / 1e6, k = Math.max(1, AGES.findIndex(a => a >= Math.min(age, 540))), a0 = AGES[k - 1], a1 = AGES[k], [lo, la] = track ? place(clamp(age, 0, 540)) : [0, 0], pal = key(T, [4.84, 0, 5.04, 1]);
    let A = null, B = null; if (T > 3.6) { A = globe(a0); B = globe(a1); if (A || B) { A = A || B; B = B || A; } }
    if (A) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, B); }
    const grow = key(T, [0, .09, 1.0, .25, 1.75, 1]), size = (tall ? .43 * asp : .40) * key(T, [0, .85, 1.7, .92, 2.0, .80, 2.9, .80, 3.4, 1.05, 5, 1, 6.9, 1.0, 7.65, 1.35, 8, 3.4]), R = size * H * grow, cx = W * (tall ? .5 : key(T, [0, .64, 1.4, .68, 7.6, .66, 8, .5])), cy = H * (tall ? key(T, [0, .62, 7.7, .66, 8, .5]) : .53);
    const hit = 2.42, th = clamp((T - 2) / (hit - 2)), far0 = 1 - th, afterHit = T - hit, orbit = time * .10 + 2.4;
    const moon = T < 2 ? [9, 9, 0, -1] : T < hit ? [1.02 + far0 * 2.9, .52 + far0 * 1.5, .53, 1] : [lerp(1.4, 2.15, clamp(afterHit * 2)) * Math.cos(orbit) * key(T, [hit, 1, 4.2, 1.25]), .55 * Math.sin(orbit) + .28, .27 * key(T, [hit + .12, 0, 2.9, 1]) * key(T, [4.4, 1, 5, 0]), Math.sin(orbit) > 0 ? -1 : 1];
    const drift = track ? key(T, [6.9, 0, 6.97, 1]) : 0, now = drift ? axes(age) : ID, inA = drift ? axes(a0) : ID, inB = drift ? axes(a1) : ID, toA = from(inA, now), toB = from(inB, now);
    const spin = key(T, [0, 0, 8, 0]) + time * .045 * key(T, [4.6, 1, 5.1, 0]), hold = key(T, [6.8, 0, 7.02, 1, 7.6, 1, 7.92, 0]), side = key(T, [7.6, 1, 8, 0]), pl = [lerp(lo - 8 * side, key(T, [7, 54, 7.6, 64]), hold) * Math.PI / 180, lerp(clamp(la * lerp(1, .8, side) + 6 * side, -62, 40), key(T, [7, -27, 7.6, -17]), hold) * Math.PI / 180];
    use(planet, { res: [W, H], ctr: [cx, cy], R, NH: NW / 2, NF, F: 8, grow, mist: FAIR, dusty: T < hit ? key(T, [0, 1, 1.1, .9, 1.8, 0]) : key(T, [hit, 0, hit + .12, 1, 2.75, .7, 3.15, 0]), inner: T < hit ? Math.max(.26, grow * 1.1) : 1.2, warm: T < hit ? 0 : key(T, [hit, 1, 3, .35]), time, lon: lerp(spin, pl[0], pal), lat: lerp(.25, pl[1], pal), N: 0, A: 1, B: 2, m: clamp((age - a0) / (a1 - a0)), paleo: A ? pal : 0,
      melt: key(T, [0, 1.15, 1.9, 1, 2.4, 1, 2.46, 1.55, 2.9, 1.1, 3.6, .75, 4.05, .0]), crust: key(T, [1.6, .0, 2.3, .22, 2.44, 0, 2.9, .12, 3.7, .95, 4, 1]), seas: key(T, [3.75, 0, 4.25, 1]), air: key(T, [4.35, 0, 4.9, 1]), atm: key(T, [2.9, 0, 3.6, .8, 5, 1]),
      cover: key(T, [2.9, 0, 3.4, .28, 3.65, .45, 3.95, 1.02, 4.12, .95, 4.42, .5, 5, .34, 7.4, .30, 8, .85]), white: key(T, [7.80, 0, 7.98, 1]), flash: key(T, [hit - .05, 0, hit + .01, 1.6, hit + .3, 0]), hot: [.85, .43], heat: T < hit ? .95 : key(T, [hit, 1.1, 3.3, .0]), moon,
      drift, toA, toB, inNow: carry(HEART, now), inA: carry(HEART, inA), inB: carry(HEART, inB), deccan: carry(DECCAN, now), lava: key(T, [7.36, 0, 7.5, 1, 7.68, 1, 7.86, 0]) });
    draw(SCREEN);
    const dg = key(T, [.0, .04, 1.75, 1], false), rg = T > hit; const on = rg ? key(T, [hit, 1.2, 3.1, 0]) : key(T, [1.5, 1, 1.85, 0]);
    if (on > 0) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); use(dust, { t: time, g: rg ? key(T, [hit, .0, 3.1, .9], false) : dg, asp, R: size * 2, dpr: sharp, ring: rg ? 1 : 0, ball: grow, c: [cx / W * 2 - 1, cy / H * 2 - 1], on }); draw(grains, gl.POINTS); gl.disable(gl.BLEND); }
    hid = key(T, [5.04, 0, 5.16, 1, 7.66, 1, 7.82, 0]);
    const c = Math.cos(pl[1]), s = Math.sin(pl[1]), p0 = Math.cos(pl[0]), p1 = Math.sin(pl[0]), spot = ([vx, y, vz]) => { const x = vx * p0 - vz * p1, z = vz * p0 + vx * p1; return [cx + x * R, cy + (y * c - z * s) * R, y * s + z * c]; };
    if (track && hid > 0) {
      const p = spot(vec([lo, la])); show(ring, p[0] / sharp, (H - p[1]) / sharp - 11, p[2] > .1 ? hid * clear(p[0] / sharp, (H - p[1]) / sharp) : 0);
      const first = Math.ceil(age / 3 + .7) * 3; for (let i = 0; i < 26; i++) { const t = first + i * 3, q = t < 540 ? spot(vec(place(t))) : [0, 0, -1]; path.set([q[0] / W * 2 - 1, q[1] / H * 2 - 1, q[2] > .08 ? hid * (1 - (t - age) / 80) : 0], i * 3); }
      gl.bindBuffer(gl.ARRAY_BUFFER, trail.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, path); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); use(dots, { size: 4.5 * sharp, tone: [.97, .81, .17] }); draw(trail, gl.POINTS); gl.disable(gl.BLEND);
    }
    const far = clamp(Math.min(T - 7.02, 7.64 - T) / .08); for (const [el, at] of LANDS) { const p = spot(at ? vec(at) : INDIA ? carry(INDIA, now) : [0, 0, -9]); show(el, p[0] / sharp, (H - p[1]) / sharp - 10, p[2] > .15 ? far * clear(p[0] / sharp - 40, (H - p[1]) / sharp) : 0); }
    if (T > 6) globe(AGES[Math.max(0, k - 2)]);
  } else {
    const at = [key(T, [8, .3, 8.7, .0, 9.5, .3, 10, 1.0, 10.6, 1.7, 11.1, .2, 11.8, .2, 12.3, tall ? .35 : -1.5]), key(T, [8, 2.2, 8.7, 3.8, 9.5, 1.4, 10, .8, 10.6, 1.2, 11.1, -1.7, 11.7, -1.0, 12.3, tall ? -1.1 : .45, 12.9, tall ? -1.1 : .45, 13.2, tall ? -1.7 : .45]), key(T, [8, 0, 8.7, .35, 9.5, .1, 10.6, .15, 11.1, 0])];
    const off = [key(T, [8, 0, 8.7, 1.6, 9.5, -4.6, 10, -3.6, 10.6, -3.0, 11.1, .4, 12.2, 0]), key(T, [8, -.6, 8.7, -10.5, 9.5, -8.6, 10, -6.4, 10.6, -4.0, 11.1, -6.6, 11.7, -5.0, 12.2, -.25]), key(T, [8, 18 * Math.min(1, 1.65 / asp), 8.7, 4.6, 9.5, 6.6, 10, 4.4, 10.6, 2.5, 11.1, 7.0, 11.7, 8.6, 12.2, 11.6])];
    const cam = view(at, off, tall ? Math.min(1.5, 1.05 / asp) : Math.max(1, 1.3 / asp), W, H, asp), { zoom, px } = cam, white = key(T, [8, 1, 8.16, 0]);
    const now = key(T, [8, .035, 8.95, .10, 9.35, .42, 9.95, .80, 10.7, .955, 11.0, .972, 11.75, .972, 12.25, 1.0, 12.32, 1.1], false), today = key(T, [12.15, 0, 12.55, 1]), low = key(T, [10.98, 0, 11.3, 130, 11.5, 130, 11.85, 0]);
    const L = { SL: 10, DE: 6, ZO: 7, GR: 3, F: 8, TOPY: far.top, SPAN: far.span, B: cam.B, ex: key(T, [9.7, .092, 10.3, .125, 11.2, .092]) / 1000, himal: key(T, [8, .10, 8.35, .14, 9.05, .92, 9.5, 1]), shil: key(T, [9.95, .10, 10.6, 1]), burma: key(T, [8.6, .15, 9.8, .45, 10.6, 1]), gap: key(T, [8, 6.5, 8.42, 0]), M: cam.M, eye: cam.eye, zoom, time };
    use(air, { ...cam.sky, white, mist: FAIR, night: 0, gold: 0 }); draw(SCREEN);
    gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
    const cloud = key(T, [8, .9, 8.3, .30, 9, .75, 9.6, .45, 10.3, .25, 11, .15, 12, .1, 12.3, 0]);
    use(land, { ...L, now, low, today, cloud, white, mud: key(T, [8.8, 0, 9.15, 1]), fog: key(T, [8.2, 0, 8.7, 1, 11.7, .8, 12.15, 0]) }); draw(mesh);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const flow = key(T, [8.95, 0, 9.2, .9, 10.2, .85, 10.9, .55, 12.1, .5, 12.35, 0]);
    if (flow > 0) { use(ribbon, { ...L, wide: 2 * px, lift: .03, flow: 1, tail: 0, from: key(T, [8.95, 21, 9.35, 0], false), to: 99, now: now + (low > 1 ? .02 : 0), tint: [.63, .47, .29, flow] }); draw(rivers); }
    if (cloud > 0) { use(sheet, { ...L, z: .62, cloud: cloud * (1 - white) }); draw(cloth); }
    gl.disable(gl.DEPTH_TEST);
    const edge = key(T, [12.42, 0, 12.85, 1], false); if (edge > 0) { use(ribbon, { ...L, ex: 0, wide: 1.6 * px, lift: .01, flow: 0, tail: 0, from: -1, to: edge, now: 2, tint: [.98, .985, 1, 1] }); draw(border); }
    gl.depthMask(true); show(ring, 0, 0, 0); for (const [el] of LANDS) show(el, 0, 0, 0);
    write(WORDS, T, cam, L.himal);
  }
  if (!landing) for (const w of WORDS) if (w.el.style.opacity !== '0') show(w.el, 0, 0, 0);
};
requestAnimationFrame(paint);
};
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); still(); });                      // phones drop the graphics of a page that was in the background
cv.addEventListener('webglcontextrestored', () => { if (performance.now() > 1e4) location.reload(); });   // the browser keeps the place in the scroll
try { if (gl) start(); else still(); } catch (e) { console.error(e); still(); }
}
