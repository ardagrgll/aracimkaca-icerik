/* aracımkaça · Bot takip sayfası: WhatsApp satın alma asistanının yürüttüğü konuşmalar */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tl = n => n ? Math.round(+n).toLocaleString('tr-TR') + ' TL' : '—';
  const toast = m => window.toast ? window.toast(m) : alert(m);
  const ago = t => { if (!t) return ''; const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'az önce' : m < 60 ? m + ' dk' : m < 1440 ? Math.round(m / 60) + ' sa' : Math.round(m / 1440) + ' gün' };
  const api = async (u, b) => { const r = await fetch(u, b ? { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : { credentials: 'same-origin', cache: 'no-store' }); let j = {}; try { j = await r.json() } catch (e) {} if (!r.ok) throw new Error(j.error || ('Hata ' + r.status)); return j };
  const LK = b => String(b || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const COL = { bekliyor: '#8b8f97', cevap: '#3b82f6', foto: '#a855f7', pazarlik: '#f59e0b', anlasma: '#16a34a', onay: '#047857', olumsuz: '#dc2626', devir: '#0ea5e9' };
  const GROUPS = [['all', 'Hepsi'], ['ara', '📞 Aranacak'], ['olumlu', '🤝 Olumlu'], ['aktif', '⏳ Devam eden'], ['foto', '📷 Fotoğraf geldi'], ['olumsuz', '✕ Olumsuz'], ['devir', '🙋 Personelde']];
  const today = () => new Date(Date.now() + 3 * 36e5).toISOString().slice(0, 10);
  const inGroup = (x, g) => g === 'all' || (g === 'ara' && x.callDay && !x.called) || (g === 'olumlu' && ['anlasma', 'onay'].includes(x.st)) || (g === 'aktif' && ['bekliyor', 'cevap', 'foto', 'pazarlik'].includes(x.st)) || (g === 'foto' && x.nPhotos > 0) || (g === 'olumsuz' && x.st === 'olumsuz') || (g === 'devir' && x.st === 'devir');
  const S = { g: 'all', d: null }; let V = null, TM = null;
  const CSS = `.bt-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px}.bt-h h1{margin:0;font-size:22px}.bt-h p{margin:2px 0 0;color:#64748b;font-size:13.5px}
  .bt-sw{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}.bt-tg{border:1px solid #d6dde8;background:#fff;border-radius:30px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer}.bt-tg.on{background:#16a34a;color:#fff;border-color:#16a34a}
  .bt-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px}.bt-kc{background:#fff;border:1px solid #e3e8f0;border-radius:14px;padding:10px 12px;cursor:pointer}.bt-kc.on{outline:2px solid #1f5eff}.bt-kc b{display:block;font-size:22px}.bt-kc small{color:#64748b;font-weight:600}
  .bt-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:12px}.bt-c{background:#fff;border:1px solid #e3e8f0;border-radius:16px;padding:13px;display:flex;flex-direction:column;gap:8px}
  .bt-t{display:flex;gap:10px;align-items:center}.bt-lg{width:40px;height:40px;border-radius:50%;border:1px solid #e3e8f0;display:grid;place-items:center;background:#fff;flex:none;font-weight:800;color:#1f5eff}.bt-lg img{width:28px;height:28px;object-fit:contain}
  .bt-n{flex:1;min-width:0}.bt-n b{display:block;font-size:15px}.bt-n small{color:#64748b}.bt-st{color:#fff;border-radius:20px;padding:3px 10px;font-size:12px;font-weight:800;white-space:nowrap}
  .bt-p{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.bt-p div{background:#f6f8fb;border-radius:10px;padding:6px 8px}.bt-p small{display:block;color:#64748b;font-size:10.5px;font-weight:700;text-transform:uppercase}.bt-p b{font-size:13.5px}.bt-p .g b{color:#16a34a}
  .bt-s{font-size:13px;color:#334155;background:#f8fafc;border-left:3px solid #1f5eff;padding:6px 9px;border-radius:6px}.bt-last{font-size:12.5px;color:#64748b}
  .bt-ph{display:flex;gap:5px;overflow:auto}.bt-ph img{width:64px;height:64px;object-fit:cover;border-radius:8px;cursor:zoom-in}
  .bt-a{display:flex;gap:6px;flex-wrap:wrap}.bt-a button,.bt-a a{border:1px solid #d6dde8;background:#fff;border-radius:9px;padding:7px 10px;font-size:12.5px;font-weight:700;cursor:pointer;text-decoration:none;color:#0f172a}.bt-a .pr{background:#0f172a;color:#fff;border-color:#0f172a}
  .bt-lg2{font-size:11.5px;color:#64748b;max-height:70px;overflow:auto}.bt-em{color:#64748b;text-align:center;padding:40px}`;

  function card(x) {
    const lk = LK(x.brand);
    return '<div class="bt-c" data-l="' + esc(x.lid) + '"><div class="bt-t"><div class="bt-lg">' + (lk ? '<img src="/assets/logos/' + lk + '.webp" alt="" onerror="this.replaceWith(document.createTextNode(\'' + esc((x.brand || '?')[0]) + '\'))">' : '?') + '</div><div class="bt-n"><b>' + esc(x.car) + '</b><small>#' + esc(x.no) + ' · ' + esc(x.name || 'İlan sahibi') + ' · ' + esc(x.city || '') + ' · ' + (x.kind === 'site' ? 'Site talebi' : 'Fırsat ilanı') + '</small></div><span class="bt-st" style="background:' + (COL[x.st] || '#64748b') + '">' + (x.hot ? '🔥 ' : '') + esc(x.stTxt) + (x.on ? '' : ' · bot kapalı') + '</span></div>' +
      '<div class="bt-p"><div><small>' + (x.kind === 'site' ? 'Site fiyatı' : 'İlan fiyatı') + '</small><b>' + tl(x.ilanPrice) + '</b></div><div><small>Satıcı istiyor</small><b>' + tl(x.ask) + '</b></div><div class="g"><small>' + (x.agreed ? 'Anlaşılan' : 'Bizim teklif') + '</small><b>' + tl(x.agreed || x.offer) + '</b></div></div>' +
      '<div class="bt-last">Net alım (tavan): <b>' + tl(x.ceil) + '</b>' + (x.agreed && x.ceil ? ' · tavanın ' + tl(x.ceil - x.agreed) + ' altında' : '') + '</div>' +
      (x.callDay && !x.called ? '<div class="bt-s" style="border-color:#f59e0b;background:#fffbeb">📞 Ekip arayacak: <b>' + (x.callDay <= today() ? 'bugün' : new Date(x.callDay + "T12:00:00Z").toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })) + '</b> · satıcıya "ekibimiz arayacak" dendi</div>' : '') + (x.summary ? '<div class="bt-s">' + esc(x.summary) + '</div>' : '') +
      (x.photos.length ? '<div class="bt-ph">' + x.photos.map(u => '<a href="' + esc(u) + '" target="_blank" rel="noopener"><img src="' + esc(u) + '" loading="lazy"></a>').join('') + '</div>' : '') +
      (x.last && x.last.t ? '<div class="bt-last">' + (x.last.dir === 'in' ? '⬅ Satıcı' : '➡ Biz') + ' · ' + ago(x.last.t) + ': ' + esc(x.last.kind === 'text' || x.last.kind === 'template' ? String(x.last.text || '').replace(/^Şablon: /, '') : '(' + x.last.kind + ')') + '</div>' : '') +
      '<div class="bt-a">' + (x.st === 'anlasma' ? '<button class="pr" data-a="onay" style="background:#047857;border-color:#047857">✅ Onayla (kapora)</button>' : '') + '<button class="pr" data-a="chat">Sohbeti aç</button><button data-a="kart">Kartı aç</button>' + (x.callDay && !x.called ? '<button data-a="called">✓ Arandı</button>' : '') + (!['olumsuz', 'devir'].includes(x.st) && x.open && x.warmDay !== today() ? '<button data-a="warm" title="Satıcıya ekibimizin arayacağını bildiren kısa mesaj">🔥 Sıcakta tut</button>' : '') + (x.on ? '<button data-a="off">Devral</button>' : (['olumsuz'].includes(x.st) ? '' : '<button data-a="on">Botu aç</button>')) +
      (['anlasma', 'onay', 'pazarlik', 'foto'].includes(x.st) ? '<button data-a="renego">Galerici düş dedi</button><button data-a="share">Paylaşım metni</button>' : '') +
      (!['anlasma', 'onay'].includes(x.st) ? '<button data-a="olumlu">Olumlu</button>' : '') + (x.st !== 'olumsuz' ? '<button data-a="olumsuz">Olumsuz</button>' : '') + (x.url ? '<a href="' + esc(x.url) + '" target="_blank" rel="noopener">İlan ↗</a>' : '') + '</div>' +
      (x.log.length ? '<div class="bt-lg2">' + x.log.map(l => new Date(l.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + esc(l.m)).join('<br>') + '</div>' : '') + '</div>';
  }
  function draw() {
    const d = S.d; if (!d || !V) return; const c = d.counts || {}, L = d.items || [];
    const n = g => L.filter(x => inGroup(x, g)).length;
    V.querySelector('#btK').innerHTML = GROUPS.map(([g, t]) => '<div class="bt-kc' + (S.g === g ? ' on' : '') + '" data-g="' + g + '"><b>' + n(g) + '</b><small>' + t + '</small></div>').join('');
    V.querySelector('#btSw').innerHTML = d.admin ? '<button class="bt-tg" data-bud="1" title="Aylık yapay zekâ bütçesi; dolunca bot durur">💸 Bu ay ' + (d.spend ? d.spend.usd.toFixed(2) : '0') + ' $ / ' + (d.cfg.budget || 90) + ' $ · ' + (d.spend ? d.spend.calls : 0) + ' cevap</button><button class="bt-tg" data-ben="1" title="Bot satıcıya yalnızca burada yazan gerçek avantajları söyler">✍️ Avantajlar' + (d.cfg.benefits ? ' ✓' : '') + '</button><button class="bt-tg' + (d.cfg.warm !== false ? ' on' : '') + '" data-c="warm" title="Olumlu satıcılara akşam 19:00\'da otomatik ekibimiz arayacak mesajı">🔥 Sıcakta tut</button><button class="bt-tg' + (d.cfg.on ? ' on' : '') + '" data-c="on">Bot ' + (d.cfg.on ? 'açık' : 'kapalı') + '</button><button class="bt-tg' + (d.cfg.ilan ? ' on' : '') + '" data-c="ilan">Fırsat ilanları</button><button class="bt-tg' + (d.cfg.site ? ' on' : '') + '" data-c="site">Site talepleri</button>' : '';
    const st = d.stats || {}; V.querySelector('#btSt').innerHTML = st.toplam ? '📊 ' + st.toplam + ' konuşma · cevap oranı %' + Math.round(st.cevap / st.toplam * 100) + ' · fotoğraf %' + Math.round(st.foto / st.toplam * 100) + ' · ön anlaşma ' + st.anlasma + (st.cevap ? ' (cevap verenlerin %' + Math.round(st.anlasma / st.cevap * 100) + '\'i)' : '') + (st.tavanaOran ? ' · anlaşmalar net alımın ortalama %' + st.tavanaOran + '\'inde' : '') : '';
    const F = L.filter(x => inGroup(x, S.g));
    V.querySelector('#btL').innerHTML = (d.ai ? '' : '<div class="bt-em" style="grid-column:1/-1;color:#dc2626">Sunucuda yapay zekâ anahtarı (AI_KEY) yok; bot cevap yazamaz.</div>') + (F.length ? F.map(card).join('') : '<div class="bt-em" style="grid-column:1/-1">Bu grupta konuşma yok.</div>');
  }
  async function load() { try { S.d = await api('/api/wa/bot'); draw() } catch (e) { V && (V.querySelector('#btL').innerHTML = '<div class="bt-em">' + esc(e.message) + '</div>') } }
  function render(view) {
    V = view;
    view.innerHTML = '<style>' + CSS + '</style><div id="btRoot"><div class="bt-h"><div><h1>🤖 Bot takip</h1><p>Satıcı cevap verince bot fotoğraf ister, bilgileri toplar ve net alım fiyatını geçmeden pazarlık eder. Gece 22:30–09:00 arası yazmaz. Sohbete personel yazınca bot susar.</p></div><div class="bt-sw"><a class="bt-tg" href="/api/wa/bot/aranacak" target="_blank" rel="noopener" style="text-decoration:none;color:#0f172a">📄 Aranacaklar datası (PDF)</a><a class="bt-tg" href="/api/wa/bot/aranacak?t=olumlu" target="_blank" rel="noopener" style="text-decoration:none;color:#0f172a">📄 Olumlular PDF</a></div><div class="bt-sw" id="btSw"></div></div><div id="btSt" style="font-size:13px;color:#475569;margin:-4px 0 10px"></div><div class="bt-k" id="btK"></div><div class="bt-l" id="btL"><div class="bt-em">Yükleniyor…</div></div></div>';
    let BUSY = false;
    view.querySelector('#btRoot').addEventListener('click', async e => {
      if (BUSY) return;
      const g = e.target.closest('[data-g]'); if (g) { S.g = g.dataset.g; return draw() }
      if (e.target.closest('[data-ben]')) { const v = prompt('Bot satıcıya hangi GERÇEK avantajları söyleyebilir? (ör. ekspertiz sonrası aynı gün ödeme, noter masrafı bizden, araç yerinde alınır). Boş bırakırsan hiçbir avantaj vaat etmez:', S.d.cfg.benefits || ''); if (v === null) return; try { await api('/api/wa/bot/cfg', { benefits: v }); toast('Kaydedildi'); load() } catch (er) { toast(er.message) } return }
      if (e.target.closest('[data-bud]')) { const v = prompt('Aylık yapay zekâ bütçesi ($). Dolunca bot cevap yazmayı durdurur:', S.d.cfg.budget || 90); if (!v) return; try { await api('/api/wa/bot/cfg', { budget: +v }); load() } catch (er) { toast(er.message) } return }
      const c = e.target.closest('[data-c]'); if (c) { const k = c.dataset.c; try { await api('/api/wa/bot/cfg', { [k]: !S.d.cfg[k] }); load() } catch (er) { toast(er.message) } return }
      const b = e.target.closest('[data-a]'); if (!b) return; const card = b.closest('[data-l]'); const lid = card.dataset.l, a = b.dataset.a; const x = S.d.items.find(i => i.lid === lid);
      if (a === 'chat') { if (window.HFWA) window.HFWA.cur = lid; if (typeof window.go === 'function') return window.go('wa:' + lid); location.hash = 'wa-' + lid; return location.reload() }
      if (a === 'kart') { if (typeof window.openLead === 'function') return window.openLead(lid); return toast('Kart bu sayfada açılamıyor') }
      if (a === 'share') { const t = x.car + (x.km ? ' · ' + (+x.km).toLocaleString('tr-TR') + ' km' : '') + (x.city ? ' · ' + x.city : '') + '\nFiyat: ' + tl(x.agreed || x.ask || x.offer) + (x.summary ? '\n' + x.summary : ''); try { await navigator.clipboard.writeText(t); toast('Paylaşım metni kopyalandı (satıcı bilgisi yok)') } catch (er) { prompt('Kopyala:', t) } return }
      let body = {};
      if (a === 'renego') { const v = prompt('Galericiler kaç TL daha düşük dedi?', '20000'); if (!v) return; body.amount = +String(v).replace(/\D/g, ''); if (!confirm('Bot satıcıyla yeniden konuşacak ve en fazla ' + tl((x.agreed || x.ask || x.offer || x.ceil) - body.amount) + ' teklif edecek. Onaylıyor musun?')) return }
      if (a === 'onay') { if (!confirm(x.car + ' · ' + tl(x.agreed || x.ask || x.offer) + ' onaylansın mı? Kapora süreci başlar; satıcıyı ekibiniz arayıp kaporayı netleştirmeli.')) return }
      if (a === 'olumlu') { const v = prompt('Anlaşılan rakam (boş bırakılabilir):', x.ask || x.offer || ''); if (v === null) return; body.amount = +String(v).replace(/\D/g, '') || 0 }
      BUSY = true; b.disabled = true;
      try { await api('/api/wa/bot/' + encodeURIComponent(lid) + '/' + a, body); toast({ on: 'Bot açıldı', off: 'Devraldın, bot sustu', olumsuz: 'Olumsuz işaretlendi', olumlu: 'Ön anlaşma işaretlendi', onay: 'Onaylandı, kapora için satıcıyı arayın', warm: 'Satıcıya "ekibimiz arayacak" mesajı gitti', called: 'Arandı olarak işaretlendi', renego: 'Bot yeniden pazarlığa başladı' }[a] || 'Tamam'); load() } catch (er) { toast(er.message) } finally { BUSY = false; b.disabled = false }
    });
    load(); clearInterval(TM); TM = setInterval(() => { if (!document.body.contains(view.querySelector('#btL'))) return clearInterval(TM); if (!document.hidden) load() }, 30000);
  }
  window.HFBot = { render };
})();
