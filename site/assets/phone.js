/* aracımkaça panel telefonu: Netsipp dahilisini tarayıcıda (WebRTC) çalıştırır.
   Numara ekranda gösterilmez; gelen aramada talep bilgisi /api/santral/who ile bulunur. */
(function () {
  'use strict';
  if (window.HFPhone) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = { ua: null, cfg: null, st: 'off', sess: null, pend: null, t0: 0, tmr: null, muted: false, ctx: null, ringT: null, info: null, err: '' };
  const CSS = `
#hfph{position:fixed;left:16px;bottom:16px;z-index:310;font-family:inherit}
#hfph .pill{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid #e2e8f0;border-radius:999px;padding:7px 14px 7px 10px;font-size:13px;font-weight:700;box-shadow:0 8px 20px -12px #0f172a55;cursor:pointer;color:#0f172a}
#hfph .pill i{width:10px;height:10px;border-radius:50%;background:#cbd5e1}#hfph .pill.ok i{background:#22c55e;box-shadow:0 0 0 3px #22c55e33}#hfph .pill.wait i{background:#f59e0b}#hfph .pill.bad i{background:#ef4444}
#hfph .pill small{font-weight:600;color:#64748b}
#hfcall{position:fixed;right:20px;bottom:20px;z-index:320;width:min(400px,calc(100vw - 24px));background:#0e1b2c;color:#fff;border-radius:20px;box-shadow:0 30px 60px -18px #000c;overflow:hidden;animation:hfin .35s cubic-bezier(.2,1.3,.4,1)}
@keyframes hfin{from{opacity:0;transform:translateY(24px) scale(.97)}}
#hfcall .hd{padding:16px 18px 10px;display:flex;gap:12px;align-items:flex-start}
#hfcall .av{width:50px;height:50px;border-radius:15px;background:#1f5eff;display:grid;place-items:center;font-size:22px;flex:none}
#hfcall.ring .av{animation:hfp 1.3s infinite}@keyframes hfp{0%{box-shadow:0 0 0 0 #22c55e99}70%{box-shadow:0 0 0 14px #22c55e00}}
#hfcall .k{display:block;font-size:12px;font-weight:700;color:#86efac}#hfcall.out .k{color:#93c5fd}
#hfcall b.n{display:block;font-size:18px;margin:2px 0}#hfcall .m{color:#b8c5e0;font-size:13px}#hfcall .nt{margin-top:8px;background:#fff1;border-radius:10px;padding:6px 10px;font-size:12.5px;color:#fde68a}
#hfcall .tm{font-variant-numeric:tabular-nums;font-size:13px;color:#b8c5e0;margin-left:auto;white-space:nowrap}
#hfcall .ac{display:flex;gap:8px;padding:6px 18px 16px}
#hfcall .ac button{flex:1;border:0;border-radius:12px;padding:11px 10px;font:inherit;font-weight:800;font-size:14px;cursor:pointer;color:#fff;background:#ffffff1a}
#hfcall .ac .g{background:#16a34a}#hfcall .ac .r{background:#dc2626}#hfcall .ac .on{background:#f59e0b;color:#1c1200}
#hfcall .ac button:hover{filter:brightness(1.1)}
#hfcall .gd{border-top:1px solid #ffffff14;padding:10px 18px 4px}#hfcall .gd h4{margin:0 0 6px;font-size:12px;color:#94a3b8;font-weight:800;letter-spacing:.04em;text-transform:uppercase;display:flex;justify-content:space-between}
#hfcall .ck{display:flex;gap:9px;align-items:flex-start;padding:5px 6px;border-radius:9px;cursor:pointer;font-size:13.5px}#hfcall .ck:hover{background:#ffffff0d}#hfcall .ck i{width:18px;height:18px;flex:none;border-radius:6px;border:2px solid #475569;display:grid;place-items:center;font-style:normal;font-size:12px;margin-top:1px}
#hfcall .ck.ok{color:#94a3b8;text-decoration:line-through}#hfcall .ck.ok i{background:#22c55e;border-color:#22c55e;color:#fff}#hfcall .ck small{display:block;color:#64748b;font-size:11.5px;text-decoration:none}
#hfcall .hint{margin:8px 18px 4px;background:#f59e0b;color:#1c1200;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:800;animation:hfin .3s}
#hfcall .inf{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#hfcall .inf span{background:#ffffff14;border-radius:8px;padding:2px 8px;font-size:12px;color:#cbd5e1}
#hfcall .mic{font-size:11px;color:#86efac;font-weight:700}#hfcall .mic.off{color:#64748b}
#hfrep{position:fixed;inset:0;z-index:330;background:#0f172a99;display:grid;place-items:center;padding:16px}#hfrep .bx{background:#fff;color:#0f172a;border-radius:20px;max-width:460px;width:100%;max-height:90vh;overflow:auto;box-shadow:0 30px 70px -20px #000a}
#hfrep .top{padding:18px 20px;background:linear-gradient(135deg,#1f5eff,#7c3aed);color:#fff;border-radius:20px 20px 0 0;display:flex;gap:14px;align-items:center}#hfrep .sc{width:64px;height:64px;border-radius:50%;background:#fff;color:#1f5eff;display:grid;place-items:center;font-size:22px;font-weight:900;flex:none}
#hfrep .top b{display:block;font-size:17px}#hfrep .top small{opacity:.85}#hfrep .bd{padding:16px 20px}#hfrep h5{margin:12px 0 6px;font-size:13px;color:#64748b}#hfrep ul{margin:0;padding-left:18px;font-size:14px}#hfrep li{margin:3px 0}#hfrep .ok{color:#0b7a43}#hfrep .no{color:#d92d20}
#hfrep .hfr-tip{position:static;transform:none;white-space:normal;color:#713f12;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:10px 12px;font-size:13.5px;margin-top:10px}#hfrep .bt{display:flex;gap:8px;padding:0 20px 18px}#hfrep .bt button{flex:1;border:0;border-radius:12px;padding:11px;font:inherit;font-weight:800;cursor:pointer}#hfrep .bt .p{background:#1f5eff;color:#fff}#hfrep .bt .s{background:#f1f5f9}
/* gelen arama: ortada açık renk kart */
#hfcall.ring{inset:0!important;margin:auto!important;height:max-content;width:min(560px,calc(100vw - 28px))!important;background:#fff;color:#0f172a;border-radius:28px;box-shadow:0 0 0 100vmax #0f172a8c,0 40px 90px -20px #0f172a;z-index:340;overflow:hidden}
#hfcall.ring .rtop{display:flex;align-items:center;gap:12px;padding:18px 22px;background:linear-gradient(135deg,#ecfdf5,#eff6ff);border-bottom:1px solid #e2e8f0}
#hfcall.ring .rdot{width:46px;height:46px;border-radius:50%;background:#16a34a;color:#fff;display:grid;place-items:center;font-size:20px;animation:hfp 1.3s infinite;flex:none}
#hfcall.ring .rk{font-size:12.5px;font-weight:800;color:#15803d;letter-spacing:.02em}#hfcall.ring .rn{font-size:23px;font-weight:900;line-height:1.15;color:#0f172a}
#hfcall.ring .rbody{display:grid;grid-template-columns:128px 1fr;gap:18px;padding:18px 22px 6px;align-items:center}
#hfcall.ring .rk2 svg{width:100%;height:auto;display:block}#hfcall.ring .rk2.none{display:none}#hfcall.ring .rbody.nok{grid-template-columns:1fr}
#hfcall.ring .rcar{font-size:18px;font-weight:800}#hfcall.ring .rsub{color:#64748b;font-size:13px;margin-top:2px}
#hfcall.ring .rch{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}#hfcall.ring .rch span{background:#f1f5f9;border-radius:8px;padding:4px 9px;font-size:12.5px;font-weight:700;color:#334155}
#hfcall.ring .rpr{margin-top:10px;font-size:13px;color:#64748b}#hfcall.ring .rpr b{color:#1d4ed8;font-size:17px}
#hfcall.ring .rdm{margin-top:8px;font-size:12.5px;color:#475569}#hfcall.ring .rnt{margin-top:10px;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:7px 10px;font-size:13px;color:#78350f}
#hfcall.ring .rwarn{margin:12px 22px 0;background:#eff6ff;border:1px solid #bfdbfe;color:#1e3a8a;border-radius:12px;padding:9px 12px;font-size:13px;font-weight:700}
#hfcall.ring .ac{padding:16px 22px 22px;gap:10px}#hfcall.ring .ac button{padding:16px 10px;font-size:17px;border-radius:16px;color:#fff}#hfcall.ring .ac .g{flex:2;background:#16a34a}#hfcall.ring .ac .r{background:#fff;color:#dc2626;border:2px solid #fecaca}
#hfcall.ring .rfw{padding:0 22px 18px;margin-top:-8px}#hfcall.ring .rfw>button{width:100%;border:1px dashed #cbd5e1;background:#f8fafc;color:#334155;border-radius:12px;padding:10px;font:inherit;font-weight:800;cursor:pointer}#hfcall.ring .rfw>button:hover{background:#f1f5f9}
#hfrfl{display:grid;gap:4px;margin-top:6px}#hfrfl>small{color:#64748b;padding:6px}#hfrfl button{display:flex;align-items:center;gap:10px;border:1px solid #e2e8f0;background:#fff;border-radius:10px;padding:10px 12px;font:inherit;font-weight:700;cursor:pointer;color:#0f172a}#hfrfl button:hover:not(:disabled){background:#f0fdf4;border-color:#86efac}#hfrfl button:disabled{opacity:.5;cursor:default}#hfrfl i{width:10px;height:10px;border-radius:50%;background:#cbd5e1;flex:none}#hfrfl i.ok{background:#22c55e}#hfrfl i.busy{background:#f59e0b}#hfrfl small{margin-left:auto;color:#64748b;font-size:12px;font-weight:600}
/* görüşme ekranı: açık tema */
#hfscr{position:fixed;inset:0;z-index:315;background:#eef2f7;display:grid;grid-template-rows:auto 1fr;animation:hfin .3s;color:#0f172a}
#hfscr .bar{display:flex;align-items:center;gap:12px;padding:10px 18px;background:#fff;border-bottom:1px solid #e2e8f0;position:relative}
#hfscr .bar .av{width:42px;height:42px;border-radius:50%;background:#dcfce7;color:#15803d;display:grid;place-items:center;font-size:18px;flex:none}
#hfscr .bar b{font-size:17px;display:block}#hfscr .bar small{color:#16a34a;font-size:12.5px;font-weight:700}
#hfscr .bar .tm2{font-variant-numeric:tabular-nums;font-size:22px;font-weight:800;margin-left:auto;margin-right:4px;color:#0f172a}
#hfscr .bar button{border:1px solid #e2e8f0;border-radius:12px;padding:10px 15px;font:inherit;font-weight:800;cursor:pointer;color:#0f172a;background:#fff}#hfscr .bar button:hover{background:#f8fafc}
#hfscr .bar .r{background:#dc2626;border-color:#dc2626;color:#fff}#hfscr .bar .r:hover{background:#b91c1c}#hfscr .bar .on{background:#fef3c7;border-color:#fcd34d}
#hfscr .bd{display:grid;grid-template-columns:minmax(0,1fr) 370px;min-height:0}
#hfscr .side{background:#fff;border-left:1px solid #e2e8f0;overflow:auto;padding-bottom:16px}
#hfscr .side .ai{display:flex;gap:10px;align-items:center;padding:16px 18px 6px}#hfscr .side .ai span{width:36px;height:36px;border-radius:12px;background:linear-gradient(135deg,#4f46e5,#7c3aed);display:grid;place-items:center;flex:none;color:#fff}#hfscr .side .ai b{display:block;font-size:15px}#hfscr .side .ai small{color:#64748b;font-size:12px}
#hfscr .gd{padding:8px 18px 4px}#hfscr .gd h4{margin:0 0 6px;font-size:12px;color:#64748b;font-weight:800;letter-spacing:.04em;text-transform:uppercase;display:flex;justify-content:space-between}
#hfscr .ck{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:12px;cursor:pointer;font-size:14.5px;font-weight:600}#hfscr .ck:hover{background:#f8fafc}
#hfscr .ck i{width:20px;height:20px;flex:none;border-radius:7px;border:2px solid #cbd5e1;display:grid;place-items:center;font-style:normal;font-size:12px;margin-top:1px}
#hfscr .ck.ok{color:#94a3b8;text-decoration:line-through;font-weight:500}#hfscr .ck.ok i{background:#16a34a;border-color:#16a34a;color:#fff}#hfscr .ck small{display:block;color:#94a3b8;font-size:12px;font-weight:500;text-decoration:none;margin-top:1px}
#hfscr .hint{margin:10px 18px 4px;background:#fef3c7;border:1px solid #fcd34d;color:#78350f;border-radius:12px;padding:10px 12px;font-size:14px;font-weight:800;animation:hfin .3s}
#hfscr .mic{font-size:11px;color:#16a34a;font-weight:800}#hfscr .mic.off{color:#94a3b8}
#hfscr .nt2{margin:8px 18px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:8px 10px;font-size:13px;color:#78350f}
#hfscr .xfb{margin:10px 18px 2px;background:#ecfdf5;border:1px solid #86efac;border-radius:14px;padding:12px;display:flex;gap:10px;align-items:center;animation:hfin .3s}#hfscr .xfb b{font-size:14px;color:#14532d;flex:1}#hfscr .xfb button{border:0;border-radius:10px;background:#16a34a;color:#fff;font:inherit;font-weight:800;padding:9px 12px;cursor:pointer}
#hfscr .xf{position:absolute;right:18px;top:62px;width:300px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 24px 50px -16px #0f172a59;padding:8px;z-index:5}
#hfscr .xf h5{margin:6px 8px 8px;font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:.04em}#hfscr .xf button{display:flex;width:100%;align-items:center;gap:10px;border:0;background:none;padding:10px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;text-align:left}#hfscr .xf button:hover:not(:disabled){background:#f1f5f9}#hfscr .xf button:disabled{opacity:.5;cursor:default}
#hfscr .xf i{width:10px;height:10px;border-radius:50%;flex:none;background:#cbd5e1}#hfscr .xf i.ok{background:#22c55e}#hfscr .xf i.busy{background:#f59e0b}#hfscr .xf small{margin-left:auto;color:#64748b;font-weight:600;font-size:12px}
#hfscr .lft{overflow:auto;min-height:0}
#hfscr .cv{max-width:860px;margin:0 auto;padding:22px 24px 30px;display:grid;gap:14px}
#hfscr .cvload{padding:60px;text-align:center;color:#64748b}
#hfscr .cvnone{background:#fff;border-radius:20px;padding:22px 24px;font-size:15px;border:1px solid #e2e8f0}#hfscr .cvnone b{font-size:20px}#hfscr .cvnone ol{margin:8px 0 16px;padding-left:22px;line-height:1.9;font-weight:600}#hfscr .cvnone a{display:inline-block;background:#1d4ed8;color:#fff;border-radius:12px;padding:10px 16px;font-weight:800;text-decoration:none}
#hfscr .cvh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}#hfscr .cvh small{color:#64748b;font-weight:700}#hfscr .cvh h2{margin:2px 0 0;font-size:28px;line-height:1.15;letter-spacing:-.01em}#hfscr .cvh p{margin:4px 0 0;color:#475569}
#hfscr .pl{background:#fff;border:2px solid #0f172a;border-radius:8px;padding:5px 12px;font-weight:900;letter-spacing:.06em;white-space:nowrap}
#hfscr .pr{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}#hfscr .pb{display:block;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:13px 16px}#hfscr .pb small{display:block;color:#64748b;font-weight:700;font-size:12.5px}#hfscr .pb b{display:block;font-size:22px;margin-top:2px}
#hfscr .pb.main{background:linear-gradient(135deg,#1d4ed8,#4f46e5);border-color:transparent;color:#fff}#hfscr .pb.main small{color:#c7d2fe}
#hfscr .tl{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#hfscr .tl div{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px}#hfscr .tl small{color:#64748b;font-size:12px;font-weight:700}#hfscr .tl b{display:block;font-size:16.5px;margin-top:1px}
#hfscr .kr{background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:18px;display:grid;grid-template-columns:210px 1fr;gap:20px;align-items:center}#hfscr .ksvg svg{width:100%;height:auto;display:block}
#hfscr .kinfo h3,#hfscr .nts h3{margin:0 0 10px;font-size:15px}#hfscr .dm{display:inline-flex;align-items:center;gap:6px;margin:0 6px 6px 0;padding:5px 10px;border-radius:999px;background:#f8fafc;border:1px solid #e2e8f0;font-size:13px;font-weight:700}#hfscr .dm i{width:10px;height:10px;border-radius:3px;background:var(--c)}
#hfscr .kinfo .ok{color:#15803d;font-weight:700;margin:0}#hfscr .kinfo .dt{color:#475569;font-size:13px}#hfscr .lg{display:flex;flex-wrap:wrap;gap:12px;margin-top:12px;font-size:12px;color:#64748b}#hfscr .lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
#hfscr .nts{background:#fffbeb;border:1px solid #fde68a;border-radius:18px;padding:14px 16px}#hfscr .nts p{margin:4px 0;font-size:14.5px}
#hfscr a.full{justify-self:start;color:#1d4ed8;font-weight:800;text-decoration:none;font-size:14px}
@media(max-width:900px){#hfscr .tl{grid-template-columns:repeat(2,1fr)}#hfscr .kr{grid-template-columns:130px 1fr}#hfscr .cvh h2{font-size:21px}#hfscr .bd{grid-template-columns:1fr;grid-template-rows:auto 1fr}#hfscr .side{max-height:42vh;order:-1;border-left:0;border-bottom:1px solid #e2e8f0}#hfscr .bar{flex-wrap:wrap;gap:8px}#hfscr .bar .tm2{font-size:17px}#hfcall.ring .rbody{grid-template-columns:96px 1fr}}
@media(max-width:640px){#hfcall{left:12px;right:12px;top:12px;bottom:auto;width:auto}#hfph{left:10px;bottom:10px}}`;

  const CK = [['tanit', 'Kendini ve şirketi tanıt', /arac[ıi]m ?ka[çc]a|hemen ?fiyat|arıyorum|ben \w+|merhaba/i, '“Merhaba, aracımkaça’dan arıyorum…”'], ['km', 'Kilometreyi teyit et', /kilometre|\bkm\b|bin kilometre|kaç bin/i, '“Aracın kilometresi … doğru mu?”'], ['hasar', 'Boya, değişen ve tramer sor', /boya|değişen|tramer|hasar|kaza/i, '“Boyalı ya da değişen parçası var mı, tramer kaydı?”'], ['sebep', 'Satma sebebini ve zamanını sor', /neden sat|niye sat|ne zaman sat|satma sebeb|acil mi|ne zaman düşün/i, '“Ne zaman satmayı düşünüyorsunuz?”'], ['eksper', 'Ekspertiz randevusunu sor', /eksper/i, '“Aracı ekspertize getirebilir misiniz?”'], ['fiyat', 'Fiyatın gerekçesini anlat', /\bfiyat(?! ?al\b)|teklif|emsal|\bilan|piyasa/i, '“Benzer ilanlara ve hasar kaydına göre…”'], ['sonraki', 'Net gün ve saat al', /randevu|yarın|bugün|saat|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar/i, '“Yarın saat 11 uygun mu?”']];
  const G = { done: {}, txt: '', rec: null, hintT: null, hint: '', lines: [], flags: {} };
  const RISK = [['numara', 'Kendi numarasını verdi / numara istedi', /numaram|beni (bu|şu) numaradan|kendi numaram|şahsi numara|özelden (ara|yaz)|whatsapp(ım)?dan yaz|numaranı (ver|at)|cebimden/i], ['disari', 'Şirket dışı alım teklifi', /ben (alırım|alayım|alabilirim)|aramızda kalsın|şirkete söyleme|şirket(e)? (bildirme|haber verme)|kendim (alırım|alayım)|dışarıdan (alalım|satalım)|elden (satalım|verelim)|benim galeri|tanıdık galeri/i], ['rakip', 'Rakibe yönlendirme', /başka (bir )?(firmaya|galeriye) (sat|git)|arabam\.?com('a|a) (sat|koy)|sahibinden('e|e) (koy|sat)|biz(den)? (alma|almayın)/i], ['kaba', 'Kaba / uygunsuz konuşma', /\b(salak|aptal|gerizekalı|geri zekalı|mal mısın|siktir|lan|defol|kapa çeneni|beyinsiz|ahmak)\b/i]];
  function guideReset() { G.done = {}; G.txt = ''; G.hint = ''; G.lines = []; G.flags = {}; clearInterval(G.hintT) }
  function hear(t) { G.txt += ' ' + t; G.lines.push({ s: Math.max(0, Math.round((Date.now() - P.t0) / 1000)), m: String(t).trim().slice(0, 300) }); if (G.lines.length > 400) G.lines.shift(); RISK.forEach(r => { if (!G.flags[r[0]] && r[2].test(t)) G.flags[r[0]] = { k: r[0], l: r[1], m: String(t).trim().slice(0, 200), s: Math.round((Date.now() - P.t0) / 1000) } }); let ch = 0; CK.forEach(c => { if (!G.done[c[0]] && c[2].test(t)) { G.done[c[0]] = 'auto'; ch = 1 } }); if (ch) paintGuide() }
  function micStart() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { G.mic = false; return }
    try { const r = new SR(); r.lang = 'tr-TR'; r.continuous = true; r.interimResults = true; r.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) hear(e.results[i][0].transcript); else if (e.results[i][0].transcript.length > 8) { const t = e.results[i][0].transcript; CK.forEach(c => { if (!G.done[c[0]] && c[2].test(t)) { G.done[c[0]] = 'auto'; paintGuide() } }) } }; r.onend = () => { if (G.rec === r && P.sess) try { r.start() } catch (e) {} }; r.onerror = () => {}; r.start(); G.rec = r; G.mic = true } catch (e) { G.mic = false }
  }
  function micStop() { const r = G.rec; G.rec = null; if (r) try { r.stop() } catch (e) {} }
  function nextHint() { const sec = (Date.now() - P.t0) / 1000; const order = sec > 150 ? ['eksper', 'sonraki', 'fiyat', 'hasar', 'km', 'sebep'] : sec > 70 ? ['hasar', 'km', 'eksper', 'sebep'] : sec > 25 ? ['tanit', 'km'] : []; const m = order.find(k => !G.done[k]); const c = CK.find(x => x[0] === m); G.hint = c ? '⚠ ' + c[1] + ' — ' + c[3] : ''; paintGuide() }
  function guideHTML() { const n = CK.filter(c => G.done[c[0]]).length; return (G.hint ? '<div class="hint">' + esc(G.hint) + '</div>' : '') + '<div class="gd"><h4><span>Konuşma rehberi · ' + n + '/' + CK.length + '</span><span class="mic' + (G.mic ? '' : ' off') + '">' + (G.mic ? '● dinliyor' : 'elle işaretle') + '</span></h4>' + CK.map(c => '<div class="ck' + (G.done[c[0]] ? ' ok' : '') + '" data-ck="' + c[0] + '"><i>' + (G.done[c[0]] ? '✓' : '') + '</i><div>' + esc(c[1]) + (G.done[c[0]] ? '' : '<small>' + esc(c[3]) + '</small>') + '</div></div>').join('') + '</div>' }
  function paintGuide() { const g = document.getElementById('hfguide'); if (g) g.innerHTML = guideHTML() }
  function report(info, dur) {
    const ok = CK.filter(c => G.done[c[0]]), miss = CK.filter(c => !G.done[c[0]]); const score = Math.round(ok.length / CK.length * 100);
    const TIP = { tanit: 'Görüşmeye kendini ve şirketi tanıtarak başla; güven ilk 10 saniyede kurulur.', km: 'Kilometreyi mutlaka teyit et; fiyat farkının en büyük sebeplerinden.', hasar: 'Boya, değişen ve tramer sorulmadan verilen fiyat ekspertizde bozulur.', sebep: 'Satma sebebi ve zamanı, müşterinin aciliyetini gösterir; pazarlığı buna göre yap.', eksper: 'Ekspertiz randevusu istenmeden kapatılan görüşme genelde satışa dönmez.', fiyat: 'Fiyatı söylerken gerekçesini (emsal ilanlar, hasar) anlat; itirazı azaltır.', sonraki: 'Görüşmeyi net bir gün ve saatle bitir: “Yarın 11:00 uygun mu?”' };
    const short = dur < 40; const tip = short ? 'Görüşme çok kısa sürdü (' + dur + ' sn). Müşteri meşgulse geri arama saatini mutlaka al.' : miss.length ? TIP[miss[0][0]] : 'Tüm adımları tamamladın, harika görüşme!';
    const R = { t: Date.now(), dur, score, ok: ok.map(c => c[1]), miss: miss.map(c => c[1]), lid: info.lid || '', name: info.name || '', tip, lines: G.lines.slice(-300), flags: Object.values(G.flags), mic: !!G.mic, dir: info.dir || 'out' };
    const d = document.createElement('div'); d.id = 'hfrep';
    d.innerHTML = '<div class="bx"><div class="top"><span class="sc">' + score + '</span><div><b>Görüşme raporu</b><small>' + esc(info.name || '') + ' · ' + Math.floor(dur / 60) + ' dk ' + (dur % 60) + ' sn</small></div></div><div class="bd">' + (ok.length ? '<h5>Yaptıkların</h5><ul>' + ok.map(c => '<li class="ok">✓ ' + esc(c[1]) + '</li>').join('') + '</ul>' : '') + (miss.length ? '<h5>Unuttukların</h5><ul>' + miss.map(c => '<li class="no">✕ ' + esc(c[1]) + '</li>').join('') + '</ul>' : '') + '<div class="hfr-tip">💡 ' + esc(tip) + '</div></div><div class="bt">' + (info.lid && window.HFPhone.openLead ? '<button class="p" data-r="lead">Talebi güncelle</button>' : '') + '<button class="s" data-r="x">Kapat</button></div></div>';
    document.body.appendChild(d); d.onclick = e => { const b = e.target.closest('[data-r]'); if (e.target === d || (b && b.dataset.r === 'x')) d.remove(); if (b && b.dataset.r === 'lead') { d.remove(); window.HFPhone.openLead(info.lid) } };
    try { fetch('/api/santral/report', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(R) }) } catch (e) {}
    if (window.HFPhone.onReport) try { window.HFPhone.onReport(R) } catch (e) {}
  }

  function ui() {
    if ($('#hfph')) return;
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'hfph'; d.innerHTML = '<div class="pill" title="Panel telefonu"><i></i><span>Telefon</span><small></small></div><audio id="hfaud" autoplay playsinline></audio>';
    document.body.appendChild(d);
    d.querySelector('.pill').onclick = () => { if (P.st !== 'ok') start(true); else toast('Telefon hazır · dahili ' + (P.cfg && P.cfg.dahili)) };
    pill();
  }
  function pill() {
    const p = $('#hfph .pill'); if (!p) return;
    const M = { off: ['', 'Telefon kapalı', 'açmak için tıkla'], wait: ['wait', 'Bağlanıyor…', ''], ok: ['ok', 'Telefon hazır', P.cfg ? 'dahili ' + P.cfg.dahili : ''], bad: ['bad', 'Telefon bağlanamadı', P.err || 'tekrar dene'], none: ['bad', 'Telefon yok', P.err] };
    const x = M[P.st] || M.off; p.className = 'pill ' + x[0]; p.querySelector('span').textContent = x[1]; p.querySelector('small').textContent = x[2] ? '· ' + x[2] : '';
  }
  function toast(m) { if (window.toast) try { window.toast(m); return } catch (e) {} console.log('[telefon]', m) }

  async function start(user) {
    if (!window.JsSIP) { P.st = 'bad'; P.err = 'kütüphane yüklenmedi'; pill(); return }
    if (P.ua && (P.st === 'ok' || P.st === 'wait')) return;
    try {
      const r = await fetch('/api/santral/sip', { credentials: 'same-origin', cache: 'no-store' }); const c = await r.json();
      if (!c.ok) { P.st = 'none'; P.err = c.reason || ''; pill(); if (user) toast(c.reason || 'Telefon ayarlanmadı'); return }
      P.cfg = c;
    } catch (e) { P.st = 'bad'; P.err = 'sunucu'; pill(); return }
    P.st = 'wait'; pill();
    const sock = new JsSIP.WebSocketInterface(P.cfg.ws);
    const ua = new JsSIP.UA({ sockets: [sock], uri: 'sip:' + P.cfg.user + '@' + P.cfg.host, password: P.cfg.pass, display_name: P.cfg.name || P.cfg.dahili, register: true, session_timers: false, connection_recovery_min_interval: 3, connection_recovery_max_interval: 30, user_agent: 'aracimkaca-panel' });
    P.ua = ua;
    ua.on('registered', () => { P.st = 'ok'; P.err = ''; pill(); hb() });
    ua.on('unregistered', () => { if (P.st === 'ok') { P.st = 'off'; pill() } });
    ua.on('registrationFailed', e => { P.st = 'bad'; P.err = (e && e.cause) || 'kayıt hatası'; pill() });
    ua.on('disconnected', () => { if (P.st !== 'bad') { P.st = 'wait'; pill() } });
    ua.on('newRTCSession', e => onSession(e.session, e.originator));
    ua.start();
  }

  function watch(sess) { const pc = sess.connection; if (!pc || pc._hfw) return; pc._hfw = 1; pc.addEventListener('connectionstatechange', () => { if (['failed', 'closed'].includes(pc.connectionState) && P.sess === sess) { try { sess.terminate() } catch (e) {} end('Bağlantı kapandı') } }); let last = -1, still = 0; const iv = setInterval(async () => { if (P.sess !== sess) { clearInterval(iv); return } try { const st = await pc.getStats(); let n = 0; st.forEach(r => { if (r.type === 'inbound-rtp' && r.kind === 'audio') n += r.packetsReceived || 0 }); if (n === last && P.live && sess.isEstablished && sess.isEstablished()) { still++; if (still >= 3) { clearInterval(iv); try { sess.terminate() } catch (e) {} end('Karşı taraf kapattı') } } else still = 0; last = n } catch (e) {} }, 3000) }
  function attach(sess) {
    const pc = sess.connection; if (!pc) return; watch(sess);
    const play = () => { const a = $('#hfaud'); const st = new MediaStream(); pc.getReceivers().forEach(r => r.track && st.addTrack(r.track)); a.srcObject = st; a.play().catch(() => {}) };
    pc.addEventListener('track', play); play();
  }
  const OPTS = { mediaConstraints: { audio: true, video: false }, pcConfig: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }, rtcOfferConstraints: { offerToReceiveAudio: true, offerToReceiveVideo: false } };

  // Sunucuya "panel açık" sinyali; sunucu güncellenince boşta olan paneli kendiliğinden yeniler
  function hb() { if (P.st !== 'ok') return; fetch('/api/santral/hb', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ busy: !!(P.sess && P.live) }) }).then(r => r.json()).then(j => { if (!j.v) return; if (P.ver && P.ver !== j.v && !P.sess) location.reload(); P.ver = P.ver || j.v }).catch(() => {}) }
  // Başka sekmedeyken de gelen arama görünsün: masaüstü bildirimi + sekme başlığı yanıp söner
  function alertOn(I) { try { if (window.Notification && Notification.permission === 'granted' && document.hidden) { P.ntf = new Notification('📞 Gelen arama', { body: (I.name || 'Bilinmeyen numara') + (I.car ? ' · ' + I.car : '') + '\nAçmak için tıkla', requireInteraction: true, tag: 'hfcall' }); P.ntf.onclick = () => { window.focus(); P.ntf.close() } } } catch (e) {} clearInterval(P.ttl); P.t0t = P.t0t || document.title; let k = 0; P.ttl = setInterval(() => { document.title = (k++ % 2) ? '📞 GELEN ARAMA' : P.t0t }, 900) }
  function alertOff() { clearInterval(P.ttl); if (P.t0t) { document.title = P.t0t; P.t0t = '' } try { P.ntf && P.ntf.close() } catch (e) {} P.ntf = null }
  setInterval(hb, 30000);
  // kullanılan cihaz/sekme öne gelince dahiliyi yeniden kaydet: arkada açık kalmış eski bir sekme aramaları çalmasın
  const reReg = () => { if (document.visibilityState === 'visible' && P.ua && P.st === 'ok' && !P.sess) try { P.ua.register() } catch (e) {} };
  document.addEventListener('visibilitychange', reReg); window.addEventListener('focus', reReg);
  async function onSession(sess, orig) {
    if (P.sess && P.sess !== sess) { try { sess.terminate({ status_code: 486, reason_phrase: 'Busy Here' }) } catch (e) {} return }
    P.sess = sess; P.muted = false; P.cardD = null;
    // ICE adaylarını uzun süre bekleme: ilk dış (srflx) aday gelince ya da 1 sn sonra cevabı gönder (yoksa santral dahili kolunu düşürüyor)
    { let it; sess.on('icecandidate', e => { if (e.candidate && / typ srflx /.test(e.candidate.candidate)) { clearTimeout(it); e.ready() } else { clearTimeout(it); it = setTimeout(() => e.ready(), 1000) } }) }
    const num = (sess.remote_identity && sess.remote_identity.uri && sess.remote_identity.uri.user) || '';
    const auto = P.pend && Date.now() - P.pend.t < 45000;
    if (orig === 'remote' && auto) {
      P.info = P.pend.info; P.pend = null; P.t0 = Date.now(); card('out-wait');
      sess.on('accepted', () => { if (!P.live) goLive() }); sess.on('confirmed', () => { P.t0 = Date.now(); if (!P.live) goLive() });
      sess.on('peerconnection', () => attach(sess)); try { sess.answer(OPTS) } catch (e) { end('Açılamadı') } attach(sess);
    } else if (orig === 'remote') {
      P.info = { name: 'Gelen arama', car: '', note: '', dir: 'in' }; P.quiet = 0;
      // Müşteriyle en son başka biri görüştüyse ve o kişinin paneli açıksa: önce onun telefonu çalar, burada 20 sn sessiz bekler
      const show = () => { if (P.sess !== sess || P.live) return; P.quiet = 0; card('ring'); ring(true) };
      let shown = false; const go = () => { if (!shown) { shown = true; show() } };
      const fb = setTimeout(go, 2500);
      fetch('/api/santral/who?n=' + encodeURIComponent(num), { credentials: 'same-origin' }).then(r => r.json()).then(w => { if (P.sess !== sess) return; P.info = w.found ? { me: w.isOwner ? w.owner : '', name: w.name, car: w.car + ' · #' + w.no, note: w.note, lid: w.lid, mine: w.mine, staff: w.staff, chips: w.chips || [], dir: 'in', owner: w.owner, ownerWhy: w.ownerWhy } : { me: w.isOwner ? w.owner : '', name: 'Bilinmeyen numara', car: w.num || '', note: '', dir: 'in', owner: w.owner, ownerWhy: w.ownerWhy };
        P.info.ownerBusy = !!w.ownerBusy; if (w.lid) fetch('/api/santral/card?id=' + encodeURIComponent(w.lid), { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(d => { if (d && P.sess === sess) { P.cardD = d; if (!P.live && !P.quiet && document.getElementById('hfcall')) card('ring') } }).catch(() => {}); if (w.isOwner) P.info.mine = true; if (w.owner && !w.isOwner && w.ownerOn && !w.ownerBusy && !shown) { clearTimeout(fb); shown = true; P.quiet = 1; P.waited = 0; setTimeout(() => { P.waited = 1; show() }, 30000); return }
        clearTimeout(fb); if (shown) card('ring'); else go() }).catch(() => {});
      const fwT = setInterval(() => { if (P.sess !== sess || P.live) { clearInterval(fwT); return } fetch('/api/santral/fwd', { credentials: 'same-origin' }).then(r => r.json()).then(j => { if (!j.fwd || P.sess !== sess || P.live) return; clearInterval(fwT); P.info = P.info || {}; P.info.fwdFrom = j.fwd.from; shown = true; clearTimeout(fb); P.quiet = 0; card('ring'); ring(true) }).catch(() => {}) }, 1500);
      sess.on('peerconnection', () => attach(sess));
      sess.on('confirmed', () => { clearInterval(fwT); ring(false); P.t0 = Date.now(); goLive() });
    }
    sess.on('ended', () => end('Görüşme bitti'));
    sess.on('failed', e => end(e && e.cause === 'Canceled' ? 'Arayan kapattı' : 'Arama kapandı'));
  }
  function goLive() { if (P.live) return; P.live = 1; setTimeout(hb, 50); guideReset(); micStart(); card('live'); G.hintT = setInterval(nextHint, 5000) }
  function end(msg) { setTimeout(hb, 300); xfStop(); if (P.quiet) { msg = ''; P.quiet = 0 } ring(false); clearInterval(P.tmr); clearInterval(G.hintT); micStop(); const wasLive = P.live, info = P.info || {}, dur = P.t0 ? Math.round((Date.now() - P.t0) / 1000) : 0; P.live = 0; P.sess = null; { const sc = document.getElementById('hfscr'); if (sc) sc.remove() } if (wasLive && dur > 3) { msg = ''; setTimeout(() => report(info, dur), 300) } const c = $('#hfcall'); if (c) c.remove(); if (msg) toast(msg); if (P.onEnd) try { P.onEnd() } catch (e) {} }

  const PARTS = ['Ön tampon', 'Kaput', 'Tavan', 'Bagaj', 'Arka tampon', 'Sol ön çamurluk', 'Sol ön kapı', 'Sol arka kapı', 'Sol arka çamurluk', 'Sağ ön çamurluk', 'Sağ ön kapı', 'Sağ arka kapı', 'Sağ arka çamurluk'], PST = ['Orijinal', 'Lokal boyalı', 'Boyalı', 'Değişen'], PCOL = ['#e2e8f0', '#fbbf24', '#3b82f6', '#ef4444'];
  function kroki(parts) { const T = i => '<title>' + PARTS[i] + ': ' + PST[parts[i] || 0] + '</title>'; const P = [[0, 'M120 17H240Q248 17 248 25V42Q248 50 240 50H120Q112 50 112 42V25Q112 17 120 17Z'], [1, 'M126 166V112Q126 80 180 79Q234 80 234 112V166Z'], [2, 'M146 214H214Q220 214 220 220V294Q220 300 214 300H146Q140 300 140 294V220Q140 214 146 214Z'], [3, 'M126 334H234V362Q234 377 219 378H141Q126 377 126 362Z'], [4, 'M120 401H240Q248 401 248 409V425Q248 433 240 433H120Q112 433 112 425V409Q112 401 120 401Z']];
    const side = o => [[o, '0,60 104,60 104,160 0,156'], [o + 1, '0,160 104,164 104,248 0,246'], [o + 2, '0,250 104,252 104,314 0,316'], [o + 3, '0,320 104,318 104,388 0,388']].map(([i, pts]) => '<polygon points="' + pts + '" fill="' + PCOL[parts[i] || 0] + '" stroke="#fff" stroke-width="3">' + T(i) + '</polygon>').join('');
    const clip = 'M8 72Q18 66 30 66Q46 66 52 74Q66 104 80 160Q100 210 104 252Q100 300 86 350Q78 378 74 382Q62 388 48 388Q24 386 15 375Q10 366 10 355L4 353A27.5 27.5 0 0 0 4 298V158A27.5 27.5 0 0 0 4 103Q5 82 8 72Z';
    return '<svg viewBox="0 0 360 450" role="img" aria-label="Hasar krokisi"><defs><clipPath id="hkc"><path d="' + clip + '"/></clipPath></defs><g clip-path="url(#hkc)">' + side(5) + '</g><g transform="matrix(-1 0 0 1 360 0)"><g clip-path="url(#hkc)">' + side(9) + '</g></g><path d="M112 122Q112 66 180 66Q248 66 248 122V360Q248 386 222 386H138Q112 386 112 360Z" fill="#f4f5f7" stroke="#cfd4db"/>' + P.map(([i, d]) => '<path d="' + d + '" fill="' + PCOL[parts[i] || 0] + '" stroke="#fff" stroke-width="3">' + T(i) + '</path>').join('') + '<path d="M128 171H232L222 210H138Z" fill="#fff" stroke="#d5d9df"/><path d="M147 304H213L229 330H131Z" fill="#fff" stroke="#d5d9df"/></svg>' }
  const TL = n => n ? Number(n).toLocaleString('tr-TR') + ' TL' : '—';
  function carHTML(d) {
    if (!d) return '<div class="cv"><div class="cvload">Araç bilgileri yükleniyor…</div></div>';
    if (d.none) return '<div class="cv"><div class="cvnone"><b>Bu numara kayıtlı değil</b><p>Konuşurken şunları sor ve not al:</p><ol><li>Marka, model, yıl</li><li>Kilometre</li><li>Boya, değişen, tramer</li><li>Şehir</li><li>Ne zaman satmak istiyor</li></ol><a href="/" target="_blank" rel="noopener">Siteden araç değerle ↗</a></div></div>';
    const dmg = (d.parts || []).map((v, i) => v ? '<span class="dm" style="--c:' + PCOL[v] + '"><i></i>' + PARTS[i] + ' · ' + PST[v] + '</span>' : '').join('');
    const tiles = [['Kilometre', d.km ? d.km.toLocaleString('tr-TR') + ' km' : '—'], ['Yakıt', d.fuel || '—'], ['Vites', d.gear || '—'], ['Renk', d.color || '—'], ['Tramer', d.tramer ? TL(d.tramer) : 'Yok'], ['Şehir', d.city || '—']];
    return '<div class="cv"><div class="cvh"><div><small>Talep #' + esc(d.no || '') + '</small><h2>' + esc(d.car || 'Araç') + '</h2>' + (d.version ? '<p>' + esc(d.version) + '</p>' : '') + '</div>' + (d.plate ? '<span class="pl">' + esc(d.plate) + '</span>' : '') + '</div>' +
      '<div class="pr"><div class="pb main"><small>Teklifimiz</small><b>' + TL(d.offer) + '</b></div><div class="pb"><small>Yapay zeka fiyatı</small><b>' + TL(d.ai) + '</b></div>' + (d.low && d.high ? '<div class="pb"><small>Piyasa aralığı</small><b>' + Math.round(d.low / 1000) + '–' + Math.round(d.high / 1000) + ' bin</b></div>' : '') + '</div>' +
      '<div class="tl">' + tiles.map(t => '<div><small>' + t[0] + '</small><b>' + esc(String(t[1])) + '</b></div>').join('') + '</div>' +
      '<div class="kr"><div class="ksvg">' + kroki(d.parts || []) + '</div><div class="kinfo"><h3>Hasar durumu</h3>' + (dmg || '<p class="ok">Tüm parçalar orijinal</p>') + (d.damage ? '<p class="dt">' + esc(d.damage) + '</p>' : '') + '<div class="lg">' + PST.map((p, i) => '<span><i style="background:' + PCOL[i] + '"></i>' + p + '</span>').join('') + '</div></div></div>' +
      (d.notes && d.notes.length ? '<div class="nts"><h3>Notlar</h3>' + d.notes.map(n => '<p>📝 ' + esc(n.m) + '</p>').join('') + '</div>' : '') +
      '<a class="full" href="/degerleme/index.html?id=' + encodeURIComponent(d.id) + '" target="_blank" rel="noopener">Talebin tüm detayını aç ↗</a></div>' }
  // ---- aktarma: müsait personele geçici aktar, asıl sahibi müsait olunca ona geri aktar ----
  const staffList = () => fetch('/api/santral/staff', { credentials: 'same-origin' }).then(r => r.json()).then(j => j.staff || []).catch(() => []);
  function xfMenu() { const sc = document.getElementById('hfscr'); if (!sc) return; const old = sc.querySelector('.xf'); if (old) { old.remove(); return } const m = document.createElement('div'); m.className = 'xf'; m.innerHTML = '<h5>Kime aktarılsın?</h5><div style="padding:10px;color:#64748b;font-size:13px">Yükleniyor…</div>'; sc.querySelector('.bar').appendChild(m);
    staffList().then(L => { if (!m.isConnected) return; m.innerHTML = '<h5>Kime aktarılsın?</h5>' + (L.length ? L.map(u => { const ok = u.on && !u.busy; return '<button data-x="xto" data-dh="' + esc(u.dahili) + '" data-n="' + esc(u.name) + '"' + (ok ? '' : ' disabled') + '><i class="' + (ok ? 'ok' : u.busy ? 'busy' : '') + '"></i>' + esc(u.name) + '<small>' + (ok ? 'Müsait' : u.busy ? 'Görüşmede' : 'Panel kapalı') + '</small></button>' }).join('') : '<div style="padding:10px;color:#64748b;font-size:13px">Başka personel yok</div>') }) }
  function xfer(dh, name) { if (!P.sess || !dh || !P.cfg) return; const m = document.querySelector('#hfscr .xf'); if (m) m.remove(); const sess = P.sess; let done = false;
    const ok = () => { if (done) return; done = true; try { sess.terminate() } catch (e) {} end(name + ' kişisine aktarıldı') };
    // 2. yol: santralin kör aktarma tuş kodu (## + dahili)
    const dtmf = () => { if (done || P.sess !== sess) return; try { const T = window.JsSIP && JsSIP.C && JsSIP.C.DTMF_TRANSPORT; sess.sendDTMF('##' + dh, Object.assign({ duration: 160, interToneGap: 140 }, T ? { transportType: T.RFC2833 } : {})); toast(name + ' kişisine aktarılıyor (tuş kodu)…'); P.xfDT = setTimeout(() => { if (!done && P.sess === sess) toast('Aktarma olmadıysa santral tuş kodu farklı olabilir; yöneticiye bildir') }, 9000) } catch (e) { toast('Aktarılamadı') } };
    // 1. yol: SIP REFER
    toast(name + ' kişisine aktarılıyor…'); let fb = setTimeout(dtmf, 4000);
    try { sess.refer('sip:' + dh + '@' + P.cfg.host, { eventHandlers: { accepted: () => { clearTimeout(fb); ok() }, failed: () => { clearTimeout(fb); dtmf() }, requestFailed: () => { clearTimeout(fb); dtmf() } } }) } catch (e) { clearTimeout(fb); dtmf() } }
  function xfStart() { const I = P.info || {}; if (P.xfT || !I.owner || I.mine || I.owner === I.me) return; const chk = () => { if (!P.sess || !P.live) return; staffList().then(L => { const u = L.find(x => x.name === I.owner); const box = document.getElementById('hfxfb'); if (!box) return; box.innerHTML = u && u.on && !u.busy ? '<div class="xfb"><b>✅ ' + esc(u.name) + ' artık müsait. Müşteriyi ona aktar.</b><button data-x="xto" data-dh="' + esc(u.dahili) + '" data-n="' + esc(u.name) + '">Aktar</button></div>' : '' }) }; chk(); P.xfT = setInterval(chk, 5000) }
  function xfStop() { clearInterval(P.xfT); P.xfT = null }
  function screen(mode) {
    const I = P.info || {}; let c = document.getElementById('hfscr');
    if (!c) { const old = document.getElementById('hfcall'); if (old) old.remove(); c = document.createElement('div'); c.id = 'hfscr'; document.body.appendChild(c);
      c.innerHTML = '<div class="bar"><span class="av">🎧</span><div><b>' + esc(I.name || '') + '</b><small id="hfst"></small></div><span class="tm2" id="hftm"></span><button data-x="xf">↪ Aktar</button><button data-x="mute"></button><button class="r" data-x="hang">Görüşmeyi bitir</button></div><div class="bd"><div class="lft" id="hfcar">' + carHTML(null) + '</div><div class="side"><div id="hfxfb"></div><div class="ai"><span>🤖</span><div><b>Yapay zeka asistanı</b><small>Konuşmanı takip ediyor, unuttuğunu hatırlatır</small></div></div><div id="hfguide"></div></div></div>';
      c.onclick = e => { const b = e.target.closest('[data-x]'); if (b && P.sess) { if (b.dataset.x === 'hang') { try { P.sess.terminate() } catch (er) {} end('') } if (b.dataset.x === 'xf') xfMenu(); if (b.dataset.x === 'xto') xfer(b.dataset.dh, b.dataset.n); if (b.dataset.x === 'mute') { P.muted = !P.muted; try { P.muted ? P.sess.mute({ audio: true }) : P.sess.unmute({ audio: true }) } catch (er) {} muteBtn() } } const k = e.target.closest('[data-ck]'); if (k) { const id = k.dataset.ck; G.done[id] = G.done[id] ? 0 : 'manual'; paintGuide() } };
      const lid = I.lid; if (lid && P.cardD) { const el = document.getElementById('hfcar'); if (el) el.innerHTML = carHTML(P.cardD) } else if (lid) fetch('/api/santral/card?id=' + encodeURIComponent(lid), { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(d => { const el = document.getElementById('hfcar'); if (el && d) el.innerHTML = carHTML(d) }).catch(() => {}); else { const el = document.getElementById('hfcar'); if (el) el.innerHTML = carHTML({ none: 1 }) } }
    xfStart();
    const st = document.getElementById('hfst'); if (st) st.textContent = mode === 'out-wait' ? 'Müşteri aranıyor…' : 'Görüşmede';
    muteBtn(); paintGuide(); clearInterval(P.tmr); const f = () => { const t = Math.floor((Date.now() - P.t0) / 1000), el = document.getElementById('hftm'); if (el) el.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }; f(); P.tmr = setInterval(f, 1000);
  }
  function muteBtn() { const b = document.querySelector('#hfscr [data-x="mute"]'); if (b) { b.textContent = P.muted ? '🔇 Sesi aç' : '🎙 Sessize al'; b.className = P.muted ? 'on' : '' } }
  function card(mode) {
    if ((mode === 'live' || mode === 'out-wait') && P.info && (P.info.lid || mode === 'live')) return screen(mode);
    let c = $('#hfcall'); if (!c) { c = document.createElement('div'); c.id = 'hfcall'; document.body.appendChild(c) }
    const I = P.info || {}; c.className = mode === 'ring' ? 'ring' : 'out';
    if (mode === 'ring') {
      const d = P.cardD, k = I.fwdFrom ? '↪ ' + I.fwdFrom + ' bu aramayı sana yönlendirdi' : I.ownerBusy && I.owner ? 'Gelen arama · ' + I.owner + ' şu an görüşmede' : I.owner && I.owner !== I.me ? 'Gelen arama · en son ' + I.owner + ' görüştü' + (P.waited ? ', açmadı' : '') : I.mine ? 'Gelen arama · senin müşterin' : 'Gelen arama';
      const dm = d ? (d.parts || []).map((v, i) => v ? PARTS[i] : '').filter(Boolean) : [];
      const ch = d ? [d.km ? d.km.toLocaleString('tr-TR') + ' km' : '', d.fuel, d.gear, d.tramer ? 'Tramer ' + TL(d.tramer) : 'Tramer yok'].filter(Boolean) : (I.chips || []);
      c.innerHTML = '<div class="rtop"><span class="rdot">📞</span><div><div class="rk">' + esc(k) + '</div><div class="rn">' + esc(I.name || 'Gelen arama') + '</div></div></div>' +
        '<div class="rbody' + (d ? '' : ' nok') + '">' + (d ? '<div class="rk2">' + kroki(d.parts || []) + '</div>' : '') + '<div><div class="rcar">' + esc(d ? d.car : (I.car || 'Kayıtlı talep yok')) + '</div>' + (d && (d.version || d.city) ? '<div class="rsub">' + esc([d.version, d.city].filter(Boolean).join(' · ')) + '</div>' : '') +
        (ch.length ? '<div class="rch">' + ch.map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' : '') + (d && (d.offer || d.ai) ? '<div class="rpr">Teklifimiz <b>' + TL(d.offer || d.ai) + '</b></div>' : '') +
        (d ? '<div class="rdm">' + (dm.length ? '🎨 ' + esc(dm.slice(0, 4).join(', ')) + (dm.length > 4 ? ' +' + (dm.length - 4) : '') : '✅ Boya, değişen yok') + '</div>' : '') + (I.note ? '<div class="rnt">📝 ' + esc(I.note) + '</div>' : '') + '</div></div>' +
        (I.ownerBusy && I.owner ? '<div class="rwarn">Sen aç, ' + esc(I.owner) + ' müsait olunca ekrandan tek tıkla ona aktarırsın.</div>' : '') +
        '<div class="ac"><button class="g" data-x="ans">📞 Aç</button><button class="r" data-x="rej">Reddet</button></div><div class="rfw"><button data-x="rfw">↪ Başkasına aktar</button><div id="hfrfl"></div></div>';
      c.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || !P.sess) return; if (b.dataset.x === 'ans') { ring(false); try { P.sess.answer(OPTS); attach(P.sess) } catch (er) { end('Açılamadı') } } if (b.dataset.x === 'rej') { try { P.sess.terminate() } catch (er) {} end('') }
        if (b.dataset.x === 'rfw') { const box = document.getElementById('hfrfl'); if (box.innerHTML) { box.innerHTML = ''; return } box.innerHTML = '<small>Yükleniyor…</small>'; staffList().then(L => { box.innerHTML = L.length ? L.map(u => { const ok = u.on && !u.busy; return '<button data-x="rto" data-dh="' + esc(u.dahili) + '" data-n="' + esc(u.name) + '"' + (ok ? '' : ' disabled') + '><i class="' + (ok ? 'ok' : u.busy ? 'busy' : '') + '"></i>' + esc(u.name) + '<small>' + (ok ? 'Müsait' : u.busy ? 'Görüşmede' : 'Panel kapalı') + '</small></button>' }).join('') : '<small>Başka personel yok</small>' }) }
        if (b.dataset.x === 'rto') { const n = b.dataset.n, sess = P.sess, nm = (P.info || {}).name || ''; fetch('/api/santral/fwd', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ to: n, name: nm }) }).catch(() => {}); P.quiet = 1; try { sess.terminate({ status_code: 486, reason_phrase: 'Busy Here' }) } catch (er) {} end(''); toast('📞 Arama ' + n + ' kişisine yönlendirildi') } };
      return;
    }
    const k = mode === 'ring' ? 'Gelen arama' + (I.owner && I.owner !== I.me ? ' · en son ' + esc(I.owner) + ' görüştü' + (P.waited ? ', açmadı' : '') : I.mine ? ' · senin müşterin' : I.staff ? ' · ' + esc(I.staff) + ' müşterisi' : '') : mode === 'out-wait' ? 'Müşteri aranıyor…' : 'Görüşmede';
    c.innerHTML = '<div class="hd"><span class="av">' + (mode === 'ring' ? '📞' : '🎧') + '</span><div style="flex:1;min-width:0"><span class="k">' + k + '</span><b class="n">' + esc(I.name || '') + '</b><div class="m">' + esc(I.car || '') + '</div>' + (I.chips && I.chips.length ? '<div class="inf">' + I.chips.map(x => '<span>' + esc(x) + '</span>').join('') + '</div>' : '') + (I.note ? '<div class="nt">📝 ' + esc(I.note) + '</div>' : '') + '</div><span class="tm" id="hftm"></span></div>' + (mode === 'live' ? '<div id="hfguide">' + guideHTML() + '</div>' : '') +
      '<div class="ac">' + (mode === 'ring' ? '<button class="g" data-x="ans">📞 Aç</button><button class="r" data-x="rej">Reddet</button>' : '<button data-x="mute" class="' + (P.muted ? 'on' : '') + '">' + (P.muted ? 'Sesi aç' : 'Sessize al') + '</button>' + (I.lid && window.HFPhone.openLead ? '<button data-x="lead">Talep</button>' : '') + '<button class="r" data-x="hang">Kapat</button>') + '</div>';
    c.onclick = e => { const b = e.target.closest('[data-x]'); if (!b || !P.sess) return; const x = b.dataset.x;
      if (x === 'ans') { ring(false); try { P.sess.answer(OPTS); attach(P.sess) } catch (er) { end('Açılamadı') } }
      if (x === 'rej' || x === 'hang') { try { P.sess.terminate() } catch (er) {} end('') }
      if (x === 'mute') { P.muted = !P.muted; P.muted ? P.sess.mute({ audio: true }) : P.sess.unmute({ audio: true }); card('live') }
      if (x === 'lead' && I.lid) window.HFPhone.openLead(I.lid) };
    c.addEventListener('click', e => { const k = e.target.closest('[data-ck]'); if (!k) return; const id = k.dataset.ck; G.done[id] = G.done[id] ? 0 : 'manual'; paintGuide() });
    clearInterval(P.tmr); if (mode === 'live') { const f = () => { const t = Math.floor((Date.now() - P.t0) / 1000), el = $('#hftm'); if (el) el.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') }; f(); P.tmr = setInterval(f, 1000) }
  }
  function ring(on) {
    clearInterval(P.ringT); if (!on) { alertOff(); return } alertOn(P.info || {});
    const beep = () => { try { P.ctx = P.ctx || new (window.AudioContext || window.webkitAudioContext)(); const c = P.ctx;[0, .45].forEach(o => [440, 480].forEach(f => { const os = c.createOscillator(), g = c.createGain(); os.frequency.value = f; g.gain.setValueAtTime(0, c.currentTime + o); g.gain.linearRampToValueAtTime(.06, c.currentTime + o + .03); g.gain.setValueAtTime(.06, c.currentTime + o + .35); g.gain.linearRampToValueAtTime(0, c.currentTime + o + .4); os.connect(g).connect(c.destination); os.start(c.currentTime + o); os.stop(c.currentTime + o + .42) })); navigator.vibrate && navigator.vibrate([200, 100, 200]) } catch (e) {} };
    beep(); P.ringT = setInterval(beep, 3000);
  }

  window.HFPhone = {
    init() { ui(); start(false); document.addEventListener('pointerdown', function once() { document.removeEventListener('pointerdown', once); try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission() } catch (e) {} try { P.ctx = P.ctx || new (window.AudioContext || window.webkitAudioContext)(); P.ctx.resume() } catch (e) {} }, { once: true }) },
    ready: () => P.st === 'ok',
    ensure() { if (P.st === 'ok') return Promise.resolve(true); if (P.ua && P.st !== 'wait') { try { P.ua.stop() } catch (e) {} P.ua = null } start(true); return new Promise(res => { let n = 0; const iv = setInterval(() => { if (P.st === 'ok' || ++n > 24) { clearInterval(iv); res(P.st === 'ok') } }, 250) }) },
    status: () => P.st + (P.err ? ' (' + P.err + ')' : ''),
    busy: () => !!P.sess,
    expect(info) { P.pend = { t: Date.now(), info: info || {} }; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia({ audio: true }).then(s => s.getTracks().forEach(t => t.stop())).catch(() => toast('Mikrofon izni gerekli'));
      // aynı dahili başka cihazda/sekmede de açıksa santral aramayı oraya gönderebiliyor: aramadan hemen önce bu cihazı yeniden kaydet, arama buraya gelsin
      return new Promise(res => { const ua = P.ua; if (!ua) return res(false); let done = false; const fin = ok => { if (done) return; done = true; try { ua.off && ua.off('registered', h) } catch (e) {} res(ok) }, h = () => fin(true); try { ua.on('registered', h); ua.register() } catch (e) { fin(false) } setTimeout(() => fin(false), 3000) }) },
    openLead: null,
    state: () => ({ st: P.st, err: P.err, dahili: P.cfg && P.cfg.dahili }),
    _t: { onSession: (a, b) => onSession(a, b), P },
    _demo(step) { ui(); if (step === 'ring') { P.sess = { terminate() {}, answer() {} }; P.info = { name: 'Ahmet Şahin', car: '2019 Fiat Egea · #230017', note: 'Fotoğrafları WhatsApp’tan atacak', lid: 'x', owner: 'Mehmet Demirer', ownerBusy: true, chips: ['80.000 km', 'Benzin', 'Manuel', 'YZ fiyatı 815.000 TL'] }; fetch('/api/santral/card?id=x').then(r => r.json()).then(d => { P.cardD = d; card('ring') }); card('ring'); return } if (step === 'live') { P.sess = { terminate() {}, mute() {}, unmute() {} }; P.info = { name: 'Ahmet Şahin', car: '2019 Fiat Egea · #230017', note: 'Fotoğrafları WhatsApp’tan atacak', lid: 'x', chips: ['80.000 km', 'Benzin', 'Manuel', 'YZ fiyatı 815.000 TL'] }; P.t0 = Date.now() - 95000; goLive(); hear('merhaba aracımkaça dan arıyorum aracınızın kilometresi doğru mu'); return } if (step === 'end') end('') }
  };
})();
