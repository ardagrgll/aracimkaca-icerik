/* aracımkaça · geri arama zamanı seçici (yönetim + çalışan) */
(function () {
  const pad = n => String(n).padStart(2, '0');
  const loc = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  window.HFcb = function (o) {
    o = o || {};
    return new Promise(res => {
      const w = document.createElement('div'); w.className = 'cbpk';
      const now = new Date(), ev = new Date(now); ev.setHours(18, 0, 0, 0); const tm = new Date(now); tm.setDate(tm.getDate() + 1); tm.setHours(10, 0, 0, 0);
      const Q = [['30 dk sonra', +now + 18e5], ['1 saat sonra', +now + 36e5], ['2 saat sonra', +now + 72e5], ['Bu akşam 18:00', +ev], ['Yarın 10:00', +tm]].filter(x => x[1] > +now);
      const init = o.t && o.t > Date.now() ? new Date(o.t) : new Date(+now + 36e5);
      w.innerHTML = '<div class="cbpk-b" role="dialog" aria-modal="true"><h3>📞 ' + (o.title || 'Ne zaman tekrar aranacak?') + '</h3>' + (o.sub ? '<p>' + o.sub + '</p>' : '') +
        '<div class="cbpk-q">' + Q.map(x => '<button type="button" data-t="' + x[1] + '">' + x[0] + '</button>').join('') + '</div>' +
        '<label>Tarih ve saat<input type="datetime-local" id="cbpkT" value="' + loc(init) + '" min="' + loc(now) + '"></label>' +
        '<label>Not (isteğe bağlı)<input type="text" id="cbpkN" maxlength="120" placeholder="ör. akşam müsaitmiş, eşiyle konuşacak" value="' + String(o.note || '').replace(/"/g, '&quot;') + '"></label>' +
        '<p class="cbpk-i">Zamanı gelince ' + (o.who ? o.who + ' adlı personelin' : 'personelin') + ' telefonuna bildirim gider.</p>' +
        '<div class="cbpk-a"><button type="button" class="x">Vazgeç</button><button type="button" class="ok">Kaydet</button></div></div>';
      document.body.appendChild(w);
      const T = w.querySelector('#cbpkT'), fin = v => { w.remove(); res(v) };
      w.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { T.value = loc(new Date(+b.dataset.t)); w.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)) });
      w.querySelector('.x').onclick = () => fin(null); w.addEventListener('click', e => { if (e.target === w) fin(null) });
      w.querySelector('.ok').onclick = () => { const t = new Date(T.value).getTime(); if (!t || isNaN(t)) { T.focus(); return } fin({ t, note: w.querySelector('#cbpkN').value.trim() }) };
    });
  };
  window.HFcbFmt = t => { if (!t) return ''; const d = new Date(t), n = new Date(), y = new Date(n); y.setDate(y.getDate() + 1); const hm = pad(d.getHours()) + ':' + pad(d.getMinutes()); return (d.toDateString() === n.toDateString() ? 'Bugün ' : d.toDateString() === y.toDateString() ? 'Yarın ' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) + ' ') + hm };
  const st = document.createElement('style');
  st.textContent = '.cbpk{position:fixed;inset:0;z-index:9990;background:rgba(14,27,44,.45);display:flex;align-items:center;justify-content:center;padding:16px}.cbpk-b{background:#fff;border-radius:18px;padding:20px;width:min(440px,100%);box-shadow:0 30px 60px -20px rgba(14,27,44,.5);font-family:inherit}.cbpk-b h3{margin:0 0 4px;font-size:18px}.cbpk-b p{margin:0 0 10px;color:#64748b;font-size:14px}.cbpk-q{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px}.cbpk-q button{border:1px solid #dbe3ef;background:#f5f7fa;border-radius:99px;padding:7px 12px;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}.cbpk-q button.on{background:#1f5eff;color:#fff;border-color:#1f5eff}.cbpk-b label{display:block;font-size:13px;font-weight:700;margin:8px 0 0}.cbpk-b input{display:block;width:100%;box-sizing:border-box;margin-top:4px;height:44px;border:1px solid #dbe3ef;border-radius:12px;padding:0 12px;font:inherit;font-size:15px}.cbpk-i{margin-top:10px!important;font-size:12.5px!important}.cbpk-a{display:flex;justify-content:flex-end;gap:8px;margin-top:14px}.cbpk-a button{border:0;border-radius:12px;padding:11px 18px;font:inherit;font-weight:800;cursor:pointer}.cbpk-a .x{background:#eef2f7;color:#0e1b2c}.cbpk-a .ok{background:#1f5eff;color:#fff}.cbb{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;border-radius:8px;padding:2px 7px;margin-bottom:4px;background:#fff7ed;color:#c2410c;cursor:pointer;white-space:nowrap}.cbb.late{background:#fef2f2;color:#dc2626}';
  document.head.appendChild(st);
})();
