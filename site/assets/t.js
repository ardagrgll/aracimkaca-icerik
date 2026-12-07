/* aracımkaça anonim ziyaret sayacı: çerez yok, ad/telefon gönderilmez */
(function(){try{
if(/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent))return;if(localStorage.getItem('hf-team'))return;
var k='hf-vid',v=localStorage.getItem(k);if(!v){v=Math.random().toString(36).slice(2,12)+Date.now().toString(36).slice(-4);localStorage.setItem(k,v)}
var src='';try{src=(JSON.parse(localStorage.getItem('hf-src')||'null')||{}).s||''}catch(e){}
var dev=/Mobi|Android|iPhone/i.test(navigator.userAgent)?'m':'d',sent={},st='',car='';
function go(e){try{var b=JSON.stringify({v:v,p:location.pathname,s:src,d:dev,e:e,st:st,car:car});if(navigator.sendBeacon&&e!=='hb')navigator.sendBeacon('/api/t',new Blob([b],{type:'application/json'}));else fetch('/api/t',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true}).catch(function(){})}catch(x){}}
var PX='2364759427670097';/* Meta Pixel ID */
var fb=function(){},CK='hf-ck';
function px(){if(window.fbq||!PX)return;!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',PX);fbq('track','PageView');fb=function(a,b,c){try{fbq(a,b,c||{})}catch(x){}};for(var k in sent)if(FBE[k])fb(FBE[k][0],FBE[k][1])}
function bar(){if(!PX||/^\/(arac|yonetim|calisan|giris)\//.test(location.pathname))return;var d=document.createElement('div');d.id='hfck';d.innerHTML='<style>#hfck{position:fixed;left:10px;right:10px;bottom:10px;z-index:2147483000;max-width:520px;margin:0 auto;background:rgba(14,27,44,.96);color:#e8eefc;font:13px/1.4 "Plus Jakarta Sans",system-ui,sans-serif;border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:center;box-shadow:0 8px 30px rgba(0,0,0,.25)}#hfck a{color:#8fb3ff}#hfck span{flex:1}#hfck button{border:0;border-radius:10px;padding:8px 12px;font:700 13px inherit;cursor:pointer}#hfck .y{background:#1f5eff;color:#fff}#hfck .n{background:transparent;color:#9fb0cc}</style><span>Reklamlarımızı ölçmek için çerez kullanıyoruz. <a href="/gizlilik/">Detay</a></span><button class="n">Reddet</button><button class="y">Kabul et</button>';function ans(v){try{localStorage.setItem(CK,v)}catch(x){}d.remove();if(v==='1')px()}d.querySelector('.y').onclick=function(){ans('1')};d.querySelector('.n').onclick=function(){ans('0')};(document.body||document.documentElement).appendChild(d)}
var FBE={form:['trackCustom','DegerlemeBasladi'],tel:['track','Contact'],call:['track','Contact'],lead:['track','Lead']};
window.hfT=function(e){if(sent[e])return;sent[e]=1;go(e);if(FBE[e])fb(FBE[e][0],FBE[e][1])};
window.hfS=function(s,c){if(s===st&&(c||'')===car)return;st=s;if(c)car=String(c).slice(0,60);go('st');if(s==='lead'&&!sent.fbl){sent.fbl=1;fb('track','Lead')}if(s!=='close'&&s!=='usta')hfT('form');if(s==='usta')hfT('call')};
var ck=null;try{ck=localStorage.getItem(CK)}catch(x){}if(ck==='1')px();else if(ck!=='0'){if(document.body)bar();else document.addEventListener('DOMContentLoaded',bar)}
go('pv');setInterval(function(){if(!document.hidden)go('hb')},15000);
document.addEventListener('visibilitychange',function(){go(document.hidden?'bg':'hb')});
}catch(e){}})();
