/* aracımkaça · otomatik plaka kapatıcı
   Tarayıcıda çalışır (ONNX plaka modeli). Bulunan her plakanın üstüne aracımkaça plakalığı çizilir.
   HFplaka.cover(kaynak) -> { url: dataURL(jpeg), n: kapatılan plaka sayısı, w, h }
   HFplaka.edit(dataURL) -> elle plaka kapatma penceresi, Promise<dataURL|null> */
(function () {
  const BASE = '/assets/vendor/', N = 384, MAXW = 1600, MIN_SCORE = 0.35;
  let ready = null;
  const loadScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Plaka modülü yüklenemedi')); document.head.appendChild(s) });
  function session() {
    if (!ready) ready = (async () => {
      if (!window.ort) await loadScript(BASE + 'ort/ort.wasm.min.js');
      ort.env.wasm.wasmPaths = BASE + 'ort/'; ort.env.wasm.numThreads = 1;
      return ort.InferenceSession.create(BASE + 'plaka.onnx', { executionProviders: ['wasm'] });
    })().catch(e => { ready = null; throw e });
    return ready;
  }
  const loadImg = src => new Promise((ok, no) => {
    const img = new Image(); let u = null;
    if (src instanceof Blob) { u = URL.createObjectURL(src); img.src = u } else { img.crossOrigin = 'anonymous'; img.src = src }
    img.onload = () => { if (u) URL.revokeObjectURL(u); ok(img) }; img.onerror = () => { if (u) URL.revokeObjectURL(u); no(new Error('Fotoğraf açılamadı')) };
  });
  function toCanvas(img) {
    const r = Math.min(1, MAXW / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const c = document.createElement('canvas'); c.width = Math.round((img.naturalWidth || img.width) * r); c.height = Math.round((img.naturalHeight || img.height) * r);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
  }
  async function detect(cv) {
    const s = await session(), W = cv.width, H = cv.height, k = N / Math.max(W, H), nw = Math.round(W * k), nh = Math.round(H * k), px = (N - nw) >> 1, py = (N - nh) >> 1;
    const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = 'rgb(114,114,114)'; g.fillRect(0, 0, N, N); g.drawImage(cv, px, py, nw, nh);
    const d = g.getImageData(0, 0, N, N).data, f = new Float32Array(3 * N * N), A = N * N;
    for (let i = 0, j = 0; i < A; i++, j += 4) { f[i] = d[j] / 255; f[i + A] = d[j + 1] / 255; f[i + 2 * A] = d[j + 2] / 255 }
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, N, N]) });
    const out = o[s.outputNames[0]], a = out.data, n = out.dims[0], st = out.dims[1], R = [];
    for (let i = 0; i < n; i++) {
      const r = a.subarray(i * st, i * st + st), sc = r[st - 1]; if (sc < MIN_SCORE) continue;
      const b = { x1: (r[1] - px) / k, y1: (r[2] - py) / k, x2: (r[3] - px) / k, y2: (r[4] - py) / k, sc };
      if (b.x2 - b.x1 > 4 && b.y2 - b.y1 > 2) R.push(b);
    }
    return R;
  }
  const FONT = s => '800 ' + s + 'px "Plus Jakarta Sans",system-ui,-apple-system,Segoe UI,Arial,sans-serif';
  /* aracımkaça plakalığı: açık mavi zemin, ortada lacivert+mavi "aracımkaça?" yazısı (otodeğerle plakalığı gibi) */
  function drawPlate(g, b) {
    let w = b.x2 - b.x1, h = b.y2 - b.y1; const cx = (b.x1 + b.x2) / 2, cy = (b.y1 + b.y2) / 2;
    w *= 1.12; h *= 1.28; if (w / h < 2.4) h = Math.max(h, w / 4.4);
    const x = cx - w / 2, y = cy - h / 2, r = Math.min(h * .1, 8);
    g.save(); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
    g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = h * .12; g.fillStyle = '#bcd3ff'; g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = Math.max(1, h * .035); g.strokeStyle = 'rgba(31,94,255,.45)'; g.stroke();
    const t1 = 'aracım', t2 = 'kaça?', room = w * .84; let fs = h * .56;
    g.font = FONT(fs); let tw = g.measureText(t1 + t2).width; if (tw > room) { fs *= room / tw; g.font = FONT(fs); tw = g.measureText(t1 + t2).width }
    const tx = cx - tw / 2, ty = cy + fs * .05; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#0e1b2c'; g.fillText(t1, tx, ty); g.fillStyle = '#1f5eff'; g.fillText(t2, tx + g.measureText(t1).width, ty);
    g.restore();
  }
  /* saydam filigran: fotoğrafın ortasından çapraz "aracımkaça?" yazısı */
  function watermark(cv) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, t1 = 'aracım', t2 = 'kaça?';
    let fs = Math.min(W, H) * .16; g.save(); g.translate(W / 2, H / 2); g.rotate(-Math.atan2(H, W) * .55);
    g.font = FONT(fs); let tw = g.measureText(t1 + t2).width; const mx = Math.min(W, H) * 1.05; if (tw > mx) { fs *= mx / tw; g.font = FONT(fs); tw = g.measureText(t1 + t2).width }
    g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = fs * .08;
    g.globalAlpha = .38; g.fillStyle = '#fff'; g.fillText(t1, -tw / 2, 0); g.fillStyle = '#9ec0ff'; g.fillText(t2, -tw / 2 + g.measureText(t1).width, 0);
    g.globalAlpha = .5; g.font = FONT(Math.max(10, Math.min(W, H) * .035)); g.shadowBlur = 0; g.fillStyle = '#fff'; g.textAlign = 'right'; g.restore();
    g.save(); g.font = FONT(Math.max(11, Math.min(W, H) * .035)); g.textAlign = 'right'; g.textBaseline = 'bottom'; g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 4; g.globalAlpha = .75; g.fillStyle = '#fff'; g.fillText('aracimkaca.com', W - Math.min(W, H) * .03, H - Math.min(W, H) * .025); g.restore();
  }
  async function cover(src, o) {
    o = o || {}; const cv = toCanvas(await loadImg(src)); let boxes = [], err = '';
    if (o.plate !== false) { try { boxes = await detect(cv) } catch (e) { console.warn('plaka', e); err = 'otomatik kapatılamadı' } }
    const g = cv.getContext('2d'); boxes.forEach(b => drawPlate(g, b)); if (o.mark !== false) watermark(cv);
    return { url: cv.toDataURL('image/jpeg', .86), n: boxes.length, w: cv.width, h: cv.height, err };
  }
  /* elle düzeltme: fotoğrafın üstünde sürükleyerek plakalık koy */
  function edit(url) {
    return new Promise(async done => {
      const img = await loadImg(url).catch(() => null); if (!img) return done(null);
      const cv = toCanvas(img), base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height; base.getContext('2d').drawImage(cv, 0, 0);
      const boxes = [], g = cv.getContext('2d');
      const w = document.createElement('div'); w.className = 'plk-m';
      w.innerHTML = '<div class="plk-b"><div class="plk-h"><b>Elle plaka kapat</b><span>Kapatmak istediğin plakanın üstünden parmağınla/fareyle sürükle.</span></div><div class="plk-c"></div><div class="plk-a"><button type="button" data-a="geri">↶ Geri al</button><button type="button" data-a="x">Vazgeç</button><button type="button" data-a="ok" class="ok">Kaydet</button></div></div>';
      w.querySelector('.plk-c').appendChild(cv); document.body.appendChild(w);
      const redraw = (tmp) => { g.drawImage(base, 0, 0); boxes.forEach(b => drawPlate(g, b)); if (tmp) { g.save(); g.strokeStyle = '#1f5eff'; g.lineWidth = Math.max(2, cv.width / 400); g.setLineDash([8, 6]); g.strokeRect(tmp.x1, tmp.y1, tmp.x2 - tmp.x1, tmp.y2 - tmp.y1); g.restore() } };
      const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height } };
      let st = null, cur = null;
      cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); st = pt(e) });
      cv.addEventListener('pointermove', e => { if (!st) return; const p = pt(e); cur = { x1: Math.min(st.x, p.x), y1: Math.min(st.y, p.y), x2: Math.max(st.x, p.x), y2: Math.max(st.y, p.y) }; redraw(cur) });
      cv.addEventListener('pointerup', () => { if (cur && cur.x2 - cur.x1 > 8 && cur.y2 - cur.y1 > 4) { const k = { x1: cur.x1 + (cur.x2 - cur.x1) * .06, x2: cur.x2 - (cur.x2 - cur.x1) * .06, y1: cur.y1 + (cur.y2 - cur.y1) * .12, y2: cur.y2 - (cur.y2 - cur.y1) * .12 }; boxes.push(k) } st = cur = null; redraw() });
      w.addEventListener('click', e => { const a = e.target.dataset.a; if (!a) return; if (a === 'geri') { boxes.pop(); redraw(); return } w.remove(); done(a === 'ok' ? cv.toDataURL('image/jpeg', .86) : null) });
    });
  }
  const css = document.createElement('style');
  css.textContent = '.plk-m{position:fixed;inset:0;z-index:9995;background:rgba(14,27,44,.75);display:flex;align-items:center;justify-content:center;padding:10px}.plk-b{background:#fff;border-radius:16px;padding:14px;max-width:min(1000px,100%);max-height:96vh;display:flex;flex-direction:column;gap:10px}.plk-h{display:flex;flex-direction:column;gap:2px;font-size:14px}.plk-h span{color:#64748b;font-size:13px}.plk-c{overflow:auto;min-height:0}.plk-c canvas{max-width:100%;max-height:70vh;display:block;margin:auto;touch-action:none;cursor:crosshair;border-radius:10px}.plk-a{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.plk-a button{border:0;border-radius:12px;padding:11px 16px;font:inherit;font-weight:800;cursor:pointer;background:#eef2f7;color:#0e1b2c}.plk-a .ok{background:#1f5eff;color:#fff}';
  document.head.appendChild(css);
  window.HFplaka = { cover, edit, warm: () => session().catch(() => {}), drawPlate, watermark };
})();
