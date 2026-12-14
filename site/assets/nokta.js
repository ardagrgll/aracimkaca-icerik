/* aracımkaça · Nokta fırsatlar (yönetim + çalışan panelleri)
   noktafiyat Pro'nun bulduğu fırsat ilanları ve fiyatı düşenler, noktafiyat temasında.
   Kartta "Tek tıkla mesaj": isim + araç bilgisiyle fotoğraf isteyen fırsat mesajı şirket WhatsApp'ından gider
   (şablon Meta onayındayken personelin kendi WhatsApp'ında hazır mesaj olarak açılır). */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => (Math.round(+n || 0)).toLocaleString('tr-TR');
  const tl = n => num(n) + ' TL';
  const toast = m => { if (window.toast) return window.toast(m); const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600) };
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.round(m / 60) + ' sa önce' : Math.round(m / 1440) + ' gün önce' };
  const LS = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };
  const S = { tab: 'firsat', seller: LS.get('nk_seller') || 'owner', sort: 'new', q: '', hide: LS.get('nk_hide') === '1', data: null, busy: false, seen: {}, ph: {} };
  S.seen.firsat = +LS.get('nk_seen_firsat') || Date.now() - 3 * 36e5; S.seen.dusen = +LS.get('nk_seen_dusen') || Date.now() - 3 * 36e5;
  let TIMER = null, VIEW = null, LOADT = 0;
  const api = async (u, b) => { const r = await fetch(u, b ? { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { credentials: 'same-origin', cache: 'no-store' }); let j = {}; try { j = await r.json() } catch (e) {} if (r.status === 401) { location.href = '/giris/'; throw new Error('Giriş gerekli') } if (!r.ok) throw new Error(j.error || ('Hata ' + r.status)); return j };

  const CSS = `
  .nk{--bg:#0e1013;--card:#16191e;--line:#262a31;--tx:#f2f1ec;--mu:#8b8f97;--li:#c6f432;--rd:#ff6b5e;background:var(--bg);color:var(--tx);border-radius:18px;padding:22px;font-family:Inter,'Inter Display',system-ui,sans-serif;min-height:70vh}
  .nk *{box-sizing:border-box}.nk a{color:inherit}
  .nk-top{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:18px}
  .nk-wm{font-weight:800;font-size:22px;letter-spacing:-.02em;display:flex;align-items:baseline}.nk-wm i{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--li);margin:0 2px}
  .nk-tt{flex:1;min-width:200px}.nk-tt h1{margin:0;font-size:20px;font-weight:800;letter-spacing:-.01em;color:var(--tx)}.nk-tt p{margin:2px 0 0;color:var(--mu);font-size:13px}
  .nk-rf{background:var(--li);color:#0e1013;border:0;border-radius:12px;padding:11px 16px;font-weight:800;font-size:14px;cursor:pointer;display:flex;align-items:center;gap:8px;font-family:inherit}
  .nk-rf:disabled{opacity:.6;cursor:wait}.nk-rf b{background:#0e1013;color:var(--li);border-radius:20px;padding:1px 8px;font-size:12px}
  .nk-tabs{display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap}
  .nk-tab{background:transparent;border:1px solid var(--line);color:var(--mu);border-radius:30px;padding:8px 15px;font-weight:700;font-size:14px;cursor:pointer;font-family:inherit}
  .nk-tab.on{background:var(--tx);color:#0e1013;border-color:var(--tx)}.nk-tab span{opacity:.65;font-weight:600;margin-left:4px}
  .nk-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:12px}
  .nk-f select,.nk-f input[type=search]{background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:9px 11px;font-size:13.5px;font-family:inherit;outline:none}
  .nk-f input[type=search]{min-width:200px;flex:1;max-width:320px}.nk-f label.ck{display:flex;align-items:center;gap:6px;color:var(--mu);font-size:13px;cursor:pointer}
  .nk-note{background:#1b1f15;border:1px solid #3a4a12;color:#dff59a;border-radius:12px;padding:10px 13px;font-size:13px;margin-bottom:12px;line-height:1.45}
  .nk-note.bad{background:#2a1513;border-color:#5a2420;color:#ffb4ab}
  .nk-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:12px}
  .nk-c{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
  .nk-c.done{opacity:.62}.nk-im{position:relative;aspect-ratio:16/10;background:#1d2127 center/cover no-repeat}
  .nk-im .b{position:absolute;top:9px;left:9px;display:flex;gap:5px;flex-wrap:wrap}
  .nk-bd{font-size:11.5px;font-weight:800;border-radius:7px;padding:3px 7px;background:rgba(14,16,19,.82);color:var(--tx)}
  .nk-bd.new{background:var(--li);color:#0e1013}.nk-bd.dr{background:var(--rd);color:#fff}
  .nk-im .t{position:absolute;right:9px;bottom:9px}
  .nk-b{padding:12px 13px 13px;display:flex;flex-direction:column;gap:8px;flex:1}
  .nk-n{font-weight:800;font-size:15.5px;line-height:1.25}.nk-n small{display:block;color:var(--mu);font-weight:500;font-size:12.5px;margin-top:2px}
  .nk-dm{color:var(--mu);font-size:12px}
  .nk-pr{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .nk-pb{background:#0f1215;border:1px solid var(--line);border-radius:11px;padding:8px 10px}
  .nk-pb small{display:block;color:var(--mu);font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.04em}
  .nk-pb b{font-size:16.5px;font-weight:800;letter-spacing:-.01em}.nk-pb.li{border-color:#4f6316}.nk-pb.li b{color:var(--li)}
  .nk-rm{font-size:12.5px;font-weight:700}.nk-rm.up{color:var(--li)}.nk-rm.dn{color:var(--rd)}
  .nk-drop{font-size:12.5px;color:var(--tx)}.nk-drop s{color:var(--mu)}
  .nk-st{font-size:12px;font-weight:700;color:#9fc3ff}
  .nk-ac{display:flex;gap:6px;margin-top:auto}
  .nk-bt{border:1px solid var(--line);background:transparent;color:var(--tx);border-radius:10px;padding:9px 10px;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:5px}
  .nk-bt.go{flex:1;background:var(--li);color:#0e1013;border-color:var(--li)}.nk-bt:disabled{opacity:.55;cursor:wait}
  .nk-ph{display:flex;gap:6px}.nk-ph input{flex:1;min-width:0;background:#0f1215;border:1px solid #4f6316;color:var(--tx);border-radius:10px;padding:8px 10px;font-size:13.5px;font-family:inherit}
  .nk-au{background:#16191e;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:12px}.nk-au h3{margin:0;font-size:15px;font-weight:800;color:var(--tx);display:flex;align-items:center;gap:10px;flex-wrap:wrap}.nk-au p{margin:4px 0 0;color:var(--mu);font-size:12.5px;line-height:1.45}.nk-au ul{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px;max-height:180px;overflow:auto}.nk-au li{padding:4px 0;border-top:1px solid var(--line);display:flex;gap:8px}.nk-au li b{color:var(--tx)}.nk-au li span{color:var(--mu)}.nk-sw{margin-left:auto;background:#262a31;color:var(--tx);border:0;border-radius:20px;padding:7px 14px;font-weight:800;cursor:pointer;font-family:inherit}.nk-sw.on{background:var(--li);color:#0e1013}
  .nk-cf{margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:13px}.nk-cf>b{color:var(--tx)}.nk-cr{display:flex;flex-wrap:wrap;gap:8px 14px;margin:8px 0}.nk-cf label.ck{display:flex;align-items:center;gap:6px;color:var(--tx);cursor:pointer}.nk-ci{display:flex;flex-direction:column;gap:3px;color:var(--mu);font-size:11.5px}.nk-ci input{width:130px;box-sizing:border-box;background:#0f1215;border:1px solid var(--line);color:var(--tx);border-radius:9px;padding:7px 9px;font-family:inherit;font-size:13px}
  .nk-em{color:var(--mu);text-align:center;padding:50px 10px}
  .nk-more{color:var(--mu);font-size:12.5px;margin-top:12px;text-align:center}
  .nk-attr{color:var(--mu);font-size:11.5px;margin-top:14px}
  @media(max-width:600px){.nk{padding:14px;border-radius:14px}.nk-g{grid-template-columns:1fr}}`;

  const qs = () => '/api/nokta?tab=' + S.tab + '&seller=' + S.seller + '&sort=' + S.sort + '&q=' + encodeURIComponent(S.q) + (S.hide ? '&hide=1' : '');
  async function load(quiet) {
    if (!quiet) { const g = VIEW && VIEW.querySelector('#nkG'); if (g && !S.data) g.innerHTML = '<div class="nk-em">Fırsatlar noktafiyat\'tan alınıyor…</div>' }
    try { S.data = await api(qs()); LOADT = Date.now(); draw(); auto() } catch (e) { const g = VIEW && VIEW.querySelector('#nkG'); if (g) g.innerHTML = '<div class="nk-em">' + esc(e.message) + '</div>' }
  }
  async function poll() {
    if (!VIEW || !document.body.contains(VIEW.querySelector('.nk'))) { clearInterval(TIMER); return }
    if (document.hidden || S.busy) return;
    try { const j = await api('/api/nokta?tab=' + S.tab + '&seller=' + S.seller + '&since=' + S.seen[S.tab] + '&q=__yok__'); const b = VIEW.querySelector('#nkRf'); if (b) b.innerHTML = '↻ Yeni fırsatları getir' + (j.fresh ? ' <b>' + j.fresh + ' yeni</b>' : '') } catch (e) {}
  }

  function card(x) {
    const isNew = (S.tab === 'dusen' ? (x.lastDrop || x.first) : x.first) > S.seen[S.tab];
    const img = x.img ? '/api/deals/img?i=' + encodeURIComponent(x.img) : '';
    const dmg = [x.changed ? x.changed + ' değişen' : '', x.paint ? x.paint + ' boyalı' : '', x.local ? x.local + ' lokal' : '', x.tramer ? 'tramer ' + tl(x.tramer) : (x.tramer === 0 ? 'tramersiz' : '')].filter(Boolean).join(' · ') || 'hasar bilgisi yok';
    const room = x.room >= 0 ? '<span class="nk-rm up">▲ Devir fiyatımızın ' + tl(x.room) + ' altında</span>' : '<span class="nk-rm dn">▼ Devir fiyatımızın ' + tl(-x.room) + ' üstünde</span>';
    const done = x.st && x.st !== 'yeni';
    const stTxt = { mesaj: '💬 Mesaj atıldı', ilgileniyor: '🤝 İlgileniyor', ilgilenmiyor: '✕ İlgilenilmiyor', talep: '✓ Dataya dönüştü' }[x.st];
    return '<div class="nk-c' + (done ? ' done' : '') + '" data-k="' + esc(x.key) + '">' +
      '<div class="nk-im"' + (img ? ' style="background-image:url(\'' + esc(img) + '\')"' : '') + '><div class="b">' + (isNew ? '<span class="nk-bd new">YENİ</span>' : '') + (S.tab === 'dusen' && x.dropPct ? '<span class="nk-bd dr">−%' + Math.round(x.dropPct * 100) + '</span>' : '') + '<span class="nk-bd">' + esc(x.src) + '</span>' + (x.seller === 'owner' ? '<span class="nk-bd">Bireysel</span>' : x.seller === 'dealer' ? '<span class="nk-bd">Galeri</span>' : '') + '</div>' +
      '<span class="nk-bd t">' + esc(ago(S.tab === 'dusen' ? (x.lastDrop || x.first) : x.first)) + '</span></div>' +
      '<div class="nk-b"><div class="nk-n">' + esc([x.year, x.car].filter(Boolean).join(' ')) + '<small>' + esc([x.variant, x.gear, x.fuel].filter(Boolean).join(' · ')) + '</small></div>' +
      '<div class="nk-dm">' + num(x.km) + ' km · ' + esc(x.city || '-') + ' · ' + esc(dmg) + '</div>' +
      (x.desc ? '<div class="nk-dm" style="color:#d9dbc9">📝 ' + esc(x.desc) + '</div>' : '') + (S.tab === 'dusen' && x.firstPrice ? '<div class="nk-drop"><s>' + tl(x.firstPrice) + '</s> → <b>' + tl(x.price) + '</b> · ' + (x.drops || 1) + ' kez düştü' + (x.days ? ' · ' + x.days + ' gündür ilanda' : '') + '</div>' : '') +
      '<div class="nk-pr"><div class="nk-pb"><small>İlan fiyatı</small><b>' + tl(x.price) + '</b></div><div class="nk-pb li"><small>Net alım</small><b>' + (x.netBuy ? tl(x.netBuy) : '—') + '</b></div></div>' +
      '<div class="nk-dm">Piyasa ' + (x.market ? tl(x.market) : '—') + ' · Devir ' + (x.devir ? tl(x.devir) : '—') + (x.kom ? ' · komisyon ' + tl(x.kom) : '') + '</div>' + (x.devir ? room : '') +
      (done ? '<div class="nk-st">' + (stTxt || esc(x.st)) + (x.who ? ' · ' + esc(x.who) : '') + '</div>' : '') +
      (S.ph[x.key] ? '<div class="nk-ph"><input inputmode="tel" placeholder="05xx xxx xx xx" data-phi><button class="nk-bt go" data-phs>Gönder</button></div><div class="nk-dm">Bu ilanda numara yok. <a href="' + esc(x.url) + '" target="_blank" rel="noopener"><b>İlanda numarayı gör ↗</b></a> ve buraya yaz.</div>' : '') +
      '<div class="nk-ac"><button class="nk-bt go" data-send' + (x.st === 'mesaj' ? ' title="Tekrar gönder"' : '') + '>💬 ' + (x.st === 'mesaj' ? 'Tekrar mesaj' : 'Tek tıkla mesaj') + '</button><a class="nk-bt" href="' + esc(x.url) + '" target="_blank" rel="noopener">İlan ↗</a>' + (done ? '' : '<button class="nk-bt" data-hide title="İlgilenmiyoruz">✕</button>') + '</div></div></div>';
  }

  // Pro net alım: listedeki tahmin yerine noktafiyat Pro sayfasındaki rakamı getir (görünen kartlar için)
  let PIO = null; const PQ = []; let PRUN = 0;
  function proPump() {
    while (PRUN < 3 && PQ.length) {
      const k = PQ.shift(); PRUN++;
      api('/api/nokta/pro?k=' + encodeURIComponent(k)).then(r => {
        if (!r || !r.pro || !S.data) return;
        const x = (S.data.items || []).find(i => i.key === k); if (!x) return;
        Object.assign(x, { netBuy: r.netBuy, devir: r.devir, room: r.room, price: r.price, pro: 1, listNet: r.listNet });
        const el = VIEW && VIEW.querySelector('.nk-c[data-k="' + CSS.escape(k) + '"]'); if (el) el.outerHTML = card(x);
      }).catch(() => {}).finally(() => { PRUN--; proPump() });
    }
  }
  function proWatch() {
    if (PIO) PIO.disconnect();
    if (!('IntersectionObserver' in window)) return;
    PIO = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; PIO.unobserve(e.target); const k = e.target.dataset.k, x = S.data && (S.data.items || []).find(i => i.key === k); if (x && !x.pro && !PQ.includes(k)) { PQ.push(k); proPump() } }), { rootMargin: '300px' });
    VIEW.querySelectorAll('.nk-c[data-k]').forEach(el => PIO.observe(el));
  }

  function draw() {
    if (!VIEW) return; const d = S.data || {}; const c = d.counts || {};
    VIEW.querySelector('#nkTf').innerHTML = 'Fırsatlar<span>' + num(c.firsat || 0) + '</span>';
    VIEW.querySelector('#nkTd').innerHTML = 'Fiyatı düşenler<span>' + num(c.dusen || 0) + '</span>';
    VIEW.querySelector('#nkSub').textContent = d.t ? 'noktafiyat Pro taraması · güncellendi ' + ago(d.t) + (d.sweep && d.sweep.running ? ' · tarama sürüyor (%' + Math.round((d.sweep.done || 0) / (d.sweep.total || 1) * 100) + ')' : '') : 'noktafiyat Pro taraması';
    const w = d.wa || {}; let note = '';
    if (d.err) note = '<div class="nk-note bad">noktafiyat\'a ulaşılamadı: ' + esc(d.err) + '</div>';
    if (w.st !== 'APPROVED') note += '<div class="nk-note">' + (w.st === 'REJECTED' ? 'Fırsat mesajı şablonu Meta tarafından reddedildi' + (w.why ? ' (' + esc(w.why) + ')' : '') + '.' : w.err ? 'Fırsat şablonu Meta\'ya gönderilemedi: ' + esc(w.err) + '.' : 'Fırsat mesajı şablonu Meta onayında.') + ' Onaylanana kadar <b>Tek tıkla mesaj</b> şirket WhatsApp\'ından kısa bir merhaba mesajı atar ve sohbet panelde açılır; satıcı cevap verince sohbetteki <b>📷 Fotoğraf isteme mesajını yaz</b> butonuyla devam edersin. Onaydan sonra fotoğraf isteyen mesajın tamamı tek tıkla gider.</div>';
    VIEW.querySelector('#nkNote').innerHTML = note;
    const L = d.items || [];
    VIEW.querySelector('#nkG').innerHTML = L.length ? L.map(card).join('') : '<div class="nk-em" style="grid-column:1/-1">' + (S.q ? 'Aramaya uygun ilan yok.' : 'Şu an listede ilan yok.') + '</div>';
    proWatch();
    VIEW.querySelector('#nkMore').textContent = d.total > L.length ? 'En üstteki ' + L.length + ' ilan gösteriliyor (toplam ' + num(d.total) + '). Daraltmak için ara ya da sıralamayı değiştir.' : '';
  }

  function cfgForm(c) {
    const ck = (id, v, t) => '<label class="ck"><input type="checkbox" data-c="' + id + '"' + (v ? ' checked' : '') + '> ' + t + '</label>';
    const nm = (id, v, t, ph) => '<label class="nk-ci">' + t + '<input type="number" data-c="' + id + '" value="' + (v || '') + '" placeholder="' + (ph || '') + '"></label>';
    return '<div class="nk-cf"><b>Seçim ayarları</b><div class="nk-cr">' + ck('agir', c.agir, 'Ağır hasarlı / pert / şasi-direk işlemlileri atla') + ck('ticari', c.ticari, 'Ticari araçları atla') + ck('noCap', c.noCap, 'Günlük mesaj sınırı yok') + '</div><div class="nk-cr">' +
      nm('y1', c.y1, 'En düşük yıl', '2005') + nm('kmMax', c.kmMax, 'En fazla km', '250000') + nm('maxChanged', c.maxChanged, 'En fazla değişen', '3') + nm('pMin', c.pMin, 'En düşük fiyat', 'yok') + nm('pMax', c.pMax, 'En yüksek fiyat', 'yok') + nm('hours', c.hours, 'Son kaç saatlik ilan', '48') + '<label class="nk-ci">Başlangıç saati<input type="number" data-c="hFrom" value="' + (c.hFrom == null ? 9 : c.hFrom) + '"></label><label class="nk-ci">Bitiş saati<input type="number" data-c="hTo" value="' + (c.hTo == null ? 22 : c.hTo) + '"></label>' +
      '</div><label class="nk-ci" style="width:100%">Yalnızca bu şehirler (virgülle; boş bırakırsan tüm Türkiye)<input type="text" data-c="cities" value="' + esc(c.cities || '') + '" style="width:100%"></label><button class="nk-bt go" id="nkCfS" style="flex:none;padding:8px 14px">Ayarları kaydet</button></div>';
  }
  async function auto() {
    const el = VIEW && VIEW.querySelector('#nkAuto'); if (!el || !S.data || !S.data.admin) return;
    let a; try { a = await api('/api/nokta/auto') } catch (e) { return }
    const hm = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    el.innerHTML = '<div class="nk-au"><h3>🤖 Otomatik fırsat mesajı <button class="nk-sw' + (a.on ? ' on' : '') + '" id="nkAuSw">' + (a.on ? 'Açık' : 'Kapalı') + '</button></h3><p>Açıkken her gün ' + a.win.from + ':00–' + a.win.to + ':00 arası, yaklaşık ' + a.win.gapMin + ' dakikada bir, işimize en uygun ilana şirket WhatsApp\'ından mesaj atar: bireysel satıcı, ilan fiyatı devir fiyatımıza yakın ya da altında, piyasanın aşırı altında (yem) olmayan; diğer kriterler aşağıdaki ayarlardan. ' + (a.win.noCap ? 'Günlük sınır kapalı.' : 'Günlük ilan mesajı sınırı geçerli.') + ' Cevap verenler WhatsApp → Fırsat data\'ya düşer.</p>' + cfgForm(a.cfg || {}) +
      (a.log.length ? '<ul>' + a.log.map(x => '<li><span>' + hm(x.t) + '</span><b>' + esc(x.car) + '</b><span>' + (x.price ? tl(x.price) + (x.netBuy ? ' · net alım ' + tl(x.netBuy) : '') + ' · ' : '') + esc(x.res) + '</span></li>').join('') + '</ul>' : '') +
      (a.next.length ? '<p style="margin-top:8px"><b style="color:#f2f1ec">Sıradaki adaylar:</b> ' + a.next.slice(0, 8).map(x => esc(x.car) + ' (' + tl(x.price) + ')').join(' · ') + '</p>' : '<p style="margin-top:8px">Şu an kriterlere uyan yeni ilan yok.</p>') + '</div>';
    el.querySelector('#nkCfS').onclick = async () => { const c = {}; el.querySelectorAll('[data-c]').forEach(i => c[i.dataset.c] = i.type === 'checkbox' ? i.checked : i.value); if (c.maxChanged === '') c.maxChanged = 3; try { await api('/api/nokta/auto', { cfg: c }); toast('Seçim ayarları kaydedildi'); auto() } catch (e) { toast(e.message) } };
    el.querySelector('#nkAuSw').onclick = async () => { if (!a.on && !confirm('Otomatik mesaj açılsın mı? Gün içinde uygun ilanlara şirket WhatsApp\'ından kendiliğinden mesaj atılacak.')) return; try { await api('/api/nokta/auto', { on: !a.on }); toast(!a.on ? 'Otomatik mesaj açıldı' : 'Otomatik mesaj kapatıldı'); auto() } catch (e) { toast(e.message) } };
  }
  async function send(k, phone) {
    const el = VIEW.querySelector('[data-k="' + CSS_ESC(k) + '"]'); const btn = el && (el.querySelector('[data-phs]') || el.querySelector('[data-send]'));
    if (btn) { btn.disabled = true; btn.textContent = 'Gönderiliyor…' }
    try {
      const r = await api('/api/nokta/send', Object.assign({ key: k }, phone ? { phone } : {}));
      if (r.needPhone) { S.ph[k] = 1; draw(); const i = VIEW.querySelector('[data-k="' + CSS_ESC(k) + '"] [data-phi]'); if (i) i.focus(); toast('Bu ilanda numara yok, ilandan bakıp yaz'); return }
      delete S.ph[k];
      const x = (S.data.items || []).find(i => i.key === k);
      if (r.sent) { toast('✓ Şirket WhatsApp\'ından ' + (r.short ? 'merhaba mesajı' : 'fırsat mesajı') + ' gönderildi'); if (x) { x.st = 'mesaj'; x.who = S.data.me } draw() }
      else toast('Şablon henüz onaylı değil; sohbet panelde açıldı');
      if (typeof window.go === 'function') setTimeout(() => window.go('wa:' + r.lid), 600);
    } catch (e) { toast(e.message); draw() }
  }
  const CSS_ESC = s => window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/"/g, '\\"');

  function render(view) {
    VIEW = view;
    view.innerHTML = '<style>' + CSS + '</style><div class="nk"><div class="nk-top"><div class="nk-wm">nokta<i></i>fiyat</div><div class="nk-tt"><h1>Nokta fırsatlar</h1><p id="nkSub">noktafiyat Pro taraması</p></div><button class="nk-rf" id="nkRf">↻ Yeni fırsatları getir</button></div>' +
      '<div class="nk-tabs"><button class="nk-tab' + (S.tab === 'firsat' ? ' on' : '') + '" data-tab="firsat" id="nkTf">Fırsatlar</button><button class="nk-tab' + (S.tab === 'dusen' ? ' on' : '') + '" data-tab="dusen" id="nkTd">Fiyatı düşenler</button></div>' +
      '<div class="nk-f"><select id="nkSel"><option value="owner">Bireysel satıcı</option><option value="dealer">Galeri</option><option value="all">Hepsi</option></select>' +
      '<select id="nkSort"></select><input type="search" id="nkQ" placeholder="Marka, model, şehir ara…" value="' + esc(S.q) + '"><label class="ck"><input type="checkbox" id="nkHide"' + (S.hide ? ' checked' : '') + '> Mesaj atılanları gizle</label></div>' +
      '<div id="nkNote"></div><div id="nkAuto"></div><div class="nk-g" id="nkG"></div><div class="nk-more" id="nkMore"></div><div class="nk-attr">Fiyatlar ve fırsatlar noktafiyat Pro\'dan gelir; ilan açıklamasındaki tramer vb. bilgiler fiyata dahildir. Net alım: aracı bu fiyattan alırsak komisyonla devredebiliriz.</div></div>';
    const sorts = () => { const o = S.tab === 'dusen' ? [['new', 'En son düşen'], ['drop', 'En çok düşen'], ['best', 'En iyi rakam'], ['cheap', 'En ucuz']] : [['new', 'En yeni'], ['best', 'En iyi rakam'], ['cheap', 'En ucuz']]; if (!o.some(x => x[0] === S.sort)) S.sort = 'new'; view.querySelector('#nkSort').innerHTML = o.map(x => '<option value="' + x[0] + '"' + (x[0] === S.sort ? ' selected' : '') + '>' + x[1] + '</option>').join('') };
    sorts(); view.querySelector('#nkSel').value = S.seller;
    view.querySelector('#nkSel').onchange = e => { S.seller = e.target.value; LS.set('nk_seller', S.seller); load() };
    view.querySelector('#nkSort').onchange = e => { S.sort = e.target.value; load() };
    view.querySelector('#nkHide').onchange = e => { S.hide = e.target.checked; LS.set('nk_hide', S.hide ? '1' : '0'); load() };
    let qt; view.querySelector('#nkQ').oninput = e => { clearTimeout(qt); qt = setTimeout(() => { S.q = e.target.value.trim(); load() }, 300) };
    view.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { if (S.tab === b.dataset.tab) return; S.seen[S.tab] = LOADT || Date.now(); LS.set('nk_seen_' + S.tab, S.seen[S.tab]); S.tab = b.dataset.tab; view.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x === b)); sorts(); S.data = null; load() });
    view.querySelector('#nkRf').onclick = async () => {
      const b = view.querySelector('#nkRf'); b.disabled = true; b.textContent = 'Getiriliyor…'; S.busy = true;
      const prev = S.seen[S.tab]; S.seen[S.tab] = LOADT || prev;
      try { const r = await api('/api/nokta/refresh', {}); if (r.err) toast(r.err); S.sort = 'new'; sorts(); await load(); LS.set('nk_seen_' + S.tab, S.seen[S.tab]); const n = (S.data.items || []).filter(x => (S.tab === 'dusen' ? (x.lastDrop || x.first) : x.first) > S.seen[S.tab]).length; toast(n ? n + ' yeni fırsat geldi' : 'Yeni fırsat yok, liste güncel'); }
      catch (e) { toast(e.message) } finally { S.busy = false; b.disabled = false; b.textContent = '↻ Yeni fırsatları getir' }
    };
    view.querySelector('.nk').addEventListener('click', async e => {
      const c = e.target.closest('[data-k]'); if (!c) return; const k = c.dataset.k;
      if (e.target.closest('[data-send]')) { const x = (S.data.items || []).find(i => i.key === k); if (x && x.st === 'mesaj' && !confirm('Bu ilana zaten mesaj atıldı. Tekrar açılsın mı?')) return; return send(k) }
      if (e.target.closest('[data-phs]')) { const v = (c.querySelector('[data-phi]') || {}).value || ''; if (v.replace(/\D/g, '').length < 10) return toast('Numarayı tam yaz (05xx xxx xx xx)'); return send(k, v) }
      if (e.target.closest('[data-hide]')) { try { await api('/api/nokta/hide', { key: k }); const x = (S.data.items || []).find(i => i.key === k); if (x) { x.st = 'ilgilenmiyor'; x.who = S.data.me } if (S.hide) S.data.items = S.data.items.filter(i => i.key !== k); draw(); toast('İlgilenilmiyor olarak işaretlendi') } catch (er) { toast(er.message) } }
    });
    view.querySelector('.nk').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-phi]')) { const c = e.target.closest('[data-k]'); send(c.dataset.k, e.target.value) } });
    S.data = null; load();
    clearInterval(TIMER); TIMER = setInterval(poll, 60000);
  }
  window.HFNokta = { render };
})();
