/* aracımkaça anonim ziyaret sayacı: çerez yok, ad/telefon gönderilmez */
(function(){try{
if(/bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent))return;if(localStorage.getItem('hf-team'))return;
var k='hf-vid',v=localStorage.getItem(k);if(!v){v=Math.random().toString(36).slice(2,12)+Date.now().toString(36).slice(-4);localStorage.setItem(k,v)}
var src='';try{src=(JSON.parse(localStorage.getItem('hf-src')||'null')||{}).s||''}catch(e){}
var dev=/Mobi|Android|iPhone/i.test(navigator.userAgent)?'m':'d',sent={},st='',car='';
function go(e){try{var b=JSON.stringify({v:v,p:location.pathname,s:src,d:dev,e:e,st:st,car:car});if(navigator.sendBeacon&&e!=='hb')navigator.sendBeacon('/api/t',new Blob([b],{type:'application/json'}));else fetch('/api/t',{method:'POST',headers:{'Content-Type':'application/json'},body:b,keepalive:true}).catch(function(){})}catch(x){}}
window.hfT=function(e){if(sent[e])return;sent[e]=1;go(e)};
window.hfS=function(s,c){if(s===st&&(c||'')===car)return;st=s;if(c)car=String(c).slice(0,60);go('st');if(s!=='close'&&s!=='usta')hfT('form');if(s==='usta')hfT('call')};
go('pv');setInterval(function(){if(!document.hidden)go('hb')},15000);
document.addEventListener('visibilitychange',function(){go(document.hidden?'bg':'hb')});
}catch(e){}})();
