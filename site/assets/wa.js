/* aracımkaça — panel WhatsApp sohbetleri (çalışan + yönetim ortak) */
(function () {
  'use strict';
  const W = window.HFWA = { un: 0, fl: 0, onCount: null };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const j = async (u, o) => { const r = await fetch(u, Object.assign({ credentials: 'same-origin', headers: { 'Content-Type': 'application/json' } }, o || {})); const d = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(d.error || ('Hata ' + r.status)); e.d = d; throw e } return d };
  const hm = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const dlab = t => { const d = new Date(t), n = new Date(); const y = new Date(); y.setDate(n.getDate() - 1); return d.toDateString() === n.toDateString() ? 'Bugün' : d.toDateString() === y.toDateString() ? 'Dün' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) };
  const rel = t => { const s = (Date.now() - t) / 1000; return s < 60 ? 'şimdi' : s < 3600 ? Math.floor(s / 60) + ' dk' : s < 86400 ? hm(t) : new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) };
  const toast = m => { if (window.toast) return window.toast(m); alert(m) };
  const ADMIN = /^\/yonetim/.test(location.pathname);
  /* marka logosu + model (isim soyismin altında) */
  const LK = b => { try { if (typeof logoKey === 'function') return logoKey(b) } catch (e) {} return String(b || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
  const carRow = (t, big) => { if (!t.brand && !t.model) return ''; const k = t.brand ? LK(t.brand) : ''; return '<span class="wa-car' + (big ? ' big' : '') + '">' + (k ? '<img src="/assets/logos/' + esc(k) + '.webp" alt="" loading="lazy" onerror="this.remove()">' : '') + '<span>' + esc([t.brand, t.model].filter(Boolean).join(' ')) + (t.year ? ' <em>' + esc(t.year) + '</em>' : '') + '</span></span>' };
  const WAI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.7.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.2z"/></svg>';

  const css = `.wa{display:grid;grid-template-columns:320px 1fr;height:calc(100vh - 150px);min-height:480px;background:#fff;border:1px solid #e6ebf3;border-radius:18px;overflow:hidden}
.wa-l{border-right:1px solid #eef1f6;display:flex;flex-direction:column;min-height:0}.wa-l .hd{padding:14px;border-bottom:1px solid #eef1f6}.wa-l input{width:100%;padding:10px 12px;border:1px solid #e3e8f0;border-radius:11px;font:inherit;outline:0}.wa-l input:focus{border-color:#1f5eff}
.wa-tl{overflow:auto;flex:1}.wa-th{display:flex;gap:11px;padding:12px 14px;border-bottom:1px solid #f3f5f9;cursor:pointer;align-items:center}.wa-th:hover{background:#f7f9fd}.wa-th.on{background:#eef3ff}
.wa-av{width:42px;height:42px;border-radius:50%;background:#e8f8ef;color:#14a34b;display:grid;place-items:center;font-weight:800;flex:none;position:relative}.wa-av.lg{background:#fff;border:1px solid #e3e8f0}.wa-av.lg img{width:30px;height:30px;object-fit:contain}.wa-av .fl{position:absolute;right:-2px;top:-2px;width:14px;height:14px;border-radius:50%;background:#ef4444;border:2px solid #fff}
.wa-th .m{flex:1;min-width:0}.wa-lk{position:fixed;inset:0;z-index:10050;background:rgba(14,27,44,.5);display:flex;align-items:center;justify-content:center;padding:14px}.wa-lkb{background:#fff;border-radius:16px;padding:16px;width:min(520px,100%)}.wa-lki{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:left;border:1px solid #e5e9f0;background:#fff;border-radius:12px;padding:10px 12px;margin-bottom:6px;font:inherit;cursor:pointer}.wa-lki:hover{border-color:#1f5eff;background:#f5f8ff}.wa-lki span{color:#64748b;font-size:12.5px}.wa-car{display:flex;align-items:center;gap:6px;margin:2px 0 1px;font-size:12.5px;font-weight:700;color:#334155;min-width:0}.wa-car img{width:20px;height:20px;object-fit:contain;flex:none;background:#fff;border-radius:5px}.wa-car span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wa-car em{font-style:normal;font-weight:600;color:#8a97ab}.wa-car.big{font-size:13.5px}.wa-car.big img{width:24px;height:24px}.wa-th b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.wa-th small{display:block;color:#6b7a90;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wa-th .r{text-align:right;font-size:11.5px;color:#8a97ab;flex:none}.wa-th .bd{display:inline-block;margin-top:4px;min-width:20px;padding:1px 6px;border-radius:10px;background:#25d366;color:#fff;font-weight:800;font-size:11.5px;text-align:center}
.wa-r{display:flex;flex-direction:column;min-height:0;background:#f4f1ea}.wa-hd{display:flex;align-items:center;gap:12px;padding:12px 16px;background:#fff;border-bottom:1px solid #eef1f6}.wa-hd b{font-size:15.5px}.wa-hd small{display:block;color:#6b7a90;font-size:12.5px}.wa-hd .sp{flex:1}
.wa-hd .pill{font-size:12px;font-weight:700;padding:5px 10px;border-radius:20px;background:#e8f8ef;color:#14833d}.wa-hd .pill.off{background:#fff4e5;color:#b45309}
.wa-ms{flex:1;overflow:auto;padding:16px 6%;display:flex;flex-direction:column;gap:4px}.wa-day{align-self:center;background:#fff;color:#5b6b82;font-size:12px;font-weight:700;padding:4px 12px;border-radius:9px;margin:10px 0 6px;box-shadow:0 1px 1px #0000000d}
.wa-b{max-width:72%;padding:7px 10px 5px;border-radius:12px;background:#fff;box-shadow:0 1px 1px #0000001a;font-size:14.5px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word;position:relative}.wa-b.wo{align-self:flex-end;background:#d9fdd3}.wa-b.wi{align-self:flex-start}
.wa-b .wtm{display:block;text-align:right;font-size:11px;color:#667781;margin-top:2px}.wa-b .wwho{display:block;font-size:11.5px;font-weight:800;color:#1f5eff;margin-bottom:2px}.wa-b img,.wa-b video{display:block;min-width:160px;min-height:120px;object-fit:cover;background:#e9edef;max-width:280px;max-height:320px;border-radius:9px;cursor:zoom-in;margin-bottom:3px}
.wa-b.wfx{outline:2px solid #ef4444}.wa-b.wbl{background:#fee2e2;align-self:flex-end}.wa-b .wfg{display:block;margin-top:4px;font-size:12px;font-weight:700;color:#b91c1c}
.wa-in{display:flex;gap:10px;padding:12px 14px;background:#f0f2f5;align-items:flex-end}.wa-in textarea{flex:1;resize:none;border:0;border-radius:12px;padding:11px 14px;font:inherit;font-size:15px;max-height:140px;outline:0}
.wa-in button{border:0;background:#25d366;color:#fff;font-weight:800;border-radius:12px;padding:11px 18px;font:inherit;font-weight:800;cursor:pointer}.wa-in button:disabled{opacity:.5}.wa-in .tp{background:#1f5eff}
.wa-in .ai{background:linear-gradient(135deg,#7c3aed,#1f5eff);padding:11px 13px}
.wa-ft{display:flex;gap:6px;margin-bottom:8px}.wa-ft button{flex:1;border:1px solid #e3e8f1;background:#fff;border-radius:10px;padding:7px 6px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;color:#334155;position:relative}.wa-ft button.on{background:#0f172a;color:#fff;border-color:#0f172a}.wa-ft b{opacity:.7;margin-left:3px}.wa-ft i{position:absolute;top:4px;right:6px;width:8px;height:8px;border-radius:50%;background:#25d366}
.wa-ai{max-height:52vh;overflow:auto;margin:0 14px 10px;background:#fff;border:1px solid #e3e8f2;border-radius:16px;box-shadow:0 10px 30px rgba(15,23,42,.12);overflow:hidden}
.wa-ai .ah{display:flex;align-items:center;gap:8px;padding:10px 12px;background:linear-gradient(135deg,#f4efff,#eef3ff);border-bottom:1px solid #e9e4fb}.wa-ai .ah b{font-size:14px;color:#4c1d95}.wa-ai .ah .sp{flex:1}
.wa-ai .ah button{border:0;background:#fff;border-radius:10px;padding:6px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;color:#4c1d95;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.wa-ai .an{padding:8px 12px;font-size:13px;color:#5b6475;background:#fbfaff;border-bottom:1px solid #f0edf9}
.wa-ai .it{padding:10px 12px;border-bottom:1px solid #f1f3f7}.wa-ai .it:last-child{border-bottom:0}.wa-ai .tg{display:inline-block;font-size:11px;font-weight:800;letter-spacing:.02em;color:#6d28d9;background:#f3edff;border-radius:99px;padding:2px 8px;margin-bottom:5px}
.wa-ai .tx{font-size:14.5px;line-height:1.45;color:#0f172a;white-space:pre-wrap}.wa-ai .bt{display:flex;gap:6px;margin-top:8px}.wa-ai .bt button{border:0;border-radius:10px;padding:7px 12px;font:inherit;font-size:13px;font-weight:800;cursor:pointer}
.wa-ai .bt .u{background:#eef2f7;color:#334155}.wa-ai .bt .s{background:#25d366;color:#fff}.wa-ai .ld{padding:16px 12px;font-size:14px;color:#6d28d9;display:flex;gap:8px;align-items:center}.wa-ai .ld i{width:14px;height:14px;border:2px solid #d8c9ff;border-top-color:#7c3aed;border-radius:50%;animation:waspin .8s linear infinite}@keyframes waspin{to{transform:rotate(360deg)}}
.wa-ai .er{padding:12px;font-size:13.5px;color:#b42318}
.wa-cl{padding:12px 16px;background:#fff8eb;color:#92400e;font-size:13.5px;display:flex;gap:12px;align-items:center;border-top:1px solid #fde7c2}.wa-cl button+button{margin-left:6px!important}.wa-cl button{margin-left:auto;border:0;background:#1f5eff;color:#fff;border-radius:10px;padding:9px 14px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
.wa-emp{display:grid;place-items:center;flex:1;color:#6b7a90;text-align:center;padding:30px}.wa-emp b{display:block;color:#0e1b2c;font-size:17px;margin:10px 0 4px}
.wa-lb{position:fixed;inset:0;background:#0b1220e6;z-index:9999;display:grid;place-items:center;cursor:zoom-out}.wa-lb img{max-width:94vw;max-height:88vh;border-radius:10px}.wa-lb a{position:fixed;top:18px;right:20px;background:#fff;color:#0e1b2c;padding:9px 14px;border-radius:10px;font-weight:700;text-decoration:none}
.waph{margin-top:18px}.waph h3{display:flex;align-items:center;gap:8px;margin:0 0 8px}.waph .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}.waph .g img,.waph .g .vd{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;cursor:zoom-in;background:#eef1f6;display:grid;place-items:center;font-size:12px;color:#64748b}
.waph .row2{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.waph .wb{border:1px solid #d6f5e1;background:#effcf4;color:#14833d;border-radius:10px;padding:8px 12px;font:inherit;font-weight:700;font-size:13px;cursor:pointer;display:inline-flex;gap:6px;align-items:center;text-decoration:none}
.wa-warn{margin:0 0 12px;padding:12px 14px;border-radius:12px;background:#fff8eb;color:#92400e;font-size:13.5px}
@media(max-width:860px){.wa{grid-template-columns:1fr;height:auto}.wa.sel .wa-l{display:none}.wa:not(.sel) .wa-r{display:none}.wa-r{height:calc(100vh - 130px)}.wa-b{max-width:88%}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function lightbox(u) { const d = document.createElement('div'); d.className = 'wa-lb'; d.innerHTML = '<img src="' + esc(u) + '" alt=""><a href="' + esc(u) + '?dl=1">İndir</a>'; d.onclick = e => { if (e.target.tagName !== 'A') d.remove() }; document.body.appendChild(d) }
  document.addEventListener('click', e => { const im = e.target.closest('[data-walb]'); if (im) { e.preventDefault(); lightbox(im.dataset.walb) } });

  /* okunmamış sayısı (menü rozeti) */
  let prevUn = -1;
  async function count() {
    try {
      const d = await j('/api/wa/threads'); W.T = d; W.un = d.unread || 0; W.fl = d.flags || 0;
      if (prevUn >= 0 && W.un > prevUn) { try { if (Notification.permission === 'granted' && document.hidden) new Notification('aracımkaça · WhatsApp', { body: 'Yeni WhatsApp mesajı', icon: '/favicon.svg' }) } catch (e) {} if (!(W.cur && document.querySelector('.wa'))) toast('💬 Yeni WhatsApp mesajı') }
      const sig2 = W.un + '|' + W.fl; if (sig2 !== W._sig) { W._sig = sig2; try { if (W.onCount) W.onCount(W.un, W.fl); else if (window.renderNav && document.querySelector('#sb .ni')) window.renderNav() } catch (e) {} } prevUn = W.un;
      if (document.querySelector('.wa')) paintList();
    } catch (e) {}
  }
  setInterval(count, 12000); setTimeout(count, 1500);

  /* sohbet ekranı */
  let host = null, Q = '', timer = 0;
  W.view = function (el, lid) {
    host = el; W.cur = lid || W.cur || ''; if (lid && /^i\d/.test(lid)) FT = 'f';
    el.innerHTML = '<div class="ph"><div><h1>WhatsApp</h1><p>' + (ADMIN ? 'Tüm müşteri yazışmaları. Şüpheli mesajlar kırmızı işaretlenir.' : 'Müşterilerinle şirket WhatsApp\'ından yazış. Numaralar gizlidir, fotoğraflar talebe otomatik kaydedilir.') + '</p></div></div><div id="waW"></div><div class="wa' + (W.cur ? ' sel' : '') + '" id="wa"><div class="wa-l"><div class="hd"><div class="wa-ft" id="waFt"></div><input id="waQ" placeholder="İsim, talep no, araç ara" value="' + esc(Q) + '"></div><div class="wa-tl" id="waTL"></div></div><div class="wa-r" id="waR"></div></div>';
    el.querySelector('#waQ').oninput = e => { Q = e.target.value; paintList() };
    count().then(() => { paintList(); if (!W.T || !W.T.ready) el.querySelector('#waW').innerHTML = '<p class="wa-warn">WhatsApp hattı henüz bağlanmadı. Bağlanınca müşteri mesajları burada görünecek.</p>' ; if (ADMIN && W.T && W.T.ready) fetch('/api/wa/status', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(st => { if (!st || !el.querySelector('#waW')) return; const ago = t => t ? Math.round((Date.now() - t) / 6e4) + ' dk önce' : 'sunucu açıldığından beri hiç'; if (st.bad) el.querySelector('#waW').innerHTML = '<p class="wa-warn" style="background:#fef2f2;color:#991b1b;border-color:#fecaca">⚠️ Meta’dan gelen ' + st.bad + ' mesaj reddedildi: uygulama gizli anahtarı (App Secret) tutmuyor. Son deneme ' + ago(st.badT) + '. Sunucuda <b>bash /root/aracimkaca/whatsapp.sh</b> ile App Secret’ı yeniden gir (diğer iki soruyu boş geçebilirsin).</p>'; else el.querySelector('#waW').insertAdjacentHTML('beforeend', '<p class="wa-warn" style="background:#f0fdf4;color:#166534;border-color:#bbf7d0">Bağlı · Meta’dan son bildirim: ' + ago(st.last) + (st.err ? ' · hata: ' + esc(st.err) : '') + '</p>') }).catch(() => {}) });
    if (W.cur) openChat(W.cur); else el.querySelector('#waR').innerHTML = '<div class="wa-emp"><div>' + WAI.replace('width="18" height="18"', 'width="46" height="46" style="color:#25d366"') + '<b>Bir sohbet seç</b>Soldaki listeden müşteriyi seç.</div></div>';
    clearInterval(timer); timer = setInterval(() => { if (!document.body.contains(el.querySelector('#wa'))) { clearInterval(timer); return } if (W.cur && !document.hidden) openChat(W.cur, true) }, 4000);
  };
  function paintList() {
    const tl = host && host.querySelector('#waTL'); if (!tl || !W.T) return;
    const ft = host.querySelector('#waFt'); const nF = W.T.threads.filter(t => t.firsat), nM = W.T.threads.length - nF.length;
    if (ft) { ft.innerHTML = '<button data-ft="m" class="' + (FT === 'm' ? 'on' : '') + '">Müşteriler <b>' + nM + '</b></button><button data-ft="f" class="' + (FT === 'f' ? 'on' : '') + '">Fırsat data <b>' + nF.length + '</b>' + (nF.some(t => t.un) ? '<i></i>' : '') + '</button>'; ft.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { FT = b.dataset.ft; paintList() }) }
    const q = Q.toLocaleLowerCase('tr'); const L = W.T.threads.filter(t => (FT === 'f') === !!t.firsat).filter(t => !q || (t.name + ' ' + t.no + ' ' + t.car + ' ' + t.staff).toLocaleLowerCase('tr').includes(q));
    tl.innerHTML = L.length ? L.map(t => '<div class="wa-th' + (t.lid === W.cur ? ' on' : '') + '" data-wal="' + esc(t.lid) + '"><div class="wa-av' + (t.brand && LK(t.brand) ? ' lg' : '') + '">' + (t.brand && LK(t.brand) ? '<img src="/assets/logos/' + esc(LK(t.brand)) + '.webp" alt="' + esc(t.brand) + '" loading="lazy" onerror="this.parentNode.classList.remove(\'lg\');this.replaceWith(document.createTextNode(\'' + esc((t.name || '?').trim().charAt(0).toLocaleUpperCase('tr')).replace(/'/g, '') + '\'))">' : esc((t.name || '?').trim().charAt(0).toLocaleUpperCase('tr'))) + (t.fl ? '<i class="fl"></i>' : '') + '</div><div class="m"><b>' + esc(t.name) + ' <span style="color:#8a97ab;font-weight:600;font-size:12px">#' + esc(t.no) + '</span></b>' + carRow(t) + '<small>' + esc(t.last) + '</small>' + (ADMIN ? '<small style="color:#1f5eff">' + esc(t.staff || 'Atanmadı') + '</small>' : '') + '</div><div class="r">' + rel(t.t) + (t.un ? '<br><span class="bd">' + t.un + '</span>' : '') + '</div></div>').join('') : '<div class="wa-emp"><div><b>Henüz sohbet yok</b>Müşteriler şirket WhatsApp\'ına yazınca burada görünür.</div></div>';
    tl.querySelectorAll('[data-wal]').forEach(x => x.onclick = () => { W.cur = x.dataset.wal; host.querySelector('#wa').classList.add('sel'); paintList(); openChat(W.cur) });
  }
  let lastSig = '', FT = 'm'; // FT: m = müşteriler, f = fırsat data sohbetleri
  /* WhatsApp kişisini mevcut bir talebe bağla (Meta numarayı gizlediğinde eşleşme elle yapılır) */
  async function linkLead(L) {
    const w = document.createElement('div'); w.className = 'wa-lk'; w.innerHTML = '<div class="wa-lkb"><div style="display:flex;justify-content:space-between;align-items:center"><b>🔗 ' + esc(L.name) + ' hangi talebe ait?</b><button type="button" data-x class="btn sec">✕</button></div><p style="color:#64748b;font-size:13px;margin:6px 0 10px">Sohbet seçtiğin talebe taşınır; o talebin personeli mesajları görür ve bundan sonraki mesajlar oraya düşer.</p><input id="wlq" placeholder="İsim, talep no veya telefon ara" style="width:100%;box-sizing:border-box;min-height:42px;border:1px solid #dbe3ef;border-radius:10px;padding:8px 12px;font:inherit"><div id="wll" style="margin-top:8px;max-height:50vh;overflow:auto"></div></div>';
    document.body.appendChild(w); w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-x]')) w.remove() });
    const list = async q => { const box = w.querySelector('#wll'); box.innerHTML = '<p style="color:#64748b">Aranıyor…</p>'; try { const d = await j('/api/wa/bagla?lid=' + encodeURIComponent(L.id) + '&q=' + encodeURIComponent(q || '')); box.innerHTML = d.items.length ? d.items.map(x => '<button type="button" class="wa-lki" data-to="' + esc(x.id) + '"><b>' + esc(x.name) + ' <small>#' + esc(x.no) + '</small></b><span>' + esc(x.car || 'Araç bilgisi yok') + ' · ' + esc(x.phone) + ' · ' + esc(x.staff || 'Atanmadı') + '</span></button>').join('') : '<p style="color:#64748b">Eşleşen talep yok. İsim, talep no ya da telefonla ara.</p>' } catch (e) { box.textContent = e.message } };
    let tm; w.querySelector('#wlq').oninput = e => { clearTimeout(tm); tm = setTimeout(() => list(e.target.value), 300) }; list('');
    w.querySelector('#wll').onclick = async e => { const b = e.target.closest('[data-to]'); if (!b) return; b.disabled = true; try { const r = await j('/api/wa/bagla', { method: 'POST', body: JSON.stringify({ lid: L.id, to: b.dataset.to }) }); w.remove(); toast('Sohbet talebe bağlandı'); W.cur = r.id; await count(); paintList(); openChat(r.id) } catch (er) { toast(er.message); b.disabled = false } };
  }
  async function openChat(lid, poll) {
    const R = host && host.querySelector('#waR'); if (!R) return;
    let d; try { d = await j('/api/wa/msgs?lid=' + encodeURIComponent(lid)) } catch (e) { if (!poll) R.innerHTML = '<div class="wa-emp">' + esc(e.message) + '</div>'; return }
    const sig = lid + d.msgs.length + (d.msgs.length ? d.msgs[d.msgs.length - 1].st + d.msgs[d.msgs.length - 1].media : '') + d.open;
    if (poll && sig === lastSig) return; lastSig = sig;
    const ms = R.querySelector('#waMS'); const atBottom = !ms || ms.scrollHeight - ms.scrollTop - ms.clientHeight < 80; const draft = R.querySelector('#waTx') ? R.querySelector('#waTx').value : '';
    let day = ''; const bub = m => {
      let h = ''; const dl = dlab(m.t); if (dl !== day) { day = dl; h += '<div class="wa-day">' + dl + '</div>' }
      const cls = m.kind === 'blocked' ? 'wbl' : m.dir === 'out' ? 'wo' : 'wi';
      let c = '';
      if (m.media && /^image\//.test(m.mime)) c += '<img src="' + esc(m.media) + '" data-walb="' + esc(m.media) + '" alt="" loading="lazy">';
      else if (m.media && /^video\//.test(m.mime)) c += '<video src="' + esc(m.media) + '" controls preload="metadata"></video>';
      else if (m.media && /^audio\//.test(m.mime)) c += '<audio src="' + esc(m.media) + '" controls style="max-width:260px"></audio>';
      else if (m.media) c += '<a href="' + esc(m.media) + '?dl=1">📄 Dosyayı indir</a><br>';
      else if (['image', 'video', 'audio', 'document', 'sticker'].includes(m.kind)) c += '<i style="color:#667781">' + (/alınamadı/.test(m.st) ? 'Medya alınamadı' : 'Medya indiriliyor…') + '</i><br>';
      if (m.kind === 'location') { const g = /\(([-\d.]+),([-\d.]+)\)/.exec(m.text || ''); c += '📍 ' + (g ? '<a target="_blank" rel="noopener" href="https://maps.google.com/?q=' + g[1] + ',' + g[2] + '">Konumu haritada aç</a> ' : '') + esc((m.text || '').replace(/\s*\([-\d.,]+\)$/, '')) }
      else if (m.text) c += esc(m.text);
      const tick = m.dir === 'out' ? (/okundu/.test(m.st) ? ' <span style="color:#53bdeb">✓✓</span>' : /iletildi/.test(m.st) ? ' ✓✓' : /iletilemedi|engellendi/.test(m.st) ? ' ⚠ ' + esc(m.st) : ' ✓') : '';
      return h + '<div class="wa-b ' + cls + (m.flags.length && m.kind !== 'blocked' ? ' wfx' : '') + '">' + (ADMIN && m.dir === 'out' && m.staff ? '<span class="wwho">' + esc(m.staff) + '</span>' : '') + c + (m.flags.length ? '<span class="wfg">⚠ ' + esc(m.flags.map(f => f.l).join(', ')) + '</span>' : '') + '<span class="wtm">' + hm(m.t) + tick + '</span></div>';
    };
    const L = d.lead; const left = d.closesAt ? Math.max(0, d.closesAt - Date.now()) : 0;
    R.innerHTML = '<div class="wa-hd"><button class="btn sec" id="waBk" style="display:none">‹</button><div class="wa-av">' + esc((L.name || '?').charAt(0).toLocaleUpperCase('tr')) + '</div><div style="min-width:0"><b>' + esc(L.name) + '</b>' + carRow(L, 1) + '<small>#' + esc(L.no) + (L.brand ? '' : ' · ' + esc(L.car || 'Araç bilgisi yok')) + ' · ' + (L.phone ? esc(L.phone) : (L.user ? '@' + esc(L.user) + ' · ' : '') + 'numara gizli') + (ADMIN ? ' · ' + esc(L.staff || 'Atanmadı') : '') + '</small></div><span class="sp"></span>' + (d.open ? '<span class="pill">Açık · ' + Math.floor(left / 36e5) + ' sa ' + Math.floor(left % 36e5 / 6e4) + ' dk</span>' : '<span class="pill off">24 saat kapalı</span>') + (L.nokta && L.nokta.alim ? '<span class="pill" style="background:#0e1013;color:#c6f432" title="noktafiyat net alım">Net alım ' + (+L.nokta.alim).toLocaleString('tr-TR') + ' TL</span>' : '') + (!L.firsat && !L.waOnly ? '<a class="btn sec" href="../degerleme/index.html?id=' + encodeURIComponent(L.id) + '" target="_blank" rel="noopener">📄 Detay · PDF</a>' : '') + (L.firsat ? (L.ilanUrl ? '<a class="btn sec" href="' + esc(L.ilanUrl) + '" target="_blank" rel="noopener">İlana git</a>' : '') + '<button class="btn" id="waFd" style="background:#0f172a;color:#fff">📥 Dataya dönüştür</button>' : L.waOnly ? (ADMIN ? '<button class="btn sec" id="waBg" title="Bu kişinin zaten bir talebi varsa sohbeti oraya bağla; mesajları talebin personeli görür">🔗 Talebe bağla</button>' : '') + '<button class="btn sec" id="waMk" title="Bu kişi şu an sadece WhatsApp kişisi; talepler listesinde görünmez">＋ Talep oluştur</button>' : '<button class="btn sec" id="waLd">Talebi aç</button>') + '</div>' +
      '<div class="wa-ms" id="waMS">' + (d.msgs.length ? d.msgs.map(bub).join('') : '<div class="wa-emp"><div><b>Henüz mesaj yok</b>' + (d.tpl ? 'Onaylı şablonla konuşmayı başlatabilirsin.' : '') + '</div></div>') + '</div>' + (d.open && d.ai ? aiBox(L.id) : '') + (d.open && L.firsat && L.firsatText ? '<div style="padding:8px 14px 0"><button class="btn sec sm" id="waFt2">📷 Fotoğraf isteme mesajını yaz</button></div>' : '') +
      (d.open ? '<div class="wa-in"><textarea id="waTx" rows="1" placeholder="Mesaj yaz (Enter gönderir, Shift+Enter alt satır)"></textarea>' + (d.ai ? '<button id="waAi" class="ai" title="Yapay zekâ pazarlık asistanı">✨ AI</button>' : '') + '<button id="waSd">Gönder</button></div>' : '<div class="wa-cl"><span>Müşteri son 24 saatte yazmadı. WhatsApp kuralı gereği ilk mesaj onaylı şablonla gider.</span>' + (d.tpls && d.tpls.length && d.ready ? d.tpls.map(t => '<button class="waTp" data-tpl="' + esc(t.name) + '">' + esc(t.label) + '</button>').join('') : '<button disabled title="Şablon henüz Meta onayında">Şablon onay bekliyor</button>') + '</div>');
    const M = R.querySelector('#waMS'); if (atBottom || !poll) M.scrollTop = M.scrollHeight;
    if (matchMedia('(max-width:860px)').matches) { const b = R.querySelector('#waBk'); b.style.display = ''; b.onclick = () => { W.cur = ''; host.querySelector('#wa').classList.remove('sel'); paintList() } }
    { const f2 = R.querySelector('#waFt2'), t2 = R.querySelector('#waTx'); if (f2 && t2) f2.onclick = () => { t2.value = String(L.firsatText || '').replace(/^Merhaba [^,]+, [^.]+ ilanınızı gördük\. aracımkaça'dan yazıyoruz\. /, ''); t2.focus(); t2.dispatchEvent(new Event('input')) } }
    { const fd = R.querySelector('#waFd'); if (fd) fd.onclick = async () => { fd.disabled = true; try { const r = await j('/api/ilanfr/' + encodeURIComponent(L.ilanId) + '/talep', { method: 'POST', body: '{}' }); toast('Data #' + r.no + ' oluşturuldu, yazışma talepte duruyor'); FT = 'm'; await count(); paintList(); openChat(L.id) } catch (e) { toast(e.message); fd.disabled = false } } }
    { const mk = R.querySelector('#waMk'); if (mk) mk.onclick = async () => { mk.disabled = true; try { await j('/api/wa/talep', { method: 'POST', body: JSON.stringify({ lid: L.id }) }); toast('Talep oluşturuldu, talepler listesinde görünecek'); if (window.loadData) try { await loadData() } catch (e) {} openChat(L.id) } catch (e) { toast(e.message); mk.disabled = false } } }
    { const bg = R.querySelector('#waBg'); if (bg) bg.onclick = () => linkLead(L) }
    if (R.querySelector('#waLd')) R.querySelector('#waLd').onclick = () => { if (window.openLead) window.openLead(L.id) };
    const tx = R.querySelector('#waTx'), sd = R.querySelector('#waSd');
    if (tx) {
      tx.value = draft || (W.draft && !poll ? W.draft : ''); W.draft = ''; const fit = () => { tx.style.height = 'auto'; tx.style.height = Math.min(140, tx.scrollHeight) + 'px' }; fit(); tx.oninput = fit; if (!poll) tx.focus();
      const go = async () => { const t = tx.value.trim(); if (!t) return; sd.disabled = true; try { await j('/api/wa/send', { method: 'POST', body: JSON.stringify({ lid: L.id, text: t }) }); tx.value = ''; lastSig = ''; openChat(L.id) } catch (e) { toast(e.message); if (e.d && e.d.needTpl) { lastSig = ''; openChat(L.id) } } finally { sd.disabled = false } };
      sd.onclick = go; tx.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go() } };
      const ab = R.querySelector('#waAi'); if (ab) ab.onclick = () => { if (W.ai && W.ai.lid === L.id && W.ai.open && !W.ai.loading) { W.ai.open = false; paintAi(R, L) } else aiGen(R, L, false) };
      aiWire(R, L, tx, go);
    }
    R.querySelectorAll('.waTp').forEach(tp => tp.onclick = async () => { let unvan = ''; tp.disabled = true; try { await j('/api/wa/tpl', { method: 'POST', body: JSON.stringify({ lid: L.id, name: tp.dataset.tpl, unvan }) }); toast('Şablon mesajı gönderildi'); lastSig = ''; openChat(L.id) } catch (e) { toast(e.message); tp.disabled = false } });
    if (!poll) count();
  }

  /* talep detayında WhatsApp fotoğrafları */
  async function fillPh(box) {
    box.dataset.done = 1; const lid = box.dataset.waph;
    let d; try { d = await j('/api/wa/photos?lid=' + encodeURIComponent(lid)) } catch (e) { return }
    const P = d.items;
    box.innerHTML = '<h3>' + WAI.replace('fill="currentColor"', 'fill="#25d366"') + ' WhatsApp fotoğrafları <span style="color:#8a97ab;font-weight:600;font-size:13px">' + (P.length ? P.length + ' dosya' : '') + '</span></h3>' +
      (P.length ? '<div class="g">' + P.map(x => /^image\//.test(x.mime) ? '<img src="' + esc(x.url) + '" data-walb="' + esc(x.url) + '" alt="" loading="lazy">' : '<a class="vd" href="' + esc(x.url) + '?dl=1">' + (/^video/.test(x.mime) ? '🎥 Video' : '📄 Belge') + '</a>').join('') + '</div>' : '<p class="mut" style="margin:0">Müşteri henüz WhatsApp\'tan fotoğraf göndermedi.</p>') +
      '<div class="row2"><button class="wb" data-wago="' + esc(lid) + '">' + WAI + (d.n ? 'Sohbeti aç (' + d.n + ' mesaj)' : 'WhatsApp\'tan yaz') + '</button>' + (P.length ? '<button class="wb" data-wadl="' + esc(lid) + '">⬇ Tümünü indir</button>' : '') + '</div>';
    const g = box.querySelector('[data-wago]'); g.onclick = () => { W.cur = lid; try { window.closeLayer && window.closeLayer() } catch (e) {} window.go && window.go('wa:' + lid) };
    const a = box.querySelector('[data-wadl]'); if (a) a.onclick = () => P.forEach((x, i) => setTimeout(() => { const l = document.createElement('a'); l.href = x.url + '?dl=1'; l.download = ''; document.body.appendChild(l); l.click(); l.remove() }, i * 350));
  }
  new MutationObserver(() => document.querySelectorAll('[data-waph]:not([data-done])').forEach(fillPh)).observe(document.documentElement, { childList: true, subtree: true });

  /* yönetici: şüpheli WhatsApp mesajları */


  /* isimden cinsiyet anlaşılmıyorsa (Deniz, Umut...) şablondan önce Bey / Hanım sor */
  function askUnvan(name) {
    return new Promise(res => {
      const f = String(name || '').trim().split(/\s+/)[0] || ''; const o = document.createElement('div');
      o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(8,14,26,.55);display:flex;align-items:center;justify-content:center;padding:16px';
      o.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:360px;width:100%;padding:20px;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.3)"><b style="font-size:17px">Nasıl hitap edelim?</b><p style="margin:8px 0 14px;color:#56657d;font-size:14px">"' + esc(name) + '" isminden cinsiyet anlaşılamadı.</p><div style="display:flex;gap:8px;margin-bottom:8px"><button data-u="Bey" style="flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:800;background:#1f5eff;color:#fff;cursor:pointer">' + esc(f) + ' Bey</button><button data-u="Hanım" style="flex:1;border:0;border-radius:12px;padding:13px;font:inherit;font-weight:800;background:#db2777;color:#fff;cursor:pointer">' + esc(f) + ' Hanım</button></div><button data-u="" style="width:100%;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:700;background:#eef2f7;color:#334155;cursor:pointer">Ad soyad yaz (hitapsız)</button><button data-x style="margin-top:6px;border:0;background:none;color:#8a96aa;font:inherit;cursor:pointer;padding:6px">Vazgeç</button></div>';
      const done = v => { o.remove(); res(v) };
      o.querySelectorAll('[data-u]').forEach(b => b.onclick = () => done(b.dataset.u)); o.querySelector('[data-x]').onclick = () => done(null); o.onclick = e => { if (e.target === o) done(null) };
      document.body.appendChild(o);
    });
  }
  /* ===== yapay zekâ pazarlık asistanı ===== */
  function aiBox(lid) {
    const A = W.ai; if (!A || A.lid !== lid || !A.open) return '<div id="waAiB"></div>';
    let b = '<div id="waAiB"><div class="wa-ai"><div class="ah"><b>✨ Pazarlık asistanı</b><span class="sp"></span>' + (A.loading ? '' : '<button data-ai="re">🔄 Yeniden üret</button>') + '<button data-ai="x" title="Kapat">✕</button></div>';
    if (A.loading) b += '<div class="ld"><i></i>Konuşma okunuyor, öneriler hazırlanıyor…</div>';
    else if (A.err) b += '<div class="er">' + esc(A.err) + '</div>';
    else { if (A.analysis) b += '<div class="an">🧭 ' + esc(A.analysis) + '</div>'; b += A.items.map((x, i) => '<div class="it"><span class="tg">' + esc(x.tag || 'Öneri') + '</span><div class="tx">' + esc(x.text) + '</div><div class="bt"><button class="u" data-ai="use" data-i="' + i + '">✏️ Düzenle</button><button class="s" data-ai="send" data-i="' + i + '">Gönder ›</button></div></div>').join('') }
    return b + '</div></div>';
  }
  function paintAi(R, L) { const box = R.querySelector('#waAiB'); if (box) box.outerHTML = aiBox(L.id); const tx = R.querySelector('#waTx'); if (tx) aiWire(R, L, tx, null) }
  async function aiGen(R, L, again) {
    const prev = W.ai && W.ai.lid === L.id ? W.ai : null;
    const avoid = again && prev ? (prev.seen || []).slice(-6) : [];
    W.ai = { lid: L.id, open: true, loading: true, items: [], seen: prev ? prev.seen || [] : [] }; paintAi(R, L);
    const M = R.querySelector('#waMS'); if (M) M.scrollTop = M.scrollHeight;
    try { const d = await j('/api/wa/ai', { method: 'POST', body: JSON.stringify({ lid: L.id, avoid }) }); if (!W.ai || W.ai.lid !== L.id) return; Object.assign(W.ai, { loading: false, items: d.items || [], analysis: d.analysis || '', err: '' }); W.ai.seen = W.ai.seen.concat((d.items || []).map(x => x.text)).slice(-12) }
    catch (e) { if (W.ai && W.ai.lid === L.id) Object.assign(W.ai, { loading: false, err: e.message }) }
    const R2 = document.querySelector('#waR') || R; paintAi(R2.querySelector ? R2 : R, L);
  }
  function aiWire(R, L, tx, go) {
    R.querySelectorAll('[data-ai]').forEach(b => b.onclick = async () => {
      const k = b.dataset.ai, it = W.ai && W.ai.items[+b.dataset.i];
      if (k === 'x') { W.ai.open = false; paintAi(R, L); return }
      if (k === 're') { aiGen(R, L, true); return }
      const t = R.querySelector('#waTx'); if (!it || !t) return;
      if (k === 'use') { t.value = it.text; t.dispatchEvent(new Event('input')); t.focus(); t.setSelectionRange(t.value.length, t.value.length); return }
      if (k === 'send') { b.disabled = true; try { await j('/api/wa/send', { method: 'POST', body: JSON.stringify({ lid: L.id, text: it.text }) }); W.ai.open = false; lastSig = ''; openChat(L.id); toast('Mesaj gönderildi') } catch (e) { toast(e.message); b.disabled = false } }
    });
  }
  W.alerts = async function (el) {
    el.innerHTML = '<p class="mut">Yükleniyor…</p>';
    let d; try { d = await j('/api/wa/alerts') } catch (e) { el.innerHTML = '<p class="mut">' + esc(e.message) + '</p>'; return }
    el.innerHTML = d.alerts.length ? d.alerts.map(a => '<div class="card pad" style="margin-bottom:10px;border-left:4px solid ' + (a.seen ? '#cbd5e1' : '#ef4444') + '"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>' + esc(a.staff) + '</b><span class="mut">→ ' + esc(a.name || '') + ' #' + esc(a.no || '') + '</span><span class="mut">' + new Date(a.t).toLocaleString('tr-TR') + '</span><span style="margin-left:auto;font-weight:800;color:#b91c1c">' + esc(a.flags.map(f => f.l).join(', ')) + (a.kind === 'blocked' ? ' · gönderilmedi' : '') + '</span></div><p style="margin:8px 0;white-space:pre-wrap">' + esc(a.text) + '</p><div style="display:flex;gap:8px"><button class="btn sec" data-wao="' + esc(a.lid) + '">Sohbeti aç</button>' + (a.seen ? '' : '<button class="btn sec" data-was="' + esc(a.id) + '">İncelendi</button>') + '</div></div>').join('') : '<p class="mut">Şüpheli WhatsApp mesajı yok.</p>';
    el.querySelectorAll('[data-wao]').forEach(b => b.onclick = () => { W.cur = b.dataset.wao; window.go && window.go('wa:' + b.dataset.wao) });
    el.querySelectorAll('[data-was]').forEach(b => b.onclick = async () => { await j('/api/wa/alerts/' + b.dataset.was + '/seen', { method: 'POST', body: '{}' }).catch(() => {}); count(); W.alerts(el) });
  };
})();
