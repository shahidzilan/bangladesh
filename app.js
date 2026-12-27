{
// The page reads fine without this file. It adds: the bar and core sample that follow you, larger pictures,
// the globe, the 1971 map, the flood slider, the district finder, the date search and today's Bangla date.
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const bn = window.LANG === 'bn', num = s => bn ? String(s).replace(/[0-9]/g, d => '০১২৩৪৫৬৭৮৯'[d]) : String(s);
const big = v => num(Math.round(v).toLocaleString(bn ? 'en-IN' : 'en-US'));
try { localStorage.setItem('lang', window.LANG); } catch {}                       // the film opens in the language of the book
const near = (el, fn) => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '600px' }); io.observe(el); };
const data = el => JSON.parse($('script[type="application/json"]', el).textContent);

// ---------- bar and core sample ----------
const bar = $('.bar'), here = $('.here'), core = $('.core'), hero = $('.hero'), chapters = $$('.ch'), layers = $$('.core li').reverse();
let current = null, waiting = false;
const follow = () => {
  waiting = false;
  const line = innerHeight * .4, now = chapters.filter(c => c.getBoundingClientRect().top <= line).pop() || null, past = scrollY > hero.offsetHeight - 70;
  bar.classList.toggle('on', past); core.classList.toggle('on', past);
  if (now === current) return;
  current = now; bar.dataset.ch = now ? now.dataset.ch : 'c00'; $('.watch').hash = now?.dataset.scene || window.LANG;      // the way back to this chapter's scene of the film
  here.textContent = now ? $('h2 span', now).textContent + ($('.when', now) ? ', ' + $('.when', now).textContent : '') : '';
  const at = layers.findIndex(l => l.dataset.ch === now?.dataset.ch);
  layers.forEach((l, i) => { l.classList.toggle('laid', i <= at); l.classList.toggle('now', i === at); });
};
addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(follow); } }, { passive: true });
addEventListener('resize', follow); follow();
$('.lang').addEventListener('click', e => { if (current) e.currentTarget.hash = current.id; });
const toc = $('#toc'); toc.addEventListener('click', e => { if (e.target.closest('a')) toc.hidePopover?.(); });

// ---------- larger pictures ----------
const dialog = $('#big');
document.addEventListener('click', e => {
  const z = e.target.closest('.zoom'); if (!z) return;
  $('img', dialog)?.remove(); const img = new Image(); img.alt = $('img', z).alt; img.src = z.dataset.big; $('p', dialog).before(img);
  $('p', dialog).replaceChildren(...z.parentElement.querySelector('figcaption').cloneNode(true).childNodes);
  dialog.showModal();
});
dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });

// ---------- two pictures, one slider ----------
$$('.compare').forEach(c => $('input', c).addEventListener('input', e => c.style.setProperty('--cut', e.target.value + '%')));

// ---------- a play button that walks a slider ----------
const player = (button, input, w, step, ms) => {
  let timer = 0; const stop = () => { clearInterval(timer); timer = 0; button.textContent = w.play; button.setAttribute('aria-pressed', 'false'); };
  button.addEventListener('click', () => {
    if (timer) return stop();
    if (+input.value >= +input.max) { input.value = 0; input.dispatchEvent(new Event('input')); }
    button.textContent = w.pause; button.setAttribute('aria-pressed', 'true');
    timer = setInterval(() => { input.value = +input.value + step; input.dispatchEvent(new Event('input')); if (+input.value >= +input.max) stop(); }, ms);
  });
  input.addEventListener('pointerdown', stop); return stop;
};

// ---------- the globe ----------
const VERT = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float m,lon,lat;const float PI=3.14159265;
void main(){vec2 p=v*1.08;float R=length(p);vec3 L=normalize(vec3(-.42,.46,.78));
float h=exp(-max(R-1.,0.)*30.)*(1.-smoothstep(1.01,1.08,R))*(.35+.65*max(dot(normalize(vec3(p,.35)),L),0.));vec4 glow=vec4(vec3(.42,.66,1.)*h,h);
if(R>1.){gl_FragColor=glow;return;}
vec3 n=vec3(p,sqrt(1.-R*R));float c=cos(lat),s=sin(lat);vec3 q=vec3(n.x,n.y*c+n.z*s,n.z*c-n.y*s);
vec2 uv=vec2((atan(q.x,q.z)+lon)/(2.*PI)+.5,.5-asin(clamp(q.y,-1.,1.))/PI);
vec3 col=mix(texture2D(A,uv).rgb,texture2D(B,uv).rgb,m);float d=max(dot(n,L),0.),rim=pow(1.-n.z,3.);
float sea=smoothstep(.02,.16,col.b-col.r);col*=.10+1.12*d;col+=sea*pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),38.)*vec3(.34,.36,.36);
col+=vec3(.30,.52,.92)*rim*(.12+.75*d);gl_FragColor=mix(vec4(col,1.),glow,smoothstep(.985,1.,R));}`;
const globe = $('#globe');
if (globe) near(globe, () => {
  const D = data(globe), cv = $('canvas', globe), input = $('input', globe), age = $('.age', globe), dot = $('.period i', globe), period = $('.period span', globe), say = $('.say', globe);
  const rad = Math.PI / 180, cache = new Map(); let gl, U, drag = null, turn = 0, tilt = 0, frame = 0, spun = input.valueAsNumber;
  try {
    gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
    const pr = gl.createProgram();
    for (const [k, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); }
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['A', 'B', 'm', 'lon', 'lat'].map(k => [k, gl.getUniformLocation(pr, k)])); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  } catch { gl = null; }
  $('.scale', globe).append(...D.periods.map(([, to, colour], i) => { const s = document.createElement('i'); s.style.width = (Math.min(to, input.max) - (i ? D.periods[i - 1][1] : 0)) / input.max * 100 + '%'; s.style.background = colour; return s; }).reverse());
  const mark = document.createElement('i'), flat = document.createElement('img'); mark.className = 'mark'; cv.parentElement.classList.add('stage'); cv.parentElement.append(mark);
  if (!gl) { cv.replaceWith(flat); flat.alt = cv.getAttribute('aria-label'); }
  const file = a => `img/globe/t${String(a).padStart(3, '0')}.webp`;
  const tex = a => {
    if (!cache.has(a)) {
      const c = { t: null }, im = new Image(); cache.set(a, c);
      im.onload = () => { try { c.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, c.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
        catch { gl = null; cv.replaceWith(flat); } draw(); };   // a page opened from disk may not read pictures into WebGL: show the flat map
      im.src = file(a);
    }
    return cache.get(a).t;
  };
  const place = t => { const i = Math.min(D.track.length - 2, Math.floor(t / 5)), a = D.track[i], b = D.track[i + 1], f = (t - a[0]) / (b[0] - a[0]); let dl = b[1] - a[1]; dl -= 360 * Math.round(dl / 360); return [a[1] + dl * f, a[2] + (b[2] - a[2]) * f]; };
  let shownA = null, shownB = null, shownM = 0;
  const draw = () => { if (!frame) frame = requestAnimationFrame(paint); };
  const paint = () => {
    frame = 0;
    const t = input.max - input.valueAsNumber, k = Math.max(1, D.ages.findIndex(a => a >= t)), a0 = D.ages[k - 1], a1 = D.ages[k], [lo, la] = place(t), lon0 = lo - 8 + turn, lat0 = Math.max(-70, Math.min(70, la * .75 + 8 + tilt));
    if (gl) {
      const A = tex(a0), B = tex(a1); if (A && B) { shownA = A; shownB = B; shownM = (t - a0) / (a1 - a0); }
      if (D.ages[k + 1]) tex(D.ages[k + 1]);
      if (shownA) {
        const px = Math.min(1400, Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1))); if (cv.width !== px) cv.width = cv.height = px;
        gl.viewport(0, 0, px, px); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shownA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shownB);
        gl.uniform1f(U.m, shownM); gl.uniform1f(U.lon, lon0 * rad); gl.uniform1f(U.lat, lat0 * rad); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
      }
      const q = [Math.cos(la * rad) * Math.sin((lo - lon0) * rad), Math.sin(la * rad), Math.cos(la * rad) * Math.cos((lo - lon0) * rad)], c = Math.cos(lat0 * rad), s = Math.sin(lat0 * rad);
      mark.style.left = 50 + q[0] / 1.08 * 50 + '%'; mark.style.top = 50 - (q[1] * c - q[2] * s) / 1.08 * 50 + '%'; mark.hidden = q[1] * s + q[2] * c < .05;
    } else {
      const f = file(t - a0 < a1 - t ? a0 : a1); if (!flat.src.endsWith(f)) flat.src = f;
      mark.style.left = ((lo + 540) % 360) / 3.6 + '%'; mark.style.top = (90 - la) / 1.8 + '%';
    }
    input.ariaValueText = age.textContent = t ? D.w.ago.replace('%', num(bn ? +(t / 10).toFixed(1) : t)) : D.w.today;
    const p = D.periods.find(p => t <= p[1]) || D.periods.at(-1); period.textContent = p[0]; dot.style.background = p[2];
    say.textContent = (D.say.find(s => t >= s[0]) || ['', ''])[1];
  };
  input.addEventListener('input', () => { if (Math.abs(input.valueAsNumber - spun) > 3) { turn *= .9; tilt *= .9; } spun = input.valueAsNumber; draw(); });
  cv.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, turn, tilt]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (drag) { const k = 150 / cv.clientWidth; turn = drag[2] - (e.clientX - drag[0]) * k; tilt = drag[3] + (e.clientY - drag[1]) * k; draw(); } });
  for (const x of ['pointerup', 'pointercancel']) cv.addEventListener(x, () => { drag = null; });
  addEventListener('resize', draw); player($('.play', globe), input, D.w, 2, 70); draw();
});

// ---------- 1971 ----------
const war = $('#war');
if (war) near(war, () => {
  const D = data(war), input = $('input', war), date = $('.date', war), dots = $('.dots', war), items = $$('.list li', war), list = $('.list', war);
  const circles = D.ev.map(([x, y]) => { const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); return c; });
  const go = () => {
    const i = input.valueAsNumber; date.textContent = D.ev[i][2];
    dots.replaceChildren(...circles.slice(0, i + 1)); circles.forEach((c, k) => { c.setAttribute('r', k === i ? 13 : 6); c.classList.toggle('now', k === i); });
    items.forEach((li, k) => li.classList.toggle('now', k === i)); list.scrollTop = items[i].offsetTop - list.offsetTop - 8;
  };
  input.addEventListener('input', go); list.addEventListener('click', e => { const k = items.indexOf(e.target.closest('li')); if (k >= 0) { input.value = k; go(); } });
  player($('.play', war), input, D.w, 1, 2600); go();
});

// ---------- your district ----------
const find = $('#districts');
if (find) {
  const D = data(find), sel = $('select', find), card = $('.card', find), paths = $$('.d', find);
  const row = (k, v) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = k; b.textContent = v; return v ? [a, b] : []; };
  const pick = id => {
    const d = D.list.find(x => x.id === id), h = document.createElement('h5'), dl = document.createElement('dl'); if (!d) return;
    sel.value = id; paths.forEach(p => p.classList.toggle('now', p.dataset.id === id)); const on = paths.find(p => p.dataset.id === id); on.parentNode.append(on);
    h.textContent = d.name + ' ' + d.other;
    dl.append(...row(D.w.people, big(d.pop)), ...row(D.w.area, big(d.area) + ' ' + D.w.km2), ...row(D.w.density, big(d.pop / d.area) + ' ' + D.w.perKm2), ...row(D.w.since, num(d.since)), ...row(D.w.origin, d.origin), ...row(D.w.fact, d.fact), ...row(D.w.known, d.known), ...row(D.w.go, d.see));
    card.replaceChildren(h, dl); try { localStorage.setItem('district', id); } catch {}
  };
  sel.addEventListener('change', () => pick(sel.value)); find.addEventListener('click', e => { const p = e.target.closest('.d'); if (p) pick(p.dataset.id); });
  let last = 'dhaka'; try { last = localStorage.getItem('district') || last; } catch {} pick(last); if (!card.firstChild) pick('dhaka');
}

// ---------- every date ----------
const q = $('#q');
if (q) {
  const rows = $$('.dates li').map(li => ({ li, text: li.textContent.toLowerCase() })), only = $('#qc'), count = $('.count');
  const digits = s => s.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
  rows.forEach(r => { r.text += ' ' + digits(r.text); });
  const filter = () => { const words = q.value.toLowerCase().trim().split(/\s+/); let n = 0; for (const r of rows) { const ok = (!only.value || r.li.dataset.c === only.value) && words.every(w => r.text.includes(w)); r.li.hidden = !ok; n += ok; } count.textContent = q.value || only.value ? count.dataset.found.replace('%', num(n)) : ''; };
  q.addEventListener('input', filter); only.addEventListener('change', filter);
}

// ---------- today's date in the Bangla calendar (as Bangladesh has counted it since 2019) ----------
const bangla = d => {
  const y = d.getFullYear(), leap = new Date(y, 1, 29).getMonth() === 1, start = new Date(d < new Date(y, 3, 14) ? y - 1 : y, 3, 14);
  let n = Math.round((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(start.getFullYear(), 3, 14)) / 864e5);
  const len = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, start.getFullYear() !== y && leap ? 30 : 29, 30]; let m = 0; while (n >= len[m]) n -= len[m++];
  return [n + 1, m, start.getFullYear() - 593];
};
console.assert(['2026-4-14:1,0,1433', '2026-12-16:1,8,1433', '2026-2-21:8,10,1432', '2026-3-26:12,11,1432', '2024-3-26:12,11,1430'].every(t => { const [a, b] = t.split(':'), [y, m, d] = a.split('-'); return String(bangla(new Date(y, m - 1, d))) === b; }), 'Bangla calendar is wrong');
const cal = $('#calendar');
if (cal) { const D = data(cal), [d, m, y] = bangla(new Date()); $('.today', cal).textContent = D.today.replace('%d', num(d)).replace('%m', D.months[m]).replace('%y', num(y)); $$('.month', cal)[m]?.classList.add('now'); }
}
