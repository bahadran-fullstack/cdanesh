/* ==========================================================================
 *  کافه دانش | Café Danesh — Pure WebGL 3D Interactive Studio Engine (v01)
 *  بدون کتابخانه خارجی سنگین · نورپردازی استودیویی · سایه نرم · بازتاب Fresnel
 *  فیزیک فنری · مکث هوشمند GPU خارج از دید · پشتیبانی reduced-motion و Fallback
 * ========================================================================== */
(() => {
  'use strict';

  const heroSec = document.getElementById('hero3d');
  const cv = document.getElementById('heroCanvas');
  const titleEl = document.getElementById('heroTitle');
  const descEl = document.getElementById('heroDesc');
  const tabs = [...document.querySelectorAll('.stage-tabs button')];
  const toggleBtn = document.getElementById('stageToggleBtn');
  if (!heroSec || !cv) return;

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;

  const SCENES = [
    {
      bg: '#f4f6fb',
      tintHex: [0.955, 0.965, 0.985],
      title: 'طراحی وبِ اختصاصی؛ درخشان و <span class="gold-accent">ماندگار.</span>',
      plainWords: ['طراحی', 'وبِ', 'اختصاصی؛', 'درخشان', 'و', 'ماندگار.'],
      goldIndex: 5,
      desc: 'از فروشگاه‌های اینترنتی حرفه‌ای تا وب‌سایت‌های شرکتی و سامانه‌های سفارشی؛ با تمرکز بر سرعت، سئو اصولی و تجربه کاربری روشن در موبایل و دسکتاپ.',
      scrTitle: 'فروشگاه اینترنتی',
      scrSub: 'سبد خرید · پرداخت آنلاین · سئو فنی',
      scrDomain: 'shop.cdanesh.ir',
      scrAccent: '#0b1f3e',
      scrGold: '#c69a4b',
      scrBg: '#f6f8fc'
    },
    {
      bg: '#f1f5f9',
      tintHex: [0.945, 0.961, 0.976],
      title: 'هویت دیجیتالِ برند با <span class="gold-accent">استاندارد</span> جهانی.',
      plainWords: ['هویت', 'دیجیتالِ', 'برند', 'با', 'استاندارد', 'جهانی.'],
      goldIndex: 4,
      desc: 'سایت‌های شرکتی مدرن برای معرفی حرفه‌ای خدمات، نمایش نمونه‌کارها و جذب مشتریان جدید — طراحی‌شده متناسب با شخصیت واقعی کسب‌وکار شما.',
      scrTitle: 'وب‌سایت شرکتی',
      scrSub: 'معرفی برند · UI/UX اختصاصی · چندزبانه',
      scrDomain: 'cdanesh.ir',
      scrAccent: '#13315c',
      scrGold: '#c69a4b',
      scrBg: '#f2f6fb'
    },
    {
      bg: '#f4f3f9',
      tintHex: [0.957, 0.953, 0.976],
      title: 'پنل و سامانه اختصاصی؛ آمادهٔ <span class="gold-accent">رشد.</span>',
      plainWords: ['پنل', 'و', 'سامانه', 'اختصاصی؛', 'آمادهٔ', 'رشد.'],
      goldIndex: 5,
      desc: 'برنامه‌نویسی اختصاصی با PHP، React، Node.js و Next.js برای داشبوردهای مدیریتی، فرایندهای سفارشی و زیرساخت‌هایی که با رشد شما توسعه می‌یابند.',
      scrTitle: 'پنل مدیریت اختصاصی',
      scrSub: 'React · Next.js · Node.js · PHP',
      scrDomain: 'panel.cdanesh.ir',
      scrAccent: '#182b57',
      scrGold: '#d1a758',
      scrBg: '#f5f4fa'
    }
  ];

  const STEP = TAU / SCENES.length;
  let cur = 0, theta = calm ? 0 : -2.2, goal = 0, vel = 0;
  let drag = null, touched = false, idle = 0, lastBubble = 0;
  let mx = 0, my = 0, cx = 0, cy = 0, lean = 0, leanV = 0;
  const open = [0.1, 0, 0], openV = [0, 0, 0], want = [1, 0, 0], hop = [0, 0, 0];

  function updateCopy(i) {
    if (i === cur) return;
    cur = i; idle = 0;
    const s = SCENES[i];
    heroSec.style.setProperty('--hero-tint', s.bg);
    if (titleEl) {
      titleEl.innerHTML = s.plainWords.map((w, k) => {
        const cls = k === s.goldIndex ? 'word gold-accent' : 'word';
        return `<span class="${cls}" style="animation-delay:${k * 65}ms">${w}</span>`;
      }).join(' ');
    }
    if (descEl) descEl.textContent = s.desc;
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
    want.fill(0); want[i] = 1;
  }

  function go(i) {
    const a = -i * STEP;
    goal = a + Math.round((theta - a) / TAU) * TAU;
    vel = 0;
    updateCopy(i);
    if (calm) theta = goal;
  }
  const poke = i => { want[i] = want[i] ? 0 : 1; hop[i] = 1; };

  tabs.forEach((b, i) => b.addEventListener('click', () => { touched = true; i === cur ? poke(i) : go(i); }));
  if (toggleBtn) toggleBtn.addEventListener('click', () => { touched = true; poke(cur); });
  addEventListener('keydown', e => {
    if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    const d = { ArrowLeft: 1, ArrowRight: SCENES.length - 1 }[e.key];
    if (d) { touched = true; go((cur + d) % SCENES.length); }
  });

  /* ---------- بررسی پشتیبانی WebGL ---------- */
  const gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) {
    heroSec.classList.add('no-webgl');
    return;
  }

  /* ---------- Shaders (روشنایی استودیویی روشن + طلایی برس‌خورده + سرمه‌ای) ---------- */
  const VS = `
  attribute vec3 p, n;
  attribute vec2 uv;
  uniform mat4 M, V;
  varying vec3 W, N;
  varying vec2 U;
  void main(){
    vec4 w = M * vec4(p, 1.0);
    W = w.xyz;
    N = mat3(M) * n;
    U = uv;
    gl_Position = V * w;
  }`;

  const FS = `
  precision highp float;
  varying vec3 W, N;
  varying vec2 U;
  uniform vec3 C, E, B;
  uniform vec4 S[3];
  uniform vec2 Z, G;
  uniform float R, K, T, I;
  uniform sampler2D X;
  const vec3 D = vec3(-0.48, 0.80, 0.36);

  vec3 back(){
    vec2 q = (gl_FragCoord.xy / Z - G) * vec2(Z.x / Z.y, 1.0);
    return mix(min(B * 1.06 + 0.03, 1.0), B * 0.90, smoothstep(0.0, 1.0, length(q)));
  }
  float occ(int i, vec4 s){
    if (abs(float(i) - I) < 0.5) return 0.0;
    vec2 d = D.xz, o = s.xy - W.xz;
    float t = max(dot(o, d) / dot(d, d), 0.0), e = 0.05 + t * 0.24;
    return smoothstep(s.z + e, s.z - e, length(W.xz + t * d - s.xy)) * smoothstep(s.w + e, s.w - e, W.y + t * D.y);
  }
  float ao(vec4 s){ return 0.42 * exp(-max(length(W.xz - s.xy) - s.z, 0.0) * 6.0); }
  float strip(float a, float c, float w){ float e = 0.035 + R * 0.52; return smoothstep(w + e, w - e, abs(a - c)); }
  vec3 env(vec3 r){
    float a = atan(r.x, r.z);
    float v = smoothstep(-0.55, -0.2 + R * 0.3, r.y) * smoothstep(1.0, 0.68 - R * 0.2, r.y);
    vec3 c = mix(B * 0.52, vec3(1.0), smoothstep(-0.45, 0.85, r.y) * 0.92);
    c *= 1.0 - 0.38 * strip(a, 0.2, 0.34) * (1.0 - R);
    c += v * (1.9 * strip(a, -0.82, 0.26) + 1.15 * strip(a, 1.25, 0.14));
    return c + 1.1 * smoothstep(0.84 - R * 0.3, 0.96, r.y);
  }
  void main(){
    float sh = max(max(occ(0, S[0]), occ(1, S[1])), occ(2, S[2]));
    if (T > 1.5 && T < 2.5){
      vec2 o = W.xz + D.xz / D.y * 0.24;
      float d = smoothstep(2.9, 2.32, length(o)) * 0.28;
      gl_FragColor = vec4(pow(back() * (1.0 - 0.34 * max(d, sh * 0.58)), vec3(0.4545)), 1.0);
      return;
    }
    vec3 n = normalize(N), v = normalize(E - W);
    float nv = max(dot(n, v), 0.0);
    vec3 r = reflect(-v, n);

    if (T > 3.5){
      vec3 tx = pow(texture2D(X, U).rgb, vec3(2.2));
      vec3 spec = env(r) * (0.04 + 0.16 * pow(1.0 - nv, 4.0));
      gl_FragColor = vec4(pow(tx * 0.97 + spec, vec3(0.4545)), 1.0);
      return;
    }
    if (T > 2.5){
      float f = pow(1.0 - nv, 2.3);
      vec3 goldRim = mix(vec3(1.0), vec3(0.95, 0.84, 0.58), 0.35);
      gl_FragColor = vec4(pow(env(r) * 0.55 + goldRim * 0.5, vec3(0.4545)), 0.18 + 0.68 * f + smoothstep(0.92, 0.99, dot(r, D)));
      return;
    }
    float k = max(dot(n, D), 0.0), amb = 0.52 + 0.48 * n.y;
    if (T > 0.5){ sh = max(sh, max(max(ao(S[0]), ao(S[1])), ao(S[2]))); }
    vec3 F0 = mix(vec3(0.045), C, K);
    vec3 F = F0 + (1.0 - F0) * pow(1.0 - nv, 5.0) * (1.0 - R * 0.65);
    vec3 col = C * (1.0 - K) * (mix(B * 0.48, vec3(0.70), amb) + k * (1.0 - sh) * 0.64) * (1.0 - sh * 0.18)
             + env(r) * F * (1.0 - R * 0.42) * (1.0 - sh * 0.34);
    col = mix(col, 1.0 - exp(-col * 1.25), smoothstep(0.65, 1.45, max(col.r, max(col.g, col.b))));
    gl_FragColor = vec4(pow(col, vec3(0.4545)), 1.0);
  }`;

  const P = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, s]) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) {
      console.error('WebGL Shader:', gl.getShaderInfoLog(o));
    }
    gl.attachShader(P, o);
  });
  gl.linkProgram(P); gl.useProgram(P);

  const U = {};
  ['M','V','C','E','B','S','Z','G','R','K','T','I','X'].forEach(k => U[k] = gl.getUniformLocation(P, k));
  const aP = gl.getAttribLocation(P, 'p'), aN = gl.getAttribLocation(P, 'n'), aU = gl.getAttribLocation(P, 'uv');
  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aN); gl.enableVertexAttribArray(aU);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- سازندهٔ هندسه ---------- */
  function makeMesh(verts, ix) {
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
    return { vb, ib, n: ix.length };
  }
  function lathe(pts, seg = 72) {
    const pr = [];
    pts.forEach((p, i) => {
      const a = pts[i - 1], b = pts[i + 1], q = p[2];
      if (!q || !a || !b) return pr.push([p[0], p[1]]);
      const cut = o => { const x = o[0] - p[0], y = o[1] - p[1], l = Math.hypot(x, y), k = Math.min(q, l * 0.5) / l; return [p[0] + x * k, p[1] + y * k]; };
      const s = cut(a), e = cut(b), n = 10;
      for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; pr.push([0, 1].map(m => u * u * s[m] + 2 * u * t * p[m] + t * t * e[m])); }
    });
    const v = [], ix = [], m = pr.length;
    pr.forEach(([r, y]) => { for (let j = 0; j < seg; j++) { const a = j / seg * TAU; v.push([Math.sin(a) * r, y, Math.cos(a) * r]); } });
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < seg; j++) {
      const k = (j + 1) % seg, a = i * seg + j, b = i * seg + k;
      ix.push(a, b, a + seg, b, b + seg, a + seg);
    }
    const N = v.map(() => [0, 0, 0]);
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [v[ix[i]], v[ix[i + 1]], v[ix[i + 2]]];
      const x = b.map((q, k) => q - a[k]), y = c.map((q, k) => q - a[k]);
      const f = [x[1]*y[2] - x[2]*y[1], x[2]*y[0] - x[0]*y[2], x[0]*y[1] - x[1]*y[0]];
      for (let k = 0; k < 3; k++) f.forEach((q, d) => N[ix[i + k]][d] += q);
    }
    const d = [];
    v.forEach((p, i) => { const l = Math.hypot(...N[i]) || 1; d.push(...p, ...N[i].map(q => q / l), 0.5, 0.5); });
    return makeMesh(d, ix);
  }
  function boxMesh(w, h, d) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const faces = [
      { n: [0,0,1],  c: [[-hw,-hh, hd],[ hw,-hh, hd],[ hw, hh, hd],[-hw, hh, hd]] },
      { n: [0,0,-1], c: [[ hw,-hh,-hd],[-hw,-hh,-hd],[-hw, hh,-hd],[ hw, hh,-hd]] },
      { n: [1,0,0],  c: [[ hw,-hh, hd],[ hw,-hh,-hd],[ hw, hh,-hd],[ hw, hh, hd]] },
      { n: [-1,0,0], c: [[-hw,-hh,-hd],[-hw,-hh, hd],[-hw, hh, hd],[-hw, hh,-hd]] },
      { n: [0,1,0],  c: [[-hw, hh, hd],[ hw, hh, hd],[ hw, hh,-hd],[-hw, hh,-hd]] },
      { n: [0,-1,0], c: [[-hw,-hh,-hd],[ hw,-hh,-hd],[ hw,-hh, hd],[-hw,-hh, hd]] }
    ];
    const data = [], ix = [];
    const uvs = [[0,0],[1,0],[1,1],[0,1]];
    faces.forEach((f, fi) => {
      f.c.forEach((pt, pi) => data.push(...pt, ...f.n, ...uvs[pi]));
      const b = fi * 4; ix.push(b, b+1, b+2, b, b+2, b+3);
    });
    return makeMesh(data, ix);
  }
  function planeMesh(w, h) {
    const hw = w / 2, hh = h / 2;
    return makeMesh([
      -hw,-hh,0, 0,0,1, 0,0,
       hw,-hh,0, 0,0,1, 1,0,
       hw, hh,0, 0,0,1, 1,1,
      -hw, hh,0, 0,0,1, 0,1
    ], [0,1,2, 0,2,3]);
  }
  const dome = [];
  for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; dome.push([Math.sin(a), -Math.cos(a)]); }

  const G = {
    floor: lathe([[40,0],[20,0],[8,0],[3,0],[0.001,0]], 48),
    disc: lathe([[0.001,-0.22],[2.52,-0.22,0.05],[2.52,0,0.07],[2.3,0],[2.28,-0.015],[2.26,0],[1.4,0],[0.001,0]], 112),
    goldRim: lathe([[2.36,-0.012],[2.42,-0.012,0.012],[2.42,0.016,0.012],[2.36,0.016,0.012],[2.36,-0.012]], 96),
    /* صحنه ۱: لپ‌تاپ فروشگاه اینترنتی */
    lapBase: boxMesh(1.48, 0.08, 0.98),
    lapKeys: boxMesh(1.22, 0.02, 0.54),
    lapPad:  boxMesh(0.42, 0.018, 0.24),
    lapLid:  boxMesh(1.48, 0.96, 0.055),
    lapScr:  planeMesh(1.34, 0.84),
    miniCard: boxMesh(0.56, 0.36, 0.04),
    /* صحنه ۲: مانیتور استودیویی شرکتی */
    monFoot:  lathe([[0.001,0],[0.48,0,0.03],[0.46,0.06,0.03],[0.001,0.06]], 48),
    monNeck:  boxMesh(0.14, 0.54, 0.12),
    monBody:  boxMesh(1.62, 1.06, 0.075),
    monScr:   planeMesh(1.48, 0.92),
    floatUI:  boxMesh(0.62, 0.44, 0.04),
    /* صحنه ۳: تبلت پنل مدیریت + کارت‌های ماژولار */
    pedestal: lathe([[0.001,0],[0.48,0,0.03],[0.44,0.10,0.03],[0.001,0.10]], 48),
    tabBody:  boxMesh(1.48, 1.06, 0.075),
    tabScr:   planeMesh(1.34, 0.92),
    modTile:  boxMesh(0.52, 0.30, 0.04),
    ball:     lathe(dome, 30)
  };

  /* ---------- تولید بافت اختصاصی صفحه‌نمایش‌های فارسی روی Canvas ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function makeTex(s, idx) {
    const c = document.createElement('canvas'); c.width = 768; c.height = 512;
    const x = c.getContext('2d');
    const bgG = x.createLinearGradient(0, 0, 768, 512);
    bgG.addColorStop(0, '#ffffff'); bgG.addColorStop(1, s.scrBg);
    x.fillStyle = bgG; x.fillRect(0, 0, 768, 512);

    // نوار بالای مرورگر
    x.fillStyle = '#0b1f3e'; x.globalAlpha = 0.05; x.fillRect(0, 0, 768, 54); x.globalAlpha = 1;
    ['#d9a84e','#0b1f3e','#94a3b8'].forEach((col, i) => {
      x.fillStyle = col; x.beginPath(); x.arc(38 + i * 22, 27, 7, 0, TAU); x.fill();
    });
    x.fillStyle = '#fff'; rr(x, 150, 12, 468, 30, 15); x.fill();
    x.strokeStyle = 'rgba(11,31,62,0.08)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#526078'; x.font = '600 17px Tahoma, sans-serif';
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(s.scrDomain, 384, 27);

    // بنر سرمه‌ای با خط طلایی ظریف
    const hg = x.createLinearGradient(42, 76, 726, 256);
    hg.addColorStop(0, s.scrAccent); hg.addColorStop(1, '#1b3e72');
    x.fillStyle = hg; rr(x, 42, 76, 684, 184, 24); x.fill();
    x.strokeStyle = s.scrGold; x.lineWidth = 2.5; rr(x, 48, 82, 672, 172, 20); x.stroke();

    // تزیین هندسی لطیف
    x.fillStyle = 'rgba(226,194,126,0.16)';
    x.beginPath(); x.arc(136, 168, 62, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.12)';
    x.beginPath(); x.arc(188, 128, 28, 0, TAU); x.fill();

    // تیتر فارسی داخل صفحه
    x.direction = 'rtl'; x.textAlign = 'right'; x.fillStyle = '#ffffff';
    x.font = '900 40px "Vazirmatn", Tahoma, sans-serif';
    x.fillText(s.scrTitle, 684, 140);
    x.fillStyle = '#e2c27e';
    x.font = '600 21px "Vazirmatn", Tahoma, sans-serif';
    x.fillText(s.scrSub, 684, 186);

    // دکمه طلایی کوچک
    x.fillStyle = s.scrGold; rr(x, 514, 208, 170, 34, 17); x.fill();
    x.fillStyle = '#0b1f3e'; x.textAlign = 'center';
    x.font = '800 16px "Vazirmatn", Tahoma, sans-serif';
    x.fillText('کافه دانش', 599, 226);

    // ۳ کارت مینیمال UI
    for (let i = 0; i < 3; i++) {
      const bx = 42 + i * 236;
      x.fillStyle = '#fff'; rr(x, bx, 286, 212, 184, 20); x.fill();
      x.strokeStyle = 'rgba(11,31,62,0.08)'; x.lineWidth = 1.5; x.stroke();
      x.fillStyle = i === 1 ? 'rgba(198,154,75,0.22)' : 'rgba(11,31,62,0.08)';
      rr(x, bx + 16, 304, 180, 88, 13); x.fill();
      if (idx === 2) {
        // نمودار ستونی ظریف برای پنل مدیریت
        [34, 58, 44, 72, 52].forEach((bh, bi) => {
          x.fillStyle = bi === 3 ? s.scrGold : s.scrAccent;
          rr(x, bx + 32 + bi * 32, 384 - bh, 18, bh, 5); x.fill();
        });
      }
      x.fillStyle = 'rgba(11,31,62,0.18)'; rr(x, bx + 54, 412, 142, 12, 6); x.fill();
      x.fillStyle = 'rgba(11,31,62,0.09)'; rr(x, bx + 98, 436, 98, 10, 5); x.fill();
    }

    const tx = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tx);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    // استفاده از CLAMP_TO_EDGE و LINEAR برای سازگاری کامل با WebGL 1 روی بافت‌های NPOT (768x512)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tx;
  }

  let screenTex = SCENES.map((s, i) => makeTex(s, i));
  if (document.fonts && document.fonts.load) {
    document.fonts.load('700 32px "Vazirmatn"', 'کافه دانش').then(() => {
      screenTex = SCENES.map((s, i) => makeTex(s, i));
    }).catch(() => {});
  }

  /* ---------- ماتریس‌ها ---------- */
  const mul = (a, b) => {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c*4+r] += a[k*4+r]*b[c*4+k];
    return o;
  };
  const tr = (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1];
  const sc = s => [s,0,0,0, 0,s,0,0, 0,0,s,0, 0,0,0,1];
  const rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; };
  const ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; };
  const rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; };
  const all = (...m) => m.reduce(mul);
  const lin = h => [1,3,5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2));

  function draw(g, M, col, rough = 0.22, metal = 0, type = 0, tex = null) {
    gl.bindBuffer(gl.ARRAY_BUFFER, g.vb);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
    gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 32, 0);
    gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 32, 12);
    gl.vertexAttribPointer(aU, 2, gl.FLOAT, false, 32, 24);
    gl.uniformMatrix4fv(U.M, false, M);
    gl.uniform3fv(U.C, col);
    gl.uniform1f(U.R, rough);
    gl.uniform1f(U.K, metal);
    gl.uniform1f(U.T, type);
    if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.X, 0); }
    gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
  }

  const COL = {
    navy: lin('#0f2547'),
    navySoft: lin('#1f3f6f'),
    gold: lin('#c99f50'),
    goldLight: lin('#e5c886'),
    pearl: lin('#f7f8fc'),
    silver: lin('#dfe5f0'),
    slate: lin('#2b456e'),
    glass: lin('#fffdf8')
  };
  const bg = lin(SCENES[0].bg);
  const orbs = [];
  let proj = [], W = 1, H = 1, dpr = 1, narrow = false;
  let visible = true, rafId = 0;

  const at = i => {
    const f = theta + i * STEP;
    return { f, x: Math.sin(f) * 1.56, z: Math.cos(f) * 1.56, s: 1 + 0.17 * Math.pow(Math.max(0, Math.cos(f)), 3) };
  };

  function drawModels(time, now) {
    for (let i = 0; i < 3; i++) {
      const a = at(i), o = Math.max(0, Math.min(1.22, open[i]));
      const bob = calm ? 0 : Math.sin(time * 1.55 + i * 1.4) * 0.03;
      const y = Math.sin(hop[i] * Math.PI) * 0.24;
      const front = i === cur ? 1 : 0;
      const base = all(tr(a.x, y, a.z), sc(a.s), rx(front * cy * 0.08), rz(-lean * 0.42 - front * cx * 0.08), ry(a.f + front * cx * 0.36));
      const D = (g, m, ...r) => draw(g, mul(base, m), ...r);
      gl.uniform1f(U.I, i);

      if (i === 0) {
        // لپ‌تاپ سرمه‌ای و طلایی (فروشگاه اینترنتی)
        D(G.lapBase, tr(0, 0.04, 0), COL.navy, 0.22, 0.65);
        D(G.lapKeys, tr(0, 0.088, -0.09), COL.navySoft, 0.38, 0.2);
        D(G.lapPad,  tr(0, 0.086, 0.30), COL.gold, 0.2, 0.78);
        const hinge = all(tr(0, 0.08, -0.46), rx(-1.48 + o * 1.32), tr(0, 0.48, 0));
        D(G.lapLid, hinge, COL.navy, 0.2, 0.68);
        D(G.lapScr, mul(hinge, tr(0, 0, 0.030)), COL.pearl, 0.1, 0, 4, screenTex[0]);
        if (o > 0.22) {
          const p = Math.min(1, o);
          D(G.miniCard, all(tr(0.76 * p, 0.72 + bob * 1.8, 0.26 * p), ry(-0.28 * p), rx(-0.08)), COL.goldLight, 0.18, 0.85);
          D(G.ball, mul(tr(-0.78 * p, 0.92 + bob * 2.0, 0.22), sc(0.13 * p)), COL.glass, 0.06, 0, 3);
        }
      } else if (i === 1) {
        // مانیتور استودیویی شرکتی روی پایه طلایی
        D(G.monFoot, tr(0, 0, 0), COL.gold, 0.18, 0.85);
        D(G.monNeck, tr(0, 0.32, -0.10), COL.silver, 0.24, 0.75);
        const mBody = all(tr(0, 0.92 + bob * 0.5, 0), rx(-0.06));
        D(G.monBody, mBody, COL.navy, 0.2, 0.65);
        D(G.monScr, mul(mBody, tr(0, 0, 0.041)), COL.pearl, 0.08, 0, 4, screenTex[1]);
        const f = Math.min(1.12, o);
        D(G.floatUI, all(tr(-0.74 * f, 0.98 + bob * 1.6, 0.34 * f + 0.08), ry(0.26 * f)), COL.gold, 0.18, 0.8);
      } else {
        // تبلت پنل مدیریت + ۳ ماژول شناور
        D(G.pedestal, tr(0, 0, 0), COL.silver, 0.24, 0.6);
        const tM = all(tr(0, 0.72 + bob * 0.55, 0), rx(-0.08));
        D(G.tabBody, tM, COL.navy, 0.18, 0.68);
        D(G.tabScr, mul(tM, tr(0, 0, 0.042)), COL.pearl, 0.08, 0, 4, screenTex[2]);
        const sw = Math.min(1.12, o);
        [COL.gold, COL.navySoft, COL.goldLight].forEach((c, k) => {
          const sx = (k === 1 ? -1 : 1) * (0.56 + 0.46 * sw);
          const sy = 0.46 + k * 0.30 + bob * (1 + k * 0.25);
          D(G.modTile, all(tr(sx, sy, 0.24 * sw), ry((k === 1 ? 1 : -1) * 0.28 * sw)), c, 0.18, k === 1 ? 0.55 : 0.85);
        });
        if (o > 0.62 && !calm && now - lastBubble > 320 && orbs.length < 14) {
          lastBubble = now;
          const q = mul(base, tr((Math.random() - 0.5) * 1.1, 1.24, 0.22));
          orbs.push({ x: q[12], y: q[13], z: q[14], r: 0.04 + Math.random() * 0.075, l: 0, p: Math.random() * 9 });
        }
      }
    }
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    if (W < 2 || H < 2) return;
    narrow = W <= 900;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  addEventListener('resize', resize);
  resize();
  new ResizeObserver(resize).observe(cv);

  let prev = performance.now();
  function frame(now) {
    if (!visible) { rafId = 0; return; }
    const dt = Math.min((now - prev) / 1000, 0.05), time = now / 1000; prev = now;
    const before = theta;
    if (!drag) {
      if (Math.abs(vel) > 0.02 && !calm) {
        theta += vel * dt; vel *= Math.exp(-dt * 3.1);
        if (Math.abs(vel) < 1.05) snap();
      } else {
        theta += (goal + (calm ? 0 : Math.sin(time * 0.6) * 0.055) - theta) * (1 - Math.exp(-dt * 4.2));
      }
      if (!touched && !calm && (idle += dt) > 7.5) go((cur + 1) % SCENES.length);
    }
    const w = (theta - before) / Math.max(dt, 0.001);
    leanV += ((Math.max(-6, Math.min(6, w)) * 0.075 - lean) * 70 - leanV * 7) * dt; lean += leanV * dt;
    cx += (mx - cx) * 0.07; cy += (my - cy) * 0.07;

    const tb = lin(SCENES[cur].bg);
    for (let i = 0; i < 3; i++) {
      bg[i] += (tb[i] - bg[i]) * (calm ? 1 : 1 - Math.exp(-dt * 4));
      const far = Math.abs(theta - goal) > 0.5 && i === cur ? 0 : want[i];
      if (calm) { open[i] = want[i]; hop[i] = 0; }
      else {
        openV[i] += ((far - open[i]) * 38 - openV[i] * 8.4) * dt;
        open[i] += openV[i] * dt;
        hop[i] = Math.max(0, hop[i] - dt * 2.2);
      }
    }

    const asp = W / Math.max(1, H), az = -cx * 0.14, el = 0.27 - cy * 0.08, R = 9.6, ty = 0.78;
    const eye = [Math.sin(az) * Math.cos(el) * R, ty + Math.sin(el) * R, Math.cos(az) * Math.cos(el) * R];
    const view = all(tr(0, 0, -R), rx(el), ry(-az), tr(0, -ty, 0));
    let f, sx, sy;
    if (narrow) {
      f = Math.min(1.06 * asp * R / 2.7, 2.35);
      sx = 0; sy = 0.02;
    } else {
      f = Math.min(0.56 * asp * R / 2.4, 2.9);
      sx = -0.45; sy = 0.05;
    }
    const n = 1, F = 80;
    proj = mul([f/asp,0,0,0, 0,f,0,0, -sx,-sy,(F+n)/(n-F),-1, 0,0,2*F*n/(n-F),0], view);

    gl.uniformMatrix4fv(U.V, false, proj);
    gl.uniform3fv(U.E, eye);
    gl.uniform3fv(U.B, bg);
    gl.uniform2f(U.Z, cv.width, cv.height);
    gl.uniform2f(U.G, sx * 0.5 + 0.5, sy * 0.5 + 0.55);
    gl.uniform4fv(U.S, [0.8, 0.85, 0.78].flatMap((r, i) => { const a = at(i); return [a.x, a.z, r * a.s, [1.3, 1.65, 1.4][i] * a.s]; }));

    gl.clearColor(...bg.map(q => Math.pow(q * 0.96, 0.4545)), 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.I, -1);
    draw(G.floor, tr(0, -0.22, 0), bg, 1, 0, 2);
    draw(G.disc, ry(theta), lin('#ffffff'), 0.28, 0.05, 1);
    draw(G.goldRim, ry(theta), COL.gold, 0.16, 0.88, 1);

    drawModels(time, now);

    gl.enable(gl.BLEND); gl.depthMask(false);
    for (let i = orbs.length; i--;) {
      const b = orbs[i]; b.l += dt; b.y += dt * (0.28 + b.r * 1.4); b.x += Math.sin(time * 2 + b.p) * dt * 0.13;
      const s = b.r * Math.min(1, b.l * 3) * (b.l > 2.6 ? Math.max(0, 1 - (b.l - 2.6) * 5) : 1);
      if (b.l > 2.8) orbs.splice(i, 1);
      else draw(G.ball, mul(tr(b.x, b.y, b.z), sc(s)), COL.glass, 0.06, 0, 3);
    }
    gl.disable(gl.BLEND); gl.depthMask(true);
    rafId = requestAnimationFrame(frame);
  }

  function snap() {
    const k = Math.round(-theta / STEP);
    goal = -k * STEP; vel = 0;
    updateCopy(((k % SCENES.length) + SCENES.length) % SCENES.length);
  }

  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1;
    my = e.clientY / innerHeight * 2 - 1;
    if (!drag) return;
    const d = (e.clientX - drag.x) * (narrow ? 0.0095 : 0.0058), t = Math.max(8, e.timeStamp - drag.t);
    theta += d; vel = vel * 0.6 + (d / t * 1000) * 0.4; drag.m += Math.abs(e.clientX - drag.x); drag.x = e.clientX; drag.t = e.timeStamp;
  }, { passive: true });
  cv.addEventListener('pointerdown', e => {
    touched = true; drag = { x: e.clientX, t: e.timeStamp, m: 0 }; vel = 0;
    cv.classList.add('drag'); try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  });
  function up(e) {
    if (!drag) return;
    const tap = drag.m < 7;
    if (e.timeStamp - drag.t > 90) vel = 0;
    drag = null; cv.classList.remove('drag');
    if (tap && e.type === 'pointerup') {
      const i = hit(e); vel = 0;
      if (i < 0) snap();
      else i === cur ? (go(i), poke(i)) : go(i);
    } else {
      vel = Math.max(-9, Math.min(9, vel));
      if (Math.abs(vel) < 1.05 || calm) snap();
    }
  }
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  function hit(e) {
    const b = cv.getBoundingClientRect(); let best = -1, z = 1e9;
    for (let i = 0; i < 3; i++) {
      const a = at(i), q = [a.x, 0.82 * a.s, a.z, 1];
      const o = [0, 1, 3].map(r => q.reduce((s, v, k) => s + proj[k*4+r] * v, 0));
      const px = b.left + (o[0] / o[2] * 0.5 + 0.5) * b.width;
      const py = b.top + (0.5 - o[1] / o[2] * 0.5) * b.height;
      const u = b.height * 0.5 * 3 / o[2] * (narrow ? 0.65 : 1);
      if (Math.abs(e.clientX - px) < u * 0.82 && Math.abs(e.clientY - py) < u * 1.1 && o[2] < z) { z = o[2]; best = i; }
    }
    return best;
  }

  /* ---------- توقف خودکار GPU وقتی کاربر پایین صفحه است ---------- */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible && !rafId) { prev = performance.now(); rafId = requestAnimationFrame(frame); }
    }, { threshold: 0.05 }).observe(heroSec);
  }
  rafId = requestAnimationFrame(frame);
})();
