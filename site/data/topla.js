// aracımkaça — model/yıl fiyat verisini OtoAPI ilanlarından toplar ve data/fiyat.json olarak indirir.
// Nasıl çalışır: aracimkaca.com/yonetim'e yönetici olarak giriş yapılmış bir tarayıcı sekmesinde,
// geliştirici konsolunda bu dosyanın içeriği çalıştırılır. Sunucunun /api/admin/otoapi ucunu kullanır
// (OtoAPI anahtarı sunucuda kalır). Bitince "fiyat.json" indirilir; depoda site/data/fiyat.json olarak
// kaydedilip `python3 seo_build.py` çalıştırılınca sayfalara gerçek fiyat tabloları eklenir.
(async () => {
  const api = async (endpoint, body) => {
    for (let i = 0; i < 3; i++) {
      try {
        const r = await fetch('/api/admin/otoapi', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ endpoint, body }) });
        const j = await r.json(); if (j && !j.error) return j;
        if (j && j.code === 429) await new Promise(r => setTimeout(r, 3000));
      } catch (e) { }
      await new Promise(r => setTimeout(r, 800));
    }
    return null;
  };
  const slug = t => String(t || '').replace(/İ/g, 'i').replace(/ı/g, 'i').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const grp = (j, f) => (j && (j[f] || (Array.isArray(j.data) ? j.data : null) || Object.values(j).find(Array.isArray))) || [];
  const L = await (await fetch('/data/modeller.json', { cache: 'no-store' })).json();
  const brands = grp(await api('/getVehicleByGroup', { filters: {}, field: 'brands' }), 'brands').map(x => ({ id: x.id, name: String(x.field ?? x.name ?? '') }));
  const q = (a, p) => { const s = [...a].sort((x, y) => x - y); if (!s.length) return 0; const i = (s.length - 1) * p, lo = Math.floor(i); return Math.round(s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo)); };
  const st = ads => { const P = ads.map(a => a.p), K = ads.map(a => a.k).filter(k => k > 0); return { n: ads.length, p10: q(P, .1), p25: q(P, .25), p50: q(P, .5), p75: q(P, .75), p90: q(P, .9), km50: q(K, .5) }; };
  const out = { _tarih: new Date().toISOString().slice(0, 10) }, eksik = [];
  const serieCache = {};
  let done = 0;
  const work = async ([m, md, years]) => {
    const b = brands.find(x => slug(x.name) === slug(m)); if (!b) { eksik.push(m + ' ' + md + ' (marka)'); return; }
    if (!serieCache[b.id]) serieCache[b.id] = grp(await api('/getVehicleByGroup', { filters: { brand_id: [b.id] }, field: 'series' }), 'series').map(x => ({ id: x.id, name: String(x.field ?? x.name ?? '') }));
    const S = serieCache[b.id], sm = slug(md);
    const s = S.find(x => slug(x.name) === sm) || S.find(x => slug(x.name).startsWith(sm + '-') || sm.startsWith(slug(x.name) + '-')) || S.find(x => slug(x.name).replace(/-/g, '') === sm.replace(/-/g, ''));
    if (!s) { eksik.push(m + ' ' + md); return; }
    const full = m + ' ' + md, rec = { yil: {} }; let all = [];
    for (const y of years) {
      let ads = [];
      for (let pg = 1; pg <= 2; pg++) {
        const j = await api('/get_vehicles', { filters: { brand_id: [b.id], serie_id: [s.id], year: [y], nationality: ['TR'] }, order: 'ad_date DESC', page: pg, take: 100 });
        const a = (j && (j.ads_list || j.data || [])) || []; ads = ads.concat(a); if (a.length < 100) break;
      }
      const seen = new Set(); ads = ads.filter(a => { const k = a.ad_no || a.ad_url; if (k && seen.has(k)) return false; seen.add(k); return true; })
        .map(a => ({ p: +a.price || 0, k: +a.kilometre || 0 })).filter(a => a.p > 50000 && a.p < 2e8);
      if (ads.length >= 5) {
        // uç değerleri at (yanlış girilmiş ilanlar)
        const med = q(ads.map(a => a.p), .5); ads = ads.filter(a => a.p > med * 0.4 && a.p < med * 2.5);
        const v = st(ads);
        const kb = (lo, hi) => { const x = ads.filter(a => a.k >= lo && a.k < hi); return x.length >= 3 ? { n: x.length, p50: q(x.map(a => a.p), .5) } : null; };
        const k1 = kb(0, 75000), k2 = kb(75000, 150000), k3 = kb(150000, 1e9); if (k1) v.k1 = k1; if (k2) v.k2 = k2; if (k3) v.k3 = k3;
        rec.yil[y] = v; all = all.concat(ads);
      }
    }
    if (all.length >= 8) rec.tum = st(all);
    out[full] = rec; done++;
    console.log(`[${done}/${L.length}] ${full}: ${Object.keys(rec.yil).length} yıl, ${all.length} ilan`);
  };
  let i = 0; await Promise.all(Array.from({ length: 4 }, async () => { while (i < L.length) await work(L[i++]); }));
  out._eksik = eksik;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' })); a.download = 'fiyat.json'; document.body.appendChild(a); a.click();
  window._fiyat = out; console.log('Bitti. Eksik:', eksik);
})();
