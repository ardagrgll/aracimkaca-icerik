/* aracımkaça — Fırsat data toplama (yönetim + çalışan paneli) */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tl = n => Math.round(+n || 0).toLocaleString('tr-TR') + ' TL';
  const km = n => Math.round(+n || 0).toLocaleString('tr-TR') + ' km';
  const j = async (u, o) => { const r = await fetch(u, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, o || {})); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Hata ' + r.status); return d };
  const toast = m => (window.toast ? window.toast(m) : alert(m));
  const ago = t => { if (!t) return ''; const m = Math.max(0, Math.round((Date.now() - t) / 6e4)); return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.round(m / 60) + ' sa önce' : Math.round(m / 1440) + ' gün önce' };
  const TABS = [['yeni', 'Yeni fırsatlar'], ['mesaj', 'Yazıldı'], ['ilgileniyor', 'Geri dönüş yaptı'], ['talep', 'Dataya dönüştü'], ['ilgilenmiyor', 'İlgilenmiyor'], ['gizle', 'Gizlenen']];
  const DEF_MSG = 'Merhaba, {kaynak}\'daki {arac} ilanınızı gördük. aracımkaça olarak aracınızla ilgileniyoruz; uygun görürseniz kısa sürede alım teklifi verebiliriz. Görüşmek ister misiniz?';
  let tab = 'yeni', D = null;
  const msgOf = d => { let t = DEF_MSG; try { t = localStorage.getItem('hf-ilanmsg') || DEF_MSG } catch (e) {} return t.replace('{kaynak}', d.src === 'Arabam' ? 'arabam.com' : 'sahibinden').replace('{arac}', [d.year, d.brand, d.serie].filter(Boolean).join(' ')) };
  const css = `<style id="ilfcss">
  .ilf-top{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px}.ilf-top h1{margin:0}.ilf-top p{margin:4px 0 0;color:#64748b;font-size:14px}
  .ilf-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}.ilf-st .c{background:#fff;border:1px solid #e6ebf3;border-radius:14px;padding:12px 14px}.ilf-st b{display:block;font-size:24px}.ilf-st small{color:#64748b}
  .ilf-tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}.ilf-tabs button{border:1px solid #e3e8f1;background:#fff;border-radius:99px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer}.ilf-tabs button.on{background:#0f172a;color:#fff;border-color:#0f172a}.ilf-tabs b{margin-left:4px;opacity:.7}
  .ilf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
  .ilf-c{background:#fff;border:1px solid #e6ebf3;border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
  .ilf-im{position:relative;aspect-ratio:16/10;background:#eef2f7 center/cover no-repeat}.ilf-sc{position:absolute;top:10px;left:10px;border-radius:12px;padding:5px 9px;font-weight:900;font-size:15px;color:#fff}.ilf-src{position:absolute;top:10px;right:10px;background:rgba(15,23,42,.8);color:#fff;border-radius:99px;padding:3px 9px;font-size:12px;font-weight:700}.ilf-own{position:absolute;bottom:10px;left:10px;background:#0f172a;color:#fff;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:800}.ilf-age{position:absolute;bottom:10px;right:10px;background:rgba(255,255,255,.92);border-radius:99px;padding:3px 9px;font-size:12px;font-weight:700;color:#334155}
  .ilf-b{padding:12px 14px;display:flex;flex-direction:column;gap:8px;flex:1}.ilf-t{font-weight:800;font-size:15.5px;line-height:1.3}.ilf-m{color:#64748b;font-size:13px}
  .ilf-p{display:flex;align-items:baseline;justify-content:space-between;gap:8px}.ilf-p b{font-size:21px}.ilf-f{border-radius:99px;padding:3px 9px;font-size:12.5px;font-weight:800}
  .ilf-nf{background:#f6f8fc;border-radius:12px;padding:8px 10px;font-size:13px;color:#334155;display:flex;justify-content:space-between;gap:6px}.ilf-nf span b{color:#0f172a}
  .ilf-tags{display:flex;gap:6px;flex-wrap:wrap}.ilf-tags span{background:#f1f5f9;border-radius:99px;padding:3px 8px;font-size:12px;font-weight:700;color:#475569}.ilf-tags .w{background:#fff7ed;color:#c2410c}
  .ilf-a{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.ilf-a a,.ilf-a button{border:0;border-radius:11px;padding:9px 11px;font:inherit;font-size:13.5px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:5px}
  .ilf-a .wa{background:#25d366;color:#fff;flex:1;justify-content:center}.ilf-a .tel{background:#1f5eff;color:#fff}.ilf-a .gh{background:#eef2f7;color:#334155}.ilf-a .ok{background:#dcfce7;color:#166534}.ilf-a .no{background:#fee2e2;color:#991b1b}.ilf-a .tp{background:#0f172a;color:#fff}
  .ilf-who{font-size:12px;color:#94a3b8}.ilf-set{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ilf-set .btn{white-space:nowrap}.ilf-set input{width:64px;border:1px solid #dbe3ef;border-radius:10px;padding:8px;font:inherit;font-weight:700;text-align:center}
  .ilf-note{background:#f0f7ff;border:1px solid #d6e6ff;color:#1e3a8a;border-radius:12px;padding:10px 12px;font-size:13px;margin-bottom:12px}
  </style>`;
  async function load(el) { D = await j('/api/ilanfr?st=' + tab); paint(el) }
  function card(d) {
    const sc = d.score, col = sc >= 85 ? '#16a34a' : sc >= 70 ? '#1f5eff' : sc >= 55 ? '#d97706' : '#64748b';
    const f = d.fark, fc = f <= 0 ? 'background:#dcfce7;color:#166534' : f <= 8 ? 'background:#e0ecff;color:#1d4ed8' : 'background:#fff7ed;color:#c2410c';
    const img = d.img ? '/api/deals/img?i=' + encodeURIComponent(d.img) : (d.url ? '/api/deals/img?u=' + encodeURIComponent(d.url) : '');
    const car = [d.year, d.brand, d.serie, d.model].filter(Boolean).join(' ');
    const dmg = [d.changed ? d.changed + ' değişen' : '', d.paint ? d.paint + ' boyalı' : '', d.local ? d.local + ' lokal' : ''].filter(Boolean);
    const ph = d.phone ? '90' + d.phone : '';
    let act = '';
    if (d.st === 'yeni' || d.st === 'gizle') act = (ph ? '<a class="wa" data-wa="' + esc(d.id) + '" href="https://wa.me/' + ph + '?text=' + encodeURIComponent(msgOf(d)) + '" target="_blank" rel="noopener">💬 WhatsApp\'tan yaz</a><a class="tel" data-tel="' + esc(d.id) + '" href="tel:+' + ph + '">📞</a>' : '<a class="wa" style="background:#64748b" href="' + esc(d.url) + '" target="_blank" rel="noopener">Numara yok · ilandan yaz</a>') + (D.admin ? '<button class="gh" data-st="gizle" data-id="' + esc(d.id) + '" title="Listeden kaldır">Gizle</button>' : '');
    else if (d.st === 'mesaj' || d.st === 'ilgileniyor') act = (d.st === 'mesaj' ? '<button class="ok" data-st="ilgileniyor" data-id="' + esc(d.id) + '">↩️ Geri dönüş yaptı</button>' : '') + '<button class="tp" data-tp="' + esc(d.id) + '">📥 Dataya dönüştür</button><button class="no" data-st="ilgilenmiyor" data-id="' + esc(d.id) + '">İlgilenmiyor</button>' + (ph ? '<a class="gh" href="https://wa.me/' + ph + '" target="_blank" rel="noopener">💬</a><a class="gh" href="tel:+' + ph + '">📞</a>' : '');
    else if (d.st === 'talep') act = '<a class="tp" href="#lead-' + esc(d.leadId || '') + '" data-lead="' + esc(d.leadId || '') + '">Data #' + esc(d.leadNo || '') + ' ›</a>';
    else act = '<button class="gh" data-st="yeni" data-id="' + esc(d.id) + '">Geri al</button>';
    return '<div class="ilf-c"><div class="ilf-im" style="background-image:url(\'' + esc(img) + '\')"><span class="ilf-sc" style="background:' + col + '">' + sc + '</span><span class="ilf-src">' + esc(d.src || 'ilan') + '</span><span class="ilf-age">' + esc(ago(d.t)) + '</span></div>' +
      '<div class="ilf-b"><div class="ilf-t">' + esc(car) + '</div><div class="ilf-m">' + km(d.km) + ' · ' + esc([d.fuel, d.gear].filter(Boolean).join(' / ')) + ' · ' + esc([d.city, d.district].filter(Boolean).join(', ')) + '</div>' +
      '<div class="ilf-p"><b>' + tl(d.price) + '</b><span class="ilf-f" style="' + fc + '">' + (f <= 0 ? 'alışın ' + Math.abs(f) + '% altında' : 'alışın ' + f + '% üstünde') + '</span></div>' +
      '<div class="ilf-nf"><span>' + (d.nf && d.nf.tahmini ? 'tahmini alış' : 'noktafiyat alış') + ' <b>' + tl(d.nf && d.nf.alim) + '</b></span><span>piyasa <b>' + tl(d.nf && d.nf.piyasa) + '</b></span></div>' +
      '<div class="ilf-tags">' + (dmg.length ? dmg.map(x => '<span>' + esc(x) + '</span>').join('') : '<span>Hasar kaydı yok</span>') + (d.seller ? '<span>' + esc(d.seller) + '</span>' : '') + (d.contacted ? '<span class="w">Bu satıcıya daha önce yazıldı</span>' : '') + '<a href="' + esc(d.url) + '" target="_blank" rel="noopener" style="font-size:12px;font-weight:700;color:#1f5eff;text-decoration:none;align-self:center">İlana git ›</a></div>' +
      '<div class="ilf-a">' + act + '</div>' + (d.who && d.st !== 'yeni' ? '<div class="ilf-who">' + esc(d.who) + ' · ' + esc(ago(d.stT)) + '</div>' : '') + '</div></div>';
  }
  function paint(el) {
    const s = D.status || {}, c = D.cnt || {}, cfg = s.cfg || {};
    el.innerHTML = css + '<div class="ilf-top"><div><h1>Fırsat data toplama</h1><p>sahibinden ve arabam\'a yeni düşen <b>bireysel</b> ilanlar · 2005 ve sonrası, 250.000 km altı · noktafiyat alışının en fazla %' + esc(cfg.pct) + ' üstü</p></div>' +
      '<div class="ilf-set">' + (D.admin ? '<label style="font-size:13px;font-weight:700;color:#475569">Eşik %<input id="ilPct" type="number" min="0" max="60" value="' + esc(cfg.pct) + '"></label>' : '') + '<button class="btn sec sm" id="ilMsg">✏️ Mesaj metni</button>' + (D.admin ? '<button class="btn sm" id="ilScan">' + (s.run ? 'Taranıyor…' : '🔄 Şimdi tara') + '</button>' : '') + '</div></div>' +
      '<div class="ilf-note">💡 <b>Nasıl çalışır:</b> "WhatsApp\'tan yaz"a basınca hazır mesaj kendi WhatsApp\'ınızda açılır, gönder\'e siz basarsınız; ilan <b>sizin adınıza ayrılır</b>, başka personel yazamaz. Satıcı geri dönerse <b>"Dataya dönüştür"</b>e basın: ilan bilgileriyle talep oluşur ve size atanır.</div>' +
      (D.admin && D.board && D.board.length ? '<div class="ilf-note" style="background:#f8fafc;border-color:#e2e8f0;color:#334155">👥 <b>Bugün kim ne yaptı:</b> ' + D.board.map(x => esc(x.who) + ' <b>' + x.n + '</b> ilan' + (x.t ? ' · ' + x.t + ' data' : '')).join(' &nbsp;·&nbsp; ') + '</div>' : '') +
      '<div class="ilf-st"><div class="c"><b>' + (D.today.bulunan || 0) + '</b><small>Bugün bulunan fırsat</small></div><div class="c"><b>' + (D.today.mesaj || 0) + '</b><small>' + (D.admin ? 'Bugün yazılan' : 'Bugün yazdığım') + '</small></div><div class="c"><b>' + (D.today.talep || 0) + '</b><small>' + (D.admin ? 'Bugün dataya dönen' : 'Bugün dataya dönüştürdüğüm') + '</small></div><div class="c"><b style="font-size:16px;margin-top:6px">' + (s.last ? esc(ago(s.last)) : 'henüz yok') + '</b><small>Son tarama · ' + (s.scanned || 0) + ' ilan, ' + (s.bireysel || 0) + ' bireysel' + (s.err ? ' · <span style="color:#dc2626">' + esc(s.err) + '</span>' : '') + (D.admin && s.nfFail ? ' · <span style="color:#d97706">noktafiyat ' + s.nfFail + ' araçta cevap vermedi' + (s.nfErr ? ': ' + esc(s.nfErr) : '') + '</span>' : '') + '</small></div></div>' +
      '<div class="ilf-tabs">' + TABS.filter(t => D.admin || t[0] !== 'gizle').map(t => '<button data-tab="' + t[0] + '" class="' + (t[0] === tab ? 'on' : '') + '">' + t[1] + '<b>' + (c[t[0]] || 0) + '</b></button>').join('') + '</div>' +
      (D.items.length ? '<div class="ilf-g">' + D.items.map(card).join('') + '</div>' : '<div class="empty" style="padding:40px;text-align:center;color:#64748b"><b>Bu bölümde ilan yok</b><br><small>' + (tab === 'yeni' ? 'Tarama her 15 dakikada bir çalışır (07:00–23:00).' : '') + '</small></div>');
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; load(el) });
    const setSt = async (id, st, silent) => { try { await j('/api/ilanfr/' + encodeURIComponent(id) + '/st', { method: 'POST', body: JSON.stringify({ st }) }); if (!silent) toast(st === 'gizle' ? 'Gizlendi' : 'Güncellendi'); load(el) } catch (e) { toast(e.message) } };
    // önce ilanı kendine ayır, sonra WhatsApp/aramayı aç (iki personel aynı kişiye yazmasın)
    const claimOpen = (a, id, tel) => a.addEventListener('click', async e => {
      e.preventDefault(); const href = a.href; const w = tel ? null : window.open('about:blank', '_blank');
      try { await j('/api/ilanfr/' + encodeURIComponent(id) + '/st', { method: 'POST', body: JSON.stringify({ st: 'mesaj' }) }); if (w) w.location.href = href; else location.href = href; load(el) }
      catch (x) { if (w) w.close(); toast(x.message); load(el) }
    });
    el.querySelectorAll('[data-wa]').forEach(a => claimOpen(a, a.dataset.wa, false));
    el.querySelectorAll('[data-tel]').forEach(a => claimOpen(a, a.dataset.tel, true));
    el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => setSt(b.dataset.id, b.dataset.st));
    el.querySelectorAll('[data-tp]').forEach(b => b.onclick = async () => { b.disabled = true; try { const r = await j('/api/ilanfr/' + encodeURIComponent(b.dataset.tp) + '/talep', { method: 'POST', body: '{}' }); toast('Data #' + r.no + ' oluşturuldu' + (D.admin ? '' : ' ve size atandı')); load(el) } catch (e) { toast(e.message); b.disabled = false } });
    el.querySelectorAll('[data-lead]').forEach(a => a.onclick = e => { e.preventDefault(); try { location.hash = 'lead-' + a.dataset.lead; location.reload() } catch (x) {} });
    const sc = el.querySelector('#ilScan'); if (sc) sc.onclick = async () => { sc.disabled = true; sc.textContent = 'Taranıyor…'; try { await j('/api/ilanfr/scan', { method: 'POST', body: '{}' }); toast('Tarama başladı, birkaç dakika sürebilir'); setTimeout(() => load(el), 60000) } catch (e) { toast(e.message) } };
    const pc = el.querySelector('#ilPct'); if (pc) pc.onchange = async () => { const v = Math.max(0, Math.min(60, +pc.value || 0)); try { await j('/api/settings', { method: 'PUT', body: JSON.stringify({ ilanPct: v }) }); toast('Eşik %' + v + ' olarak kaydedildi (yeni taramalarda geçerli)') } catch (e) { toast(e.message) } };
    el.querySelector('#ilMsg').onclick = () => { let cur = DEF_MSG; try { cur = localStorage.getItem('hf-ilanmsg') || DEF_MSG } catch (e) {} const v = prompt('Hazır mesaj metni ({kaynak} ve {arac} otomatik dolar):', cur); if (v == null) return; try { localStorage.setItem('hf-ilanmsg', v.trim() || DEF_MSG) } catch (e) {} paint(el) };
  }
  window.HFIlan = { render: el => { el.innerHTML = '<div style="padding:40px;color:#64748b">Yükleniyor…</div>'; load(el).catch(e => { el.innerHTML = '<div style="padding:40px;color:#dc2626">' + esc(e.message) + '</div>' }) } };
})();
