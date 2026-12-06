/* aracımkaça · Fırsat araçları (yönetim ve çalışan panelleri ortak)
   OtoAPI fırsat ilanları + "kim ilgileniyor" kilidi: bir personel araçla ilgilenince
   kartta adı görünür, diğerleri aynı satıcıyı aramaz. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => (+n || 0).toLocaleString('tr-TR');
  const tl = n => num(Math.round(+n || 0)) + ' TL';
  const toast = m => { if (window.toast) return window.toast(m); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2400) };
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.round(m / 60) + ' saat önce' : Math.round(m / 1440) + ' gün önce' };
  const C = {}; const get = async u => { if (C[u]) return C[u]; try { const r = await fetch(u, { credentials: 'same-origin' }); const j = r.ok ? await r.json() : []; if (Array.isArray(j) && j.length) C[u] = j; return j } catch (e) { return [] } };
  const post = async (u, b) => { const r = await fetch(u, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b || {}) }); let j = {}; try { j = await r.json() } catch (e) {} if (!r.ok) { const e = new Error(j.error || ('Hata ' + r.status)); e.data = j; throw e } return j };
  const YEARS = (() => { const a = [], y = new Date().getFullYear() + 1; for (let i = y; i >= 1990; i--) a.push(String(i)); return a })();
  const ST = { f: { all: false, order: 'opp', days: '15', noHeavy: true, cities: [] }, res: null, dbg: null, claims: {}, me: '', admin: false, mine: false };
  let TIMER = null;

  function render(view) {
    const F = ST.f;
    const sel = (k, lab, opts) => '<label class="f">' + lab + '<select class="inp" data-dk="' + k + '">' + opts.map(o => { const v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(F[k] ?? '') === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>' }).join('') + '</select></label>';
    const inp = (k, lab, ph) => '<label class="f">' + lab + '<input class="inp" type="number" data-dk="' + k + '" value="' + esc(F[k] ?? '') + '" placeholder="' + (ph || '') + '"></label>';
    view.innerHTML = '<div class="ph"><div><h1>Fırsat araçları</h1><p>Piyasa değerinin altındaki güncel ilanlar · bir araçla ilgilenince adın kartta görünür, ekip aynı satıcıyı aramaz</p></div></div>' +
      '<div class="card pad" style="margin-bottom:14px"><div class="fgrid f4">' +
      '<label class="f">Marka<select class="inp" id="dB"><option value="">Tümü</option></select></label><label class="f">Model<select class="inp" id="dS"><option value="">Tümü</option></select></label><label class="f">Paket<select class="inp" id="dM"><option value="">Tümü</option></select></label>' +
      sel('order', 'Sırala', [['opp', 'En yüksek fırsat'], ['price', 'En ucuz'], ['new', 'En yeni ilan'], ['km', 'En düşük km']]) +
      sel('y1', 'Yıl (en az)', [['', 'Fark etmez'], ...YEARS]) + sel('y2', 'Yıl (en çok)', [['', 'Fark etmez'], ...YEARS]) + inp('k1', 'Km (en az)', '0') + inp('k2', 'Km (en çok)', '150000') +
      inp('p1', 'Fiyat (en az)', '500000') + inp('p2', 'Fiyat (en çok)', '1500000') + inp('minOpp', 'En az fırsat (%)', '5') + sel('days', 'İlan tarihi', [['', 'Fark etmez'], ['1', 'Son 1 gün'], ['3', 'Son 3 gün'], ['7', 'Son 7 gün'], ['15', 'Son 15 gün']]) +
      sel('src', 'Kaynak', [['', 'Tümü'], ['sahibinden', 'sahibinden.com'], ['arabam', 'arabam.com']]) + sel('seller', 'Kimden', [['', 'Tümü'], ['sahibinden', 'Sahibinden'], ['galeri', 'Galeriden'], ['bayi', 'Yetkili bayiden']]) + sel('fuel', 'Yakıt', [['', 'Tümü'], 'Benzin', 'Dizel', 'Hibrit', 'Elektrik', 'LPG']) + sel('gear', 'Vites', [['', 'Tümü'], 'Otomatik', 'Manuel', 'Yarı Otomatik']) +
      inp('maxPaint', 'En çok boyalı parça', '2') + inp('maxChanged', 'En çok değişen parça', '0') +
      '<label class="f">Ağır hasar<select class="inp" data-dk="noHeavy"><option value="1"' + (F.noHeavy ? ' selected' : '') + '>Ağır hasarlıları gizle</option><option value=""' + (!F.noHeavy ? ' selected' : '') + '>Göster</option></select></label>' +
      '<label class="f">İl<select class="inp" id="dIl"><option value="">İl ekle…</option></select></label>' +
      '<label class="f">Kapsam<select class="inp" data-dk="all"><option value=""' + (!F.all ? ' selected' : '') + '>Sadece fırsat araçları</option><option value="1"' + (F.all ? ' selected' : '') + '>Tüm ilanlar</option></select></label>' +
      '<label class="f">Gösterim<select class="inp" id="dShow"><option value="">Hepsi</option><option value="free"' + (ST.show === 'free' ? ' selected' : '') + '>Kimsenin ilgilenmedikleri</option><option value="mine"' + (ST.show === 'mine' ? ' selected' : '') + '>Benim ilgilendiklerim</option><option value="taken"' + (ST.show === 'taken' ? ' selected' : '') + '>Başkasının ilgilendikleri</option></select></label>' +
      '</div><div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="btn sec" id="dClr">Temizle</button><button class="btn" id="dGo">🔎 Fırsatları getir</button></div></div>' +
      '<div id="dCity" class="chips" style="margin-bottom:10px"></div><p class="mut" id="dc" style="margin:0 0 10px"></p><div class="grid" id="dg" style="grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px"></div>';
    const $ = id => view.querySelector('#' + id);
    const opt = (list, v, blank) => '<option value="">' + blank + '</option>' + list.map(x => { const n = typeof x === 'object' ? x.name : x; return '<option' + (n === v ? ' selected' : '') + '>' + esc(n) + '</option>' }).join('');
    (async () => { $('dB').innerHTML = opt(await get('/api/site/brands'), F.brand, 'Tümü'); if (F.brand) { $('dS').innerHTML = opt(await get('/api/site/models?brand=' + encodeURIComponent(F.brand)), F.serie, 'Tümü'); if (F.serie) $('dM').innerHTML = opt(await get('/api/site/versions?brand=' + encodeURIComponent(F.brand) + '&model=' + encodeURIComponent(F.serie)), F.model, 'Tümü') } })();
    $('dB').onchange = async e => { F.brand = e.target.value; F.serie = F.model = ''; $('dS').innerHTML = opt(F.brand ? await get('/api/site/models?brand=' + encodeURIComponent(F.brand)) : [], '', 'Tümü'); $('dM').innerHTML = opt([], '', 'Tümü') };
    $('dS').onchange = async e => { F.serie = e.target.value; F.model = ''; $('dM').innerHTML = opt(F.serie ? await get('/api/site/versions?brand=' + encodeURIComponent(F.brand) + '&model=' + encodeURIComponent(F.serie)) : [], '', 'Tümü') };
    $('dM').onchange = e => { F.model = e.target.value };
    view.querySelectorAll('[data-dk]').forEach(x => x.addEventListener('change', () => { const k = x.dataset.dk; F[k] = k === 'all' || k === 'noHeavy' ? !!x.value : x.value }));
    $('dShow').onchange = e => { ST.show = e.target.value; draw() };
    const chips = () => { $('dCity').innerHTML = F.cities.map(c => '<button class="chip on" data-dcity="' + esc(c) + '">' + esc(c) + ' ✕</button>').join(''); $('dCity').querySelectorAll('[data-dcity]').forEach(b => b.onclick = () => { F.cities = F.cities.filter(x => x !== b.dataset.dcity); chips() }) }; chips();
    get('/api/site/cities').then(cl => { $('dIl').innerHTML = '<option value="">İl ekle…</option>' + cl.map(c => '<option>' + esc(c) + '</option>').join('') });
    $('dIl').onchange = e => { const c = e.target.value; if (c && !F.cities.includes(c)) { F.cities.push(c); chips() } e.target.value = '' };
    $('dClr').onclick = () => { ST.f = { all: false, order: 'opp', days: '15', noHeavy: true, cities: [] }; ST.res = null; render(view) };

    const card = d => {
      const c = ST.claims[d.no] || ST.claims[d.url], mine = c && c.by === ST.me, other = c && !mine;
      const img = '/api/deals/img?' + (d.img ? 'i=' + encodeURIComponent(d.img) : 'u=' + encodeURIComponent(d.url || ''));
      return '<div class="card pad" data-no="' + esc(d.no) + '" style="display:flex;flex-direction:column;gap:8px;position:relative;' + (other ? 'opacity:.72;' : '') + (c ? 'outline:3px solid ' + (mine ? '#16a34a' : '#ea580c') + ';outline-offset:-3px;' : '') + '">' +
        '<div style="margin:-18px -18px 2px;height:170px;border-radius:14px 14px 0 0;overflow:hidden;background:linear-gradient(135deg,#eef2f7,#e2e8f0);display:flex;align-items:center;justify-content:center;color:#94a3b8;font-size:13px;position:relative"><span>' + esc(d.brand + ' ' + d.serie) + '</span><img loading="lazy" alt="" src="' + img + '" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="this.remove()" onload="if(!this.naturalWidth)this.remove()">' +
        (c ? '<div style="position:absolute;left:0;right:0;top:0;padding:9px 12px;background:' + (mine ? 'rgba(22,163,74,.94)' : 'rgba(234,88,12,.95)') + ';color:#fff;font-weight:800;font-size:14px;text-align:left">' + (mine ? '✅ Sen ilgileniyorsun' : '✋ ' + esc(c.by) + ' ilgileniyor') + (c.called ? ' · aradı' : '') + '<br><small style="font-weight:600;opacity:.9">' + ago(c.at) + '</small></div>' : '') + '</div>' +
        '<div class="row" style="justify-content:space-between">' + (d.opp < 0 ? '<span class="st" style="--c:#0b7a43">%' + Math.abs(Math.round(d.opp)) + ' fırsat</span>' : '<span class="st" style="--c:#64748b">Piyasa fiyatı</span>') + '<small class="mut">' + esc(String(d.date || '').slice(0, 10)) + ' · ' + esc(d.src) + '</small></div>' +
        '<div><b style="font-size:15px">' + esc([d.year, d.brand, d.serie].join(' ')) + '</b><br><small class="mut">' + esc(d.model) + '</small></div>' +
        '<div class="mut" style="font-size:13px">' + num(d.km) + ' km · ' + esc([d.fuel, d.gear].filter(Boolean).join(' · ')) + '<br>' + esc([d.city, d.district].filter(Boolean).join(' / ')) + (d.color ? ' · ' + esc(d.color) : '') + '<br>' + esc(d.seller || '') + (d.sellerName ? ' · ' + esc(d.sellerName) : '') + '<br>' + (d.heavy ? '<b style="color:#be123c">Ağır hasarlı</b> · ' : '') + 'Boya ' + (d.paint + d.local) + ' · Değişen ' + d.changed + (d.plate ? ' · ' + esc(d.plate) : '') + '</div>' +
        '<div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><span class="price" style="font-size:20px">' + tl(d.price) + '</span>' + (d.market ? '<small class="mut">piyasa ~' + tl(d.market) + '</small>' : '') + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:auto">' +
        (/^https?:\/\//.test(d.url || '') ? '<a class="btn sm sec" href="' + esc(d.url) + '" target="_blank" rel="noopener" style="text-decoration:none">İlana git ›</a>' : '') +
        (other ? '<button class="btn sm sec" disabled title="' + esc(c.by) + ' ilgileniyor">📞 ' + esc(c.by) + ' arıyor</button>' + (ST.admin ? '<button class="btn sm sec" data-rel>Kilidi kaldır</button>' : '') :
          (d.phone ? '<a class="btn sm" data-call href="tel:' + esc(String(d.phone).replace(/[^\d+]/g, '')) + '" style="text-decoration:none">📞 Ara</a>' : '') +
          (mine ? '<button class="btn sm sec" data-rel>Bırak</button>' : '<button class="btn sm" data-claim style="background:#ea580c">✋ İlgileniyorum</button>')) +
        '</div></div>';
    };
    const draw = () => {
      if (!ST.res) { $('dc').textContent = 'Filtreleri seçip "Fırsatları getir"e bas.'; $('dg').innerHTML = ''; return }
      const cl = x => ST.claims[x.no] || ST.claims[x.url];
      let L = ST.res;
      if (ST.show === 'free') L = L.filter(x => !cl(x)); else if (ST.show === 'mine') L = L.filter(x => cl(x) && cl(x).by === ST.me); else if (ST.show === 'taken') L = L.filter(x => cl(x) && cl(x).by !== ST.me);
      const nC = ST.res.filter(cl).length, D = ST.dbg || {};
      $('dc').textContent = (D.raw != null ? 'API’den ' + D.raw + ' ilan geldi' + (D.total ? ' (toplam ' + D.total + ')' : '') + ', filtreden ' + ST.res.length + ' geçti' : ST.res.length + ' ilan') + (F.cities.length ? ' · ' + F.cities.join(', ') : '') + (nC ? ' · ' + nC + ' araçla ekipten biri ilgileniyor' : '') + (ST.show ? ' · gösterilen ' + L.length : '');
      $('dg').innerHTML = L.map(card).join('') || '<div class="card pad"><p class="mut" style="margin:0">Bu filtrede ilan bulunamadı.</p></div>';
    };
    const findD = el => { const no = el.closest('[data-no]').dataset.no; return ST.res.find(x => String(x.no) === no) };
    const claim = async (d, extra) => { try { const r = await post('/api/deals/claim', Object.assign({ no: d.no || d.url, car: [d.year, d.brand, d.serie, d.model].join(' '), url: d.url }, extra || {})); ST.claims = r.claims || ST.claims; draw(); return true } catch (e) { if (e.data && e.data.claims) ST.claims = e.data.claims; draw(); toast(e.message); return false } };
    $('dg').addEventListener('click', async e => {
      const t = e.target;
      if (t.closest('[data-claim]')) { const d = findD(t); if (await claim(d)) toast('Bu araç artık senin üzerinde, ekip görüyor'); return }
      if (t.closest('[data-rel]')) { const d = findD(t); try { const r = await post('/api/deals/claim', { no: d.no || d.url, off: 1 }); ST.claims = r.claims; draw(); toast('Kilit kaldırıldı') } catch (x) { toast(x.message) } return }
      if (t.closest('[data-call]')) { const d = findD(t); const c = ST.claims[d.no]; if (c && c.by !== ST.me) { e.preventDefault(); toast(c.by + ' bu satıcıyı arıyor'); return } claim(d, { called: 1 }) }
    });
    $('dGo').onclick = async () => {
      const b = $('dGo'); b.disabled = true; b.textContent = 'Getiriliyor…'; $('dc').textContent = 'İlanlar alınıyor…';
      try { const r = await post('/api/deals', Object.assign({}, F, { noHeavy: !!F.noHeavy, all: !!F.all, cities: F.cities })); ST.res = r.items || []; ST.dbg = r.dbg || {}; ST.claims = r.claims || {}; ST.me = r.me || ''; ST.admin = !!r.admin; draw() }
      catch (e) { $('dc').textContent = e.message || 'Alınamadı' } finally { b.disabled = false; b.textContent = '🔎 Fırsatları getir' }
    };
    clearInterval(TIMER);
    TIMER = setInterval(async () => { if (!document.body.contains(view.querySelector('#dg'))) { clearInterval(TIMER); return } if (document.hidden || !ST.res) return; try { const r = await fetch('/api/deals/claims', { credentials: 'same-origin' }); if (r.ok) { const j = await r.json(); const ch = JSON.stringify(j.claims) !== JSON.stringify(ST.claims); ST.claims = j.claims || {}; ST.me = j.me || ST.me; if (ch) draw() } } catch (e) {} }, 15000);
    draw(); if (!ST.res) $('dGo').click();
  }
  window.HFDeals = { render };
})();
