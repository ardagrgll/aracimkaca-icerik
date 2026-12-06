/* aracımkaça · plaka kapatıcı ve fotoğraf düzenleyici
   - Plakaları yapay zeka (ONNX) ile bulur, plakanın 4 köşesine oturan mavi aracımkaça plakalığı koyar
   - Yüzleri bulup bulanıklaştırır; telefon numarası vb. için elle bulanıklaştırma
   - Önizleme/düzenleyici: köşeleri sürükle, plakalık/bulanıklık ekle-sil, yapay zekayla yeniden bul
   - Her fotoğrafa saydam "aracımkaça?" filigranı
   Durum (st): { plates: [{ q: [[x,y]×4: sol üst, sağ üst, sağ alt, sol alt] }], blurs: [{ x1, y1, x2, y2, face }] } */
(function () {
  const BASE = '/assets/vendor/', MAXW = 1600;
  let ready = null, fready = null, cready = null;
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Yapay zeka modülü yüklenemedi')); document.head.appendChild(s) });
  async function ortReady() { if (!window.ort) await loadScript(BASE + 'ort/ort.wasm.min.js'); ort.env.wasm.wasmPaths = BASE + 'ort/'; ort.env.wasm.numThreads = 1; ort.env.logLevel = 'error' }
  const session = () => ready || (ready = ortReady().then(() => ort.InferenceSession.create(BASE + 'plaka.onnx', { executionProviders: ['wasm'] })).catch(e => { ready = null; throw e }));
  const csession = () => cready || (cready = ortReady().then(() => ort.InferenceSession.create(BASE + 'sinif.onnx', { executionProviders: ['wasm'] })).catch(e => { cready = null; throw e }));
  const fsession = () => fready || (fready = ortReady().then(() => ort.InferenceSession.create(BASE + 'yuz.onnx', { executionProviders: ['wasm'], logSeverityLevel: 3 })).catch(e => { fready = null; throw e }));
  const loadImg = src => new Promise((ok, no) => {
    const img = new Image(); let u = null;
    if (src instanceof Blob) { u = URL.createObjectURL(src); img.src = u } else img.src = src;
    img.onload = () => { if (u) URL.revokeObjectURL(u); ok(img) }; img.onerror = () => { if (u) URL.revokeObjectURL(u); no(new Error('Fotoğraf açılamadı')) };
  });
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  function toCanvas(img) { const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height, r = Math.min(1, MAXW / Math.max(W, H)), c = mk(Math.round(W * r), Math.round(H * r)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c }

  /* ---------- plaka bulma ---------- */
  async function detect1(cv, N = 384) {
    const s = await session(), W = cv.width, H = cv.height, k = N / Math.max(W, H), nw = Math.round(W * k), nh = Math.round(H * k), px = (N - nw) >> 1, py = (N - nh) >> 1;
    const c = mk(N, N), g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = 'rgb(114,114,114)'; g.fillRect(0, 0, N, N); g.drawImage(cv, px, py, nw, nh);
    const d = g.getImageData(0, 0, N, N).data, f = new Float32Array(3 * N * N), A = N * N;
    for (let i = 0, j = 0; i < A; i++, j += 4) { f[i] = d[j] / 255; f[i + A] = d[j + 1] / 255; f[i + 2 * A] = d[j + 2] / 255 }
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, N, N]) });
    const out = o[s.outputNames[0]], a = out.data, n = out.dims[0], st = out.dims[1], R = [];
    for (let i = 0; i < n; i++) { const r = a.subarray(i * st, i * st + st), sc = r[st - 1]; if (sc < .33) continue; const b = { x1: (r[1] - px) / k, y1: (r[2] - py) / k, x2: (r[3] - px) / k, y2: (r[4] - py) / k, sc }; if (b.x2 - b.x1 > 4 && b.y2 - b.y1 > 2 && (b.x2 - b.x1) / (b.y2 - b.y1) > 1.05) R.push(b) }
    return R;
  }
  const ov = (a, b) => { const x = Math.max(0, Math.min(a.x2, b.x2) - Math.max(a.x1, b.x1)), y = Math.max(0, Math.min(a.y2, b.y2) - Math.max(a.y1, b.y1)), i = x * y; return i / Math.min((a.x2 - a.x1) * (a.y2 - a.y1), (b.x2 - b.x1) * (b.y2 - b.y1)) };
  const nms = (R, t) => { R.sort((a, b) => b.sc - a.sc); const K = []; R.forEach(b => { if (!K.some(k => ov(k, b) > t)) K.push(b) }); return K };
  /* plaka doğrulama: açık zemin + üstünde çok sayıda koyu karakter geçişi olmalı (far, ayna vb. elenir) */
  function plateLike(cv, b, strict) {
    try {
      const w = b.x2 - b.x1, h = b.y2 - b.y1; if (w / h < 1.25 || w / h > 8) return false;
      const W = 96, H = Math.max(12, Math.round(96 * h / w)), D = pix(cv, b.x1, b.y1, w, h, W, H), L = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) L[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11;
      let mn = 255, mx = 0; for (const v of L) { if (v < mn) mn = v; if (v > mx) mx = v } if (mx - mn < 60) return false;
      const t = (mn + mx) / 2; let br = 0; for (const v of L) if (v > t) br++; const ratio = br / L.length;
      let tr = 0, rows = 0; for (let y = Math.round(H * .3); y < Math.round(H * .72); y++) { let c = 0, prev = L[y * W] > t; for (let x = 1; x < W; x++) { const cur = L[y * W + x] > t; if (cur !== prev) c++; prev = cur } tr += c; rows++ }
      const avg = rows ? tr / rows : 0;
      return strict ? (ratio > .35 && ratio < .93 && avg >= 7) : (ratio > .25 && ratio < .96 && avg >= 4);
    } catch (e) { return true }
  }
  async function detectPlates(cv) {
    const R = (await detect1(cv)).map(b => Object.assign(b, { full: 1 })), W = cv.width, H = cv.height;
    if (Math.max(W, H) > 700) {
      const tw = Math.round(W * .62), th = Math.round(H * .62);
      for (const [ox, oy] of [[0, 0], [W - tw, 0], [0, H - th], [W - tw, H - th], [(W - tw) >> 1, (H - th) >> 1]]) {
        const c = mk(tw, th); c.getContext('2d').drawImage(cv, ox, oy, tw, th, 0, 0, tw, th);
        (await detect1(c)).forEach(b => R.push({ x1: b.x1 + ox, y1: b.y1 + oy, x2: b.x2 + ox, y2: b.y2 + oy, sc: b.sc * .97 }));
      }
    }
    return nms(R, .35).filter(b => b.sc >= .62 ? plateLike(cv, b, false) : b.sc >= .42 && plateLike(cv, b, true));
  }
  /* fotoğraf türü: dış / iç / detay (MobileNet + kurallar) */
  const EXT = [407, 408, 436, 468, 511, 555, 561, 569, 573, 575, 586, 609, 627, 654, 656, 661, 675, 717, 734, 751, 757, 803, 817, 864, 867], INT = [464, 481, 482, 485, 613, 632, 657, 664, 685, 744, 754, 782, 785, 812, 844, 851, 895, 908], DET = [475, 479, 535, 581, 753];
  async function classify(cv, plates) {
    try {
      const s = await csession(), N = 224, c = mk(N, N), g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(N / cv.width, N / cv.height);
      g.drawImage(cv, (N - cv.width * k) / 2, (N - cv.height * k) / 2, cv.width * k, cv.height * k);
      const d = g.getImageData(0, 0, N, N).data, A = N * N, f = new Float32Array(3 * A), M = [.485, .456, .406], S = [.229, .224, .225];
      for (let i = 0, j = 0; i < A; i++, j += 4) for (let ch = 0; ch < 3; ch++) f[i + ch * A] = (d[j + ch] / 255 - M[ch]) / S[ch];
      const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, N, N]) }), z = o[s.outputNames[0]].data; let m = -1e9; for (const v of z) if (v > m) m = v; let sum = 0; const p = Array.from(z, v => { const e = Math.exp(v - m); sum += e; return e }).map(v => v / sum);
      const P = L => L.reduce((a, i) => a + p[i], 0), pe = P(EXT), pi = P(INT), pd = P(DET); cv._pe = pe / Math.max(.05, pe + pi + pd);
      if (plates && plates.length && pe + pd > pi) return 'dis';
      if (pe >= pi && pe >= pd && pe > .08) return 'dis'; if (pi >= pd && pi > .06) return 'ic'; if (pd > .06) return 'detay';
      return plates && plates.length ? 'dis' : 'detay';
    } catch (e) { console.warn(e); return '' }
  }
  /* dokunulan noktanın çevresinde plaka ara (yakınlaştırarak) */
  async function detectAt(cv, x, y) {
    const S = Math.min(cv.width, cv.height) * .45, sx = Math.max(0, Math.min(cv.width - S, x - S / 2)), sy = Math.max(0, Math.min(cv.height - S, y - S / 2)), c = mk(Math.round(S), Math.round(S));
    c.getContext('2d').drawImage(cv, sx, sy, S, S, 0, 0, c.width, c.height);
    const R = (await detect1(c)).map(b => ({ x1: b.x1 + sx, y1: b.y1 + sy, x2: b.x2 + sx, y2: b.y2 + sy, sc: b.sc }));
    const dist = b => Math.hypot((b.x1 + b.x2) / 2 - x, (b.y1 + b.y2) / 2 - y); R.sort((a, b) => dist(a) - dist(b));
    return R[0] && dist(R[0]) < S * .35 ? R[0] : null;
  }

  /* ---------- plakanın 4 köşesini bul ---------- */
  function pix(cv, sx, sy, sw, sh, W, H) { const c = mk(W, H), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, sx, sy, sw, sh, 0, 0, W, H); return g.getImageData(0, 0, W, H).data }
  function skewOf(L, W, H) {
    const G = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const gy = L[(y + 1) * W + x] - L[(y - 1) * W + x], gx = L[y * W + x + 1] - L[y * W + x - 1]; if (Math.abs(gy) > 18 && Math.abs(gy) > Math.abs(gx)) G.push(x, y, Math.abs(gy)) }
    if (G.length < 30) return 0; let best = 0, bs = -1;
    for (let a = -25; a <= 25; a++) { const t = Math.tan(a * Math.PI / 180), P = new Float32Array(H * 3 + 4); for (let i = 0; i < G.length; i += 3) { const yy = Math.round(G[i + 1] - (G[i] - W / 2) * t + H); if (yy >= 0 && yy < P.length) P[yy] += G[i + 2] } let s = 0; for (const v of P) s += v * v; if (s > bs) { bs = s; best = a } }
    return best * Math.PI / 180;
  }
  function rectQuad(b, a) {
    const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2, W = b.x2 - b.x1, H = b.y2 - b.y1, c = Math.cos(Math.abs(a)), s = Math.sin(Math.abs(a)), d = c * c - s * s;
    let w = W, h = H; if (Math.abs(a) > .02 && d > .2) { w = (W * c - H * s) / d; h = (H * c - W * s) / d; if (!(w > 0) || !(h > w / 7)) { w = W / c; h = W / 4.7 } }
    if (w / h > 5.5) h = w / 5; w *= 1.06; h *= 1.14; const ca = Math.cos(a), sa = Math.sin(a);
    return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
  }
  const grow = (q, gx, gy) => { const u = [(q[1][0] + q[2][0] - q[0][0] - q[3][0]) / 2, (q[1][1] + q[2][1] - q[0][1] - q[3][1]) / 2], v = [(q[3][0] + q[2][0] - q[0][0] - q[1][0]) / 2, (q[3][1] + q[2][1] - q[0][1] - q[1][1]) / 2]; return q.map(([x, y], i) => { const su = i === 1 || i === 2 ? 1 : -1, sv = i >= 2 ? 1 : -1; return [x + su * u[0] * gx + sv * v[0] * gy, y + su * u[1] * gx + sv * v[1] * gy] }) };
  function fitQuad(cv, b) {
    const bw = b.x2 - b.x1, bh = b.y2 - b.y1, sx = Math.max(0, b.x1 - bw * .2), sy = Math.max(0, b.y1 - bh * .5), sw = Math.min(cv.width - sx, bw * 1.4), sh = Math.min(cv.height - sy, bh * 2);
    const k = Math.max(.3, Math.min(3, 260 / sw)), W = Math.max(12, Math.round(sw * k)), H = Math.max(8, Math.round(sh * k));
    const D = pix(cv, sx, sy, sw, sh, W, H), L = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) L[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11;
    const a = skewOf(L, W, H), fb = rectQuad(b, a);
    try {
      const hist = new Float32Array(256); for (const v of L) hist[Math.min(255, v | 0)]++;
      let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i]; let sB = 0, wB = 0, mx = 0, th = 128;
      for (let i = 0; i < 256; i++) { wB += hist[i]; if (!wB) continue; const wF = W * H - wB; if (!wF) break; sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2; if (v > mx) { mx = v; th = i } }
      const bx1 = (b.x1 - sx) * k, by1 = (b.y1 - sy) * k, bx2 = (b.x2 - sx) * k, by2 = (b.y2 - sy) * k, barea = (bx2 - bx1) * (by2 - by1);
      const seen = new Uint8Array(W * H), stack = []; let best = null;
      for (let p = 0; p < W * H; p++) {
        if (seen[p] || L[p] <= th) continue; let ix = 0; const pts = []; stack.push(p); seen[p] = 1; let mnx = W, mny = H, mxx = 0, mxy = 0;
        while (stack.length) {
          const q = stack.pop(), x = q % W, y = (q / W) | 0; pts.push(x, y); if (x < mnx) mnx = x; if (x > mxx) mxx = x; if (y < mny) mny = y; if (y > mxy) mxy = y; if (x >= bx1 && x <= bx2 && y >= by1 && y <= by2) ix++;
          if (x > 0 && !seen[q - 1] && L[q - 1] > th) { seen[q - 1] = 1; stack.push(q - 1) } if (x < W - 1 && !seen[q + 1] && L[q + 1] > th) { seen[q + 1] = 1; stack.push(q + 1) }
          if (y > 0 && !seen[q - W] && L[q - W] > th) { seen[q - W] = 1; stack.push(q - W) } if (y < H - 1 && !seen[q + W] && L[q + W] > th) { seen[q + W] = 1; stack.push(q + W) }
        }
        const bbA = (mxx - mnx + 1) * (mxy - mny + 1);
        if (ix > barea * .25 && bbA < barea * 2.2 && bbA > barea * .35 && (!best || ix > best.ix)) best = { pts, ix };
      }
      if (!best) return fb;
      const ca = Math.cos(-a), sa = Math.sin(-a), P = best.pts, c4 = [null, null, null, null], v4 = [Infinity, -Infinity, -Infinity, Infinity];
      for (let i = 0; i < P.length; i += 2) {
        const x = P[i], y = P[i + 1], rx = x * ca - y * sa, ry = x * sa + y * ca, s1 = rx + ry, s2 = rx - ry;
        if (s1 < v4[0]) { v4[0] = s1; c4[0] = [x, y] } if (s2 > v4[1]) { v4[1] = s2; c4[1] = [x, y] } if (s1 > v4[2]) { v4[2] = s1; c4[2] = [x, y] } if (s2 < v4[3]) { v4[3] = s2; c4[3] = [x, y] }
      }
      const q = c4.map(([x, y]) => [sx + (x + .5) / k, sy + (y + .5) / k]);
      // soldaki mavi TR şeridi beyaz alanın dışında kalır: hemen solu maviyse sola uzat
      const dx = q[1][0] - q[0][0], dy = q[1][1] - q[0][1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl, hgt = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]), lm = [(q[0][0] + q[3][0]) / 2 - ux * hgt * .18, (q[0][1] + q[3][1]) / 2 - uy * hgt * .18];
      const sm = pix(cv, Math.max(0, lm[0] - 2), Math.max(0, lm[1] - 2), 4, 4, 1, 1);
      if (sm[2] > sm[0] + 35 && sm[2] > sm[1] + 10) { const e = hgt * .38; q[0] = [q[0][0] - ux * e, q[0][1] - uy * e]; q[3] = [q[3][0] - ux * e, q[3][1] - uy * e] }
      const w = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), h = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
      if (!(w > bw * .55 && w < bw * 1.6 && h > bh * .35 && h < bh * 1.9 && w / h > 1.6 && w / h < 7)) return fb;
      return grow(q, .035, .09);
    } catch (e) { return fb }
  }

  /* ---------- yüz bulma (UltraFace) ---------- */
  async function detectFaces(cv) {
    const s = await fsession(), IW = 320, IH = 240, c = mk(IW, IH), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, IW, IH);
    const d = g.getImageData(0, 0, IW, IH).data, A = IW * IH, f = new Float32Array(3 * A);
    for (let i = 0, j = 0; i < A; i++, j += 4) { f[i] = (d[j] - 127) / 128; f[i + A] = (d[j + 1] - 127) / 128; f[i + 2 * A] = (d[j + 2] - 127) / 128 }
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, IH, IW]) }), sc = o.scores.data, bx = o.boxes.data, R = [];
    for (let i = 0; i < o.scores.dims[1]; i++) { const p = sc[i * 2 + 1]; if (p < .75) continue; R.push({ x1: bx[i * 4] * cv.width, y1: bx[i * 4 + 1] * cv.height, x2: bx[i * 4 + 2] * cv.width, y2: bx[i * 4 + 3] * cv.height, sc: p }) }
    return nms(R, .3).filter(b => b.x2 - b.x1 > 6).map(b => { const w = b.x2 - b.x1, h = b.y2 - b.y1; return { x1: Math.max(0, b.x1 - w * .15), y1: Math.max(0, b.y1 - h * .15), x2: Math.min(cv.width, b.x2 + w * .15), y2: Math.min(cv.height, b.y2 + h * .1), face: 1 } });
  }
  async function analyze(cv, o) {
    o = o || {}; const st = { plates: [], blurs: [] }; let err = '', cat = o.cat || '', found = [];
    if (o.plate !== false && cat !== 'ic') { try { found = await detectPlates(cv) } catch (e) { console.warn(e); err = 'Yapay zeka yüklenemedi, plakaları elle kapat' } }
    if (!cat && o.classify) cat = await classify(cv, found) || 'dis';
    if (cat === 'ic') found = []; if (cat === 'detay') found = found.filter(b => b.sc >= .55);
    st.plates = found.map(b => ({ q: fitQuad(cv, b) }));
    if (o.face !== false) { try { st.blurs = await detectFaces(cv) } catch (e) { console.warn(e) } }
    return { st, err, cat };
  }
  /* kapak puanı: aracın dışını en iyi gösteren, net ve iyi pozlanmış yatay fotoğraf öne çıkar */
  function score(cv, st) {
    try {
      const N = 160, k = N / Math.max(cv.width, cv.height), w = Math.max(8, Math.round(cv.width * k)), h = Math.max(8, Math.round(cv.height * k)), c = mk(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data, Y = new Float32Array(w * h); let sum = 0, dark = 0, light = 0;
      for (let i = 0, j = 0; i < Y.length; i++, j += 4) { const v = .299 * d[j] + .587 * d[j + 1] + .114 * d[j + 2]; Y[i] = v; sum += v; if (v < 25) dark++; if (v > 245) light++ }
      let lap = 0, n = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, l = 4 * Y[i] - Y[i - 1] - Y[i + 1] - Y[i - w] - Y[i + w]; lap += l * l; n++ }
      const mean = sum / Y.length, sharp = Math.min(1, Math.sqrt(lap / Math.max(1, n)) / 40), expo = 1 - Math.min(1, Math.abs(mean - 125) / 125) - (dark + light) / Y.length;
      const pl = st && st.plates ? st.plates.length : 0, faces = st && st.blurs ? st.blurs.filter(b => b.face).length : 0;
      return (cv._pe == null ? .5 : cv._pe) * 2 + (pl ? .8 : 0) + sharp + expo + (cv.width >= cv.height ? .4 : 0) - faces * .3;
    } catch (e) { return 0 }
  }
  /* ---------- çizim ---------- */
  const FONT = s => '800 ' + s + 'px "Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,Arial,sans-serif';
  const TEX = {};
  function plateTex(w, h) {
    w = Math.max(40, Math.round(w / 4) * 4); h = Math.max(10, Math.round(h / 2) * 2); const key = w + 'x' + h; if (TEX[key]) return TEX[key];
    const S = 3, W = w * S, H = h * S, c = mk(W, H), g = c.getContext('2d'), r = Math.min(H * .12, 14 * S);
    g.beginPath(); g.moveTo(r, 0); g.arcTo(W, 0, W, H, r); g.arcTo(W, H, 0, H, r); g.arcTo(0, H, 0, 0, r); g.arcTo(0, 0, W, 0, r); g.closePath(); g.fillStyle = '#1f5eff'; g.fill();
    const lw = Math.max(S, H * .045), i = lw / 2 + H * .05, r2 = Math.max(1, r - i); g.lineWidth = lw; g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.moveTo(i + r2, i); g.arcTo(W - i, i, W - i, H - i, r2); g.arcTo(W - i, H - i, i, H - i, r2); g.arcTo(i, H - i, i, i, r2); g.arcTo(i, i, W - i, i, r2); g.closePath(); g.stroke();
    const t1 = 'aracım', t2 = 'kaça?'; let fs = H * .52; g.font = FONT(fs); let tw = g.measureText(t1 + t2).width; const room = W * .82; if (tw > room) { fs *= room / tw; g.font = FONT(fs); tw = g.measureText(t1 + t2).width }
    g.textBaseline = 'middle'; const tx = (W - tw) / 2, ty = H / 2 + fs * .05; g.fillStyle = '#ffffff'; g.fillText(t1, tx, ty); g.fillStyle = '#cfe0ff'; g.fillText(t2, tx + g.measureText(t1).width, ty);
    return (TEX[key] = c);
  }
  function tri(g, img, s, d) {
    const [s0, s1, s2] = s, [d0, d1, d2] = d, den = s0[0] * (s1[1] - s2[1]) + s1[0] * (s2[1] - s0[1]) + s2[0] * (s0[1] - s1[1]); if (!den) return;
    const A = (u0, u1, u2) => [(u0 * (s1[1] - s2[1]) + u1 * (s2[1] - s0[1]) + u2 * (s0[1] - s1[1])) / den, (u0 * (s2[0] - s1[0]) + u1 * (s0[0] - s2[0]) + u2 * (s1[0] - s0[0])) / den, (u0 * (s1[0] * s2[1] - s2[0] * s1[1]) + u1 * (s2[0] * s0[1] - s0[0] * s2[1]) + u2 * (s0[0] * s1[1] - s1[0] * s0[1])) / den];
    const [a, b, c] = A(d0[0], d1[0], d2[0]), [dd, e, f] = A(d0[1], d1[1], d2[1]);
    const cx = (d0[0] + d1[0] + d2[0]) / 3, cy = (d0[1] + d1[1] + d2[1]) / 3, ex = p => { const vx = p[0] - cx, vy = p[1] - cy, l = Math.hypot(vx, vy) || 1; return [p[0] + vx / l * .7, p[1] + vy / l * .7] }, E = [ex(d0), ex(d1), ex(d2)];
    g.save(); g.beginPath(); g.moveTo(E[0][0], E[0][1]); g.lineTo(E[1][0], E[1][1]); g.lineTo(E[2][0], E[2][1]); g.closePath(); g.clip(); g.transform(a, dd, b, e, c, f); g.drawImage(img, 0, 0); g.restore();
  }
  function drawQuad(g, q) {
    const w = (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2, h = (Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]) + Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1])) / 2;
    if (w < 3 || h < 2) return;
    const T = plateTex(w, h), TW = T.width, TH = T.height, NX = 8, NY = 2, P = (u, v) => [(1 - v) * ((1 - u) * q[0][0] + u * q[1][0]) + v * ((1 - u) * q[3][0] + u * q[2][0]), (1 - v) * ((1 - u) * q[0][1] + u * q[1][1]) + v * ((1 - u) * q[3][1] + u * q[2][1])];
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const u0 = i / NX, u1 = (i + 1) / NX, v0 = j / NY, v1 = (j + 1) / NY, s00 = [u0 * TW, v0 * TH], s10 = [u1 * TW, v0 * TH], s01 = [u0 * TW, v1 * TH], s11 = [u1 * TW, v1 * TH];
      tri(g, T, [s00, s10, s11], [P(u0, v0), P(u1, v0), P(u1, v1)]); tri(g, T, [s00, s11, s01], [P(u0, v0), P(u1, v1), P(u0, v1)]);
    }
  }
  function drawBlur(g, src, b) {
    const x = Math.max(0, Math.min(b.x1, b.x2)), y = Math.max(0, Math.min(b.y1, b.y2)), w = Math.min(src.width - x, Math.abs(b.x2 - b.x1)), h = Math.min(src.height - y, Math.abs(b.y2 - b.y1)); if (w < 2 || h < 2) return;
    const k = Math.max(4, Math.min(w, h) / 6), t = mk(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))), tg = t.getContext('2d'); tg.imageSmoothingQuality = 'high'; tg.drawImage(src, x, y, w, h, 0, 0, t.width, t.height);
    g.save(); g.beginPath(); if (b.face) g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); else { const r = Math.min(w, h) * .2; g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r) } g.clip();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t, x, y, w, h); g.restore();
  }
  function watermark(cv) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, t1 = 'aracım', t2 = 'kaça?', m = Math.min(W, H);
    let fs = m * .15; g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.atan2(H, W) * .55); g.font = FONT(fs);
    let tw = g.measureText(t1 + t2).width; const mx = m * 1.05; if (tw > mx) { fs *= mx / tw; g.font = FONT(fs); tw = g.measureText(t1 + t2).width }
    g.textBaseline = 'middle'; g.globalAlpha = .34; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = fs * .08; g.fillStyle = '#fff'; g.fillText(t1, -tw / 2, fs * .04); g.fillStyle = '#cfe0ff'; g.fillText(t2, -tw / 2 + g.measureText(t1).width, fs * .04); g.restore();
    g.save(); g.font = FONT(Math.max(11, m * .035)); g.textAlign = 'right'; g.textBaseline = 'bottom'; g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.globalAlpha = .8; g.fillStyle = '#fff'; g.fillText('aracimkaca.com', W - m * .03, H - m * .025); g.restore();
  }
  function paint(g, src, st, mark) { st = st || {}; g.drawImage(src, 0, 0); (st.blurs || []).forEach(b => drawBlur(g, src, b)); (st.plates || []).forEach(p => drawQuad(g, p.q)); if (mark !== false) watermark(g.canvas) }
  function render(src, st, o) { o = o || {}; const c = mk(src.width, src.height); paint(c.getContext('2d'), src, st, o.mark); return c.toDataURL('image/jpeg', o.q || .86) }
  const thumbOf = (src, st, W = 320) => { const t = mk(src.width, src.height); paint(t.getContext('2d'), src, st, true); const c = mk(W, Math.round(W * src.height / src.width)); c.getContext('2d').drawImage(t, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .75) };
  async function load(src) { return toCanvas(await loadImg(src)) }
  async function cover(src, o) { o = o || {}; const cv = await load(src), r = await analyze(cv, o); return { url: render(cv, r.st, o), n: r.st.plates.length, err: r.err, st: r.st, cv } }

  /* ---------- önizleme / düzenleyici ----------
     items: [{ cv, st, label }]  o: { title, okText, start, confirmClose } -> Promise<boolean> */
  function editor(items, o) {
    o = o || {};
    return new Promise(done => {
      let cur = Math.max(0, Math.min(items.length - 1, o.start || 0)), sel = null, mode = '', drag = null, busy = false, vs = 1;
      const w = document.createElement('div'); w.className = 'hfe';
      w.innerHTML = '<div class="hfe-b"><div class="hfe-top"><b>' + (o.title || 'Fotoğraf önizleme') + '</b><span id="hfeN"></span><button type="button" class="hfe-x" data-a="x" aria-label="Kapat">✕</button></div>' +
        '<div class="hfe-st"><canvas id="hfeC"></canvas><div class="hfe-busy" id="hfeB" hidden>🤖 Yapay zeka inceliyor…</div></div>' +
        '<div class="hfe-tl"><button type="button" data-a="auto">🤖 Yapay zekayla bul</button><button type="button" data-a="plate">＋ Plakalık</button><button type="button" data-a="blur">＋ Bulanıklaştır</button><button type="button" data-a="del" id="hfeD" disabled>🗑 Sil</button></div>' +
        '<div class="hfe-h" id="hfeH"></div><div class="hfe-th" id="hfeT"></div>' +
        '<div class="hfe-nv"><button type="button" data-a="prev">◀ Önceki</button><button type="button" class="ok" data-a="next" id="hfeOk"></button></div></div>';
      document.body.appendChild(w);
      const C = w.querySelector('#hfeC'), g = C.getContext('2d'), Hn = w.querySelector('#hfeH'), BZ = w.querySelector('#hfeB');
      const it = () => items[cur], st = () => it().st || (it().st = { plates: [], blurs: [] });
      const HR = () => 13 / vs;
      const hint = () => { Hn.textContent = mode === 'plate' ? '👉 Plakanın üstüne dokun: yapay zeka orada plakayı arar ve köşelere oturtur.' : mode === 'blur' ? '👉 Bulanıklaştırılacak yeri (telefon numarası, yüz…) parmağınla/fareyle çiz.' : sel ? (sel.t === 'p' ? 'Mavi noktaları plakanın köşelerine sürükle. Ortasından tutup taşıyabilirsin.' : 'Turuncu noktalarla boyutlandır, ortasından taşı.') : 'Plakalığa dokun, köşelerini plakaya oturt. Kaçan plaka için “＋ Plakalık”, telefon numarası/yüz için “＋ Bulanıklaştır”.' };
      const fit = () => { const box = w.querySelector('.hfe-st'), cv = it().cv; vs = Math.min(box.clientWidth / cv.width, box.clientHeight / cv.height, 1.5); C.width = cv.width; C.height = cv.height; C.style.width = Math.round(cv.width * vs) + 'px'; C.style.height = Math.round(cv.height * vs) + 'px' };
      const dot = (x, y, col) => { g.beginPath(); g.arc(x, y, HR(), 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3 / vs; g.strokeStyle = '#fff'; g.setLineDash([]); g.stroke() };
      const draw = () => {
        const S = st(); paint(g, it().cv, S, true); g.save(); g.lineWidth = 2 / vs;
        S.plates.forEach(p => { const on = sel && sel.o === p; g.strokeStyle = on ? '#ffd400' : 'rgba(255,255,255,.9)'; g.setLineDash(on ? [] : [6 / vs, 4 / vs]); g.beginPath(); p.q.forEach((c, i) => i ? g.lineTo(c[0], c[1]) : g.moveTo(c[0], c[1])); g.closePath(); g.stroke(); if (on) p.q.forEach(c => dot(c[0], c[1], '#1f5eff')) });
        S.blurs.forEach(b => { const on = sel && sel.o === b; g.lineWidth = 2 / vs; g.strokeStyle = on ? '#ffd400' : 'rgba(255,255,255,.8)'; g.setLineDash(on ? [] : [6 / vs, 4 / vs]); g.strokeRect(b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1); if (on) [[b.x1, b.y1], [b.x2, b.y1], [b.x2, b.y2], [b.x1, b.y2]].forEach(c => dot(c[0], c[1], '#f97316')) });
        if (drag && drag.k === 'new') { g.lineWidth = 2 / vs; g.setLineDash([6 / vs, 4 / vs]); g.strokeStyle = '#f97316'; g.strokeRect(drag.x0, drag.y0, drag.x - drag.x0, drag.y - drag.y0) }
        g.restore();
        w.querySelector('#hfeD').disabled = !sel; w.querySelector('#hfeN').textContent = (cur + 1) + ' / ' + items.length + (it().label ? ' · ' + it().label : '') + ' · ' + S.plates.length + ' plakalık' + (S.blurs.length ? ', ' + S.blurs.length + ' bulanık' : '');
        w.querySelectorAll('[data-a=plate],[data-a=blur]').forEach(b => b.classList.toggle('on', b.dataset.a === mode));
        w.querySelector('#hfeOk').textContent = cur < items.length - 1 ? 'Sonraki ▶' : (o.okText || '✓ Onayla'); w.querySelector('[data-a=prev]').disabled = cur === 0; hint();
      };
      const thumbs = () => { w.querySelector('#hfeT').innerHTML = items.map((x, i) => '<button type="button" data-i="' + i + '" class="' + (i === cur ? 'on ' : '') + (x.seen ? 'ok' : '') + '"><img src="' + (x.thumb || '') + '" alt=""><span>' + (x.seen ? '✓' : i + 1) + '</span></button>').join('') };
      items.forEach(x => { if (!x.thumb) x.thumb = thumbOf(x.cv, x.st, 160) });
      const go = i => { it().seen = true; it().thumb = thumbOf(it().cv, it().st, 160); cur = i; sel = null; mode = ''; it().seen = true; fit(); thumbs(); draw() };
      const pt = e => { const r = C.getBoundingClientRect(); return [(e.clientX - r.left) * C.width / r.width, (e.clientY - r.top) * C.height / r.height] };
      const inPoly = (p, q) => { let c = false; for (let i = 0, j = 3; i < 4; j = i++) if (((q[i][1] > p[1]) !== (q[j][1] > p[1])) && (p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0])) c = !c; return c };
      const hit = p => {
        const S = st(), hr = HR() * 2;
        if (sel && sel.t === 'p') { const i = sel.o.q.findIndex(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < hr); if (i >= 0) return { t: 'p', o: sel.o, h: i } }
        if (sel && sel.t === 'b') { const b = sel.o, i = [[b.x1, b.y1], [b.x2, b.y1], [b.x2, b.y2], [b.x1, b.y2]].findIndex(c => Math.hypot(c[0] - p[0], c[1] - p[1]) < hr); if (i >= 0) return { t: 'b', o: b, h: i } }
        for (let i = S.plates.length - 1; i >= 0; i--) if (inPoly(p, S.plates[i].q)) return { t: 'p', o: S.plates[i], h: -1 };
        for (let i = S.blurs.length - 1; i >= 0; i--) { const b = S.blurs[i]; if (p[0] >= b.x1 && p[0] <= b.x2 && p[1] >= b.y1 && p[1] <= b.y2) return { t: 'b', o: b, h: -1 } }
        return null;
      };
      const setBusy = v => { busy = v; BZ.hidden = !v };
      C.addEventListener('pointerdown', async e => {
        if (busy) return; e.preventDefault(); const p = pt(e);
        if (mode === 'plate') {
          mode = ''; setBusy(true); let q = null; try { const b = await detectAt(it().cv, p[0], p[1]); if (b) q = fitQuad(it().cv, b) } catch (er) {} setBusy(false);
          if (!q) { const pw = it().cv.width * .18, ph = pw / 4.7; q = [[p[0] - pw / 2, p[1] - ph / 2], [p[0] + pw / 2, p[1] - ph / 2], [p[0] + pw / 2, p[1] + ph / 2], [p[0] - pw / 2, p[1] + ph / 2]]; window.toast && toast('Burada plaka bulamadım; plakalığı koydum, köşelerini sürükleyerek oturt') }
          const P = { q }; st().plates.push(P); sel = { t: 'p', o: P }; it().dirty = true; draw(); return;
        }
        C.setPointerCapture(e.pointerId);
        if (mode === 'blur') { drag = { k: 'new', x0: p[0], y0: p[1], x: p[0], y: p[1] }; return }
        const h = hit(p); sel = h ? { t: h.t, o: h.o } : null; if (h) drag = { k: h.h >= 0 ? 'h' : 'm', h, p }; draw();
      });
      C.addEventListener('pointermove', e => {
        if (!drag) return; const p = pt(e), o2 = drag.h && drag.h.o;
        if (drag.k === 'new') { drag.x = p[0]; drag.y = p[1] }
        else if (drag.k === 'h') { if (drag.h.t === 'p') o2.q[drag.h.h] = p; else { const i = drag.h.h; if (i === 0 || i === 3) o2.x1 = p[0]; else o2.x2 = p[0]; if (i < 2) o2.y1 = p[1]; else o2.y2 = p[1] } }
        else { const dx = p[0] - drag.p[0], dy = p[1] - drag.p[1]; if (drag.h.t === 'p') o2.q = o2.q.map(c => [c[0] + dx, c[1] + dy]); else { o2.x1 += dx; o2.x2 += dx; o2.y1 += dy; o2.y2 += dy } drag.p = p }
        it().dirty = true; draw();
      });
      const up = () => {
        if (!drag) return;
        if (drag.k === 'new') { const b = { x1: Math.min(drag.x0, drag.x), y1: Math.min(drag.y0, drag.y), x2: Math.max(drag.x0, drag.x), y2: Math.max(drag.y0, drag.y) }; if (b.x2 - b.x1 > 6 && b.y2 - b.y1 > 6) { st().blurs.push(b); sel = { t: 'b', o: b }; it().dirty = true } mode = '' }
        if (sel && sel.t === 'b') { const b = sel.o;[b.x1, b.x2] = [Math.min(b.x1, b.x2), Math.max(b.x1, b.x2)];[b.y1, b.y2] = [Math.min(b.y1, b.y2), Math.max(b.y1, b.y2)] }
        drag = null; draw();
      };
      C.addEventListener('pointerup', up); C.addEventListener('pointercancel', up);
      w.addEventListener('click', async e => {
        const b = e.target.closest('[data-a],[data-i]'); if (!b || busy) return;
        if (b.dataset.i !== undefined) { go(+b.dataset.i); return }
        const a = b.dataset.a;
        if (a === 'x') { if (!o.confirmClose || confirm(o.confirmClose)) { w.remove(); done(false) } return }
        if (a === 'prev') { if (cur > 0) go(cur - 1); return }
        if (a === 'next') { if (cur < items.length - 1) { go(cur + 1); return } it().seen = true; it().thumb = thumbOf(it().cv, it().st, 160); w.remove(); done(true); return }
        if (a === 'plate' || a === 'blur') { mode = mode === a ? '' : a; sel = null; draw(); return }
        if (a === 'del') { if (!sel) return; const S = st(); if (sel.t === 'p') S.plates.splice(S.plates.indexOf(sel.o), 1); else S.blurs.splice(S.blurs.indexOf(sel.o), 1); sel = null; it().dirty = true; draw(); return }
        if (a === 'auto') {
          if ((st().plates.length || st().blurs.length) && !confirm('Bu fotoğraftaki plakalık ve bulanıklıklar silinip yapay zeka yeniden arasın mı?')) return;
          setBusy(true); try { const r = await analyze(it().cv, { cat: it().cat === 'ic' ? 'detay' : it().cat }); it().st = r.st; it().dirty = true; window.toast && toast(r.err || (r.st.plates.length ? r.st.plates.length + ' plaka bulundu' : 'Plaka bulunamadı; “＋ Plakalık” ile plakanın üstüne dokun')) } catch (er) {} setBusy(false); sel = null; draw();
        }
      });
      const onR = () => { if (!w.isConnected) return window.removeEventListener('resize', onR); fit(); draw() }; window.addEventListener('resize', onR);
      requestAnimationFrame(() => { fit(); it().seen = true; thumbs(); draw() });
    });
  }

  const css = document.createElement('style');
  css.textContent = '.hfe{position:fixed;inset:0;z-index:10020;background:rgba(14,27,44,.82);display:flex;align-items:stretch;justify-content:center;padding:8px}.hfe-b{background:#fff;border-radius:16px;padding:10px;width:min(1100px,100%);display:flex;flex-direction:column;gap:8px;min-height:0}' +
    '.hfe-top{display:flex;align-items:center;gap:10px}.hfe-top b{font-size:16px}.hfe-top span{color:#64748b;font-size:13px;flex:1}.hfe-x{border:0;background:#eef2f7;border-radius:10px;width:36px;height:36px;font-size:16px;cursor:pointer}' +
    '.hfe-st{position:relative;flex:1 1 0;min-height:200px;display:flex;align-items:center;justify-content:center;background:#0e1b2c;border-radius:12px;overflow:hidden}.hfe-st canvas{touch-action:none;display:block;cursor:crosshair}.hfe-busy{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(14,27,44,.88);color:#fff;border-radius:10px;padding:8px 14px;font-weight:700}' +
    '.hfe-tl{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.hfe-tl button,.hfe-nv button{border:0;border-radius:11px;background:#eef2f7;color:#0e1b2c;font:inherit;font-weight:800;font-size:13.5px;padding:10px 6px;cursor:pointer}.hfe-tl button.on{background:#1f5eff;color:#fff}.hfe-tl button:disabled,.hfe-nv button:disabled{opacity:.45}' +
    '.hfe-h{font-size:12.5px;color:#475569;min-height:16px}.hfe-th{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.hfe-th button{position:relative;flex:none;border:2px solid transparent;border-radius:9px;padding:0;background:none;cursor:pointer}.hfe-th button.on{border-color:#1f5eff}.hfe-th img{width:70px;height:52px;object-fit:cover;border-radius:7px;display:block}.hfe-th span{position:absolute;right:3px;top:3px;background:rgba(14,27,44,.75);color:#fff;border-radius:6px;font-size:10.5px;padding:0 5px}.hfe-th .ok span{background:#16a34a}' +
    '.hfe-nv{display:grid;grid-template-columns:1fr 2fr;gap:8px}.hfe-nv .ok{background:#1f5eff;color:#fff}@media(max-width:560px){.hfe{padding:0}.hfe-b{border-radius:0}.hfe-tl button{font-size:11.5px;padding:10px 2px}}';
  document.head.appendChild(css);
  window.HFplaka = { load, analyze, score, render, thumbOf, cover, editor, warm: () => session().catch(() => {}), detectPlates, fitQuad };
})();
