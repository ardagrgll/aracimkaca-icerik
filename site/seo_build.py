# aracımkaça SEO sayfaları: 81 il + marka sayfaları + hub sayfaları + sitemap
import os, json, re, unicodedata, datetime
ROOT=os.path.dirname(os.path.abspath(__file__)); BASE='https://aracimkaca.com'
TODAY=datetime.date.today().isoformat()
ILLER="""Adana|Akdeniz;Adıyaman|Güneydoğu Anadolu;Afyonkarahisar|Ege;Ağrı|Doğu Anadolu;Amasya|Karadeniz;Ankara|İç Anadolu;Antalya|Akdeniz;Artvin|Karadeniz;Aydın|Ege;Balıkesir|Marmara;Bilecik|Marmara;Bingöl|Doğu Anadolu;Bitlis|Doğu Anadolu;Bolu|Karadeniz;Burdur|Akdeniz;Bursa|Marmara;Çanakkale|Marmara;Çankırı|İç Anadolu;Çorum|Karadeniz;Denizli|Ege;Diyarbakır|Güneydoğu Anadolu;Edirne|Marmara;Elazığ|Doğu Anadolu;Erzincan|Doğu Anadolu;Erzurum|Doğu Anadolu;Eskişehir|İç Anadolu;Gaziantep|Güneydoğu Anadolu;Giresun|Karadeniz;Gümüşhane|Karadeniz;Hakkari|Doğu Anadolu;Hatay|Akdeniz;Isparta|Akdeniz;Mersin|Akdeniz;İstanbul|Marmara;İzmir|Ege;Kars|Doğu Anadolu;Kastamonu|Karadeniz;Kayseri|İç Anadolu;Kırklareli|Marmara;Kırşehir|İç Anadolu;Kocaeli|Marmara;Konya|İç Anadolu;Kütahya|Ege;Malatya|Doğu Anadolu;Manisa|Ege;Kahramanmaraş|Akdeniz;Mardin|Güneydoğu Anadolu;Muğla|Ege;Muş|Doğu Anadolu;Nevşehir|İç Anadolu;Niğde|İç Anadolu;Ordu|Karadeniz;Rize|Karadeniz;Sakarya|Marmara;Samsun|Karadeniz;Siirt|Güneydoğu Anadolu;Sinop|Karadeniz;Sivas|İç Anadolu;Tekirdağ|Marmara;Tokat|Karadeniz;Trabzon|Karadeniz;Tunceli|Doğu Anadolu;Şanlıurfa|Güneydoğu Anadolu;Uşak|Ege;Van|Doğu Anadolu;Yozgat|İç Anadolu;Zonguldak|Karadeniz;Aksaray|İç Anadolu;Bayburt|Karadeniz;Karaman|İç Anadolu;Kırıkkale|İç Anadolu;Batman|Güneydoğu Anadolu;Şırnak|Güneydoğu Anadolu;Bartın|Karadeniz;Ardahan|Doğu Anadolu;Iğdır|Doğu Anadolu;Yalova|Marmara;Karabük|Karadeniz;Kilis|Güneydoğu Anadolu;Osmaniye|Akdeniz;Düzce|Karadeniz"""
ILLER=[(i+1,)+tuple(x.split('|')) for i,x in enumerate(ILLER.split(';'))]
BUYUK={'Adana','Ankara','Antalya','Aydın','Balıkesir','Bursa','Denizli','Diyarbakır','Erzurum','Eskişehir','Gaziantep','Hatay','Mersin','İstanbul','İzmir','Kayseri','Kocaeli','Konya','Malatya','Manisa','Kahramanmaraş','Mardin','Muğla','Ordu','Sakarya','Samsun','Tekirdağ','Trabzon','Şanlıurfa','Van'}
MARKALAR={'Renault':['Clio','Megane','Taliant','Captur','Austral','Symbol','Fluence','Kadjar'],'Fiat':['Egea','Doblo','Fiorino','Linea','Punto','500','Tipo'],'Volkswagen':['Golf','Passat','Polo','Jetta','Tiguan','T-Roc','Caddy','Transporter'],'Toyota':['Corolla','Yaris','C-HR','RAV4','Auris','Hilux'],'Hyundai':['i20','i10','Accent','Tucson','Bayon','Elantra','Kona'],'Ford':['Focus','Fiesta','Courier','Connect','Kuga','Puma','Ranger','Transit'],'Opel':['Corsa','Astra','Insignia','Mokka','Crossland','Grandland','Combo'],'Peugeot':['208','2008','3008','308','301','5008','Partner','Rifter'],'Mercedes-Benz':['C Serisi','E Serisi','A Serisi','CLA','GLA','GLC','Vito'],'BMW':['3 Serisi','5 Serisi','1 Serisi','X1','X3','X5','4 Serisi'],'Audi':['A3','A4','A6','Q2','Q3','Q5'],'Honda':['Civic','City','Jazz','CR-V','HR-V'],'Skoda':['Octavia','Superb','Fabia','Scala','Kamiq','Karoq','Kodiaq'],'Dacia':['Sandero','Duster','Logan','Jogger','Lodgy','Dokker'],'Citroen':['C3','C4','C-Elysee','C5 Aircross','Berlingo','C3 Aircross'],'Nissan':['Qashqai','Juke','Micra','X-Trail','Navara'],'Kia':['Rio','Ceed','Sportage','Stonic','Picanto','Sorento'],'Seat':['Leon','Ibiza','Arona','Ateca','Toledo'],'Volvo':['S60','XC40','XC60','XC90','V40','S90'],'Tesla':['Model Y','Model 3'],'Togg':['T10X','T10F'],'Cupra':['Formentor','Leon','Born'],'Chery':['Tiggo 7 Pro','Tiggo 8 Pro','Omoda 5'],'BYD':['Atto 3','Seal','Seal U','Dolphin'],'MG':['ZS','HS','MG4'],'Jeep':['Renegade','Compass','Wrangler'],'Mini':['Cooper','Countryman','Clubman'],'Suzuki':['Vitara','Swift','S-Cross'],'Mazda':['3','CX-3','CX-5','CX-30'],'Mitsubishi':['L200','ASX','Space Star'],'Land Rover':['Range Rover Evoque','Range Rover Sport','Discovery Sport','Defender'],'Porsche':['Cayenne','Macan','911','Panamera'],'Alfa Romeo':['Giulietta','Giulia','Tonale','Stelvio'],'Subaru':['Forester','XV','Outback'],'Isuzu':['D-Max'],'Lexus':['NX','RX','UX']}
def slug(t):
    t=t.replace('İ','i').replace('ı','i').lower();t=unicodedata.normalize('NFD',t);t=''.join(c for c in t if unicodedata.category(c)!='Mn');return re.sub('[^a-z0-9]+','-',t).strip('-')
def logo_key(b):
    k=slug(b);fix={'mercedes-benz':'mercedes-benz','land-rover':'land-rover','alfa-romeo':'alfa-romeo'};k=fix.get(k,k)
    return k if os.path.exists(os.path.join(ROOT,'assets/logos',k+'.webp')) else ''
def loc(w):
    v=[c for c in w.lower().replace('İ','i') if c in 'aeıioöuü'];last=v[-1] if v else 'a'
    e='e' if last in 'eiöü' else 'a';t='t' if w[-1].lower() in 'çfhkpsşt' else 'd'
    return w+"'"+t+e
def esc(s): return s.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;').replace('"','&quot;')
LOGO='<svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#1f5eff"/><path d="M6 35v-6.5c0-1.7 1.2-3.2 2.9-3.6l5.3-1.2 5-5.6c.9-1 2.2-1.6 3.6-1.6h6.4c1.4 0 2.8.6 3.7 1.8l4 5.2 2.4.6c1.5.4 2.7 1.8 2.7 3.4V35H6z" fill="#fff"/><circle cx="14.5" cy="35" r="5" fill="#1f5eff"/><circle cx="14.5" cy="35" r="3" fill="#fff"/><circle cx="33.5" cy="35" r="5" fill="#1f5eff"/><circle cx="33.5" cy="35" r="3" fill="#fff"/><path d="M23.055736636245115 26.89602346805737H25.396675358539767V26.66329856584094C25.396675358539767 25.86929595827901 25.773142112125164 25.472294654498047 26.491851368970018 25.047913950456326C27.47066492829205 24.479791395045634 28.134615384615387 23.767926988265973 28.134615384615387 22.55638852672751C28.134615384615387 20.6877444589309 26.55345501955672 19.75 24.424706649282925 19.75C22.487614080834422 19.75 20.86538461538462 20.667209908735334 20.86538461538462 22.857561929595832H23.411668839634945C23.411668839634945 22.28259452411995 23.87027379400261 21.885593220338983 24.411016949152547 21.885593220338983C24.903846153846157 21.885593220338983 25.30084745762712 22.220990873533246 25.30084745762712 22.72066492829205C25.30084745762712 23.275097783572363 24.82170795306389 23.617340286831812 24.191981747066496 24.034876140808347C23.44589308996089 24.51401564537158 23.055736636245115 25.02053455019557 23.055736636245115 26.66329856584094ZM24.22620599739244 30.25C25.116036505867015 30.25 25.691003911342897 29.729791395045634 25.691003911342897 28.887874837027383C25.691003911342897 28.045958279009128 25.116036505867015 27.52574967405476 24.22620599739244 27.52574967405476C23.336375488917867 27.52574967405476 22.761408083441985 28.045958279009128 22.761408083441985 28.887874837027383C22.761408083441985 29.729791395045634 23.336375488917867 30.25 24.22620599739244 30.25Z" fill="#1f5eff"/></svg>'
CSS="""<style>.ftab{width:100%;border-collapse:collapse;margin:8px 0 18px;font-size:15px}.ftab th,.ftab td{padding:10px 12px;border-bottom:1px solid #e6eaf2;text-align:left;white-space:nowrap}.ftab th{background:#f4f7ff;font-weight:700}.fkart{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:8px 0 14px}.fkart div{background:#f4f7ff;border-radius:14px;padding:14px}.fkart b{display:block;font-size:20px;color:#1f5eff}.fkart span{font-size:13px;color:#4b5565}.mut{color:#6b7484;font-size:13px}.hero2{background:linear-gradient(180deg,#eef3ff,#fff);border-radius:24px;padding:28px;margin:0 0 28px}.hero2 h1{margin:0 0 10px}.hero2 p{margin:0 0 18px;color:#4b5565}.bigcta{display:inline-flex;align-items:center;gap:8px;background:#1f5eff;color:#fff;font-weight:700;padding:14px 22px;border-radius:14px;text-decoration:none}.bigcta:hover{background:#1546d1}.steps3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:18px 0 6px;padding:0;list-style:none}.steps3 li{background:#f6f8fc;border-radius:16px;padding:14px;font-size:15px}.steps3 b{display:block;color:#1f5eff;font-size:13px}.chipl{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;padding:0;list-style:none}.chipl a,.chipl span{display:inline-flex;align-items:center;gap:6px;border:1px solid #e3e8f0;border-radius:999px;padding:7px 12px;font-size:14px;color:#0e1b2c;text-decoration:none;background:#fff}.chipl a:hover{border-color:#1f5eff;color:#1f5eff}.chipl img{width:22px;height:16px;object-fit:contain}.bl2{width:56px;height:40px;object-fit:contain;vertical-align:middle;margin-right:10px}.faq dt{font-weight:700;margin-top:14px}.faq dd{margin:4px 0 0;color:#4b5565}@media(max-width:600px){.steps3{grid-template-columns:1fr}.hero2{padding:20px}}</style>"""
def page(path,title,desc,h1,body,crumbs,extra_ld=None,faq=None,robots='index,follow,max-image-preview:large'):
    url=BASE+path
    ld=[{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":BASE+u} for i,(n,u) in enumerate(crumbs)]}]
    if faq: ld.append({"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":a}} for q,a in faq]})
    if extra_ld: ld.append(extra_ld)
    cr=' › '.join(f'<a href="{u}">{esc(n)}</a>' for n,u in crumbs[:-1])
    faqh=('<h2>Sık sorulan sorular</h2><dl class="faq">'+''.join(f'<dt>{esc(q)}</dt><dd>{esc(a)}</dd>' for q,a in faq)+'</dl>') if faq else ''
    html=f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="{robots}">
<meta property="og:type" content="website"><meta property="og:site_name" content="aracımkaça"><meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}"><meta property="og:url" content="{url}"><meta property="og:locale" content="tr_TR"><meta property="og:image" content="{BASE}/assets/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1f5eff">
<script src="/assets/t.js?v=2" defer></script>
<script>(function(){{try{{var q=new URLSearchParams(location.search),r=document.referrer,h='',ua=navigator.userAgent||'';try{{h=r?new URL(r).hostname.replace(/^www[.]/,''):''}}catch(e){{}}if(h&&/(aracimkaca|hemenfiyatal)[.]com$/.test(h))return;var u=q.get('utm_source'),s='';if(u){{var md=q.get('utm_medium')||'';s=/^(ig|instagram|fb|facebook|meta)$/i.test(u)&&/paid|cpc|reklam|ad/i.test(md)?(/^(fb|facebook)$/i.test(u)?'Facebook Reklam':'Instagram Reklam'):u+(md?' / '+md:'')}}else if(q.get('fbclid')&&/Instagram/.test(ua)&&!h)s='Instagram';else if(q.get('gclid')||q.get('gbraid')||q.get('wbraid'))s='Google Reklam';else if(/(^|[.])google[.]/.test(h))s='Google';else if(/instagram/.test(h)||/Instagram/.test(ua))s='Instagram';else if(/facebook|fb[.]com/.test(h)||/FBAN|FBAV/.test(ua))s='Facebook';else if(q.get('fbclid'))s='Instagram / Facebook';else if(/bing[.]/.test(h))s='Bing';else if(/yandex/.test(h))s='Yandex';else if(/youtube/.test(h))s='YouTube';else if(/tiktok/.test(h))s='TikTok';else if(/^t[.]co$|twitter|x[.]com/.test(h))s='X (Twitter)';else if(/sahibinden/.test(h))s='Sahibinden';else if(h)s=h;var p=null;try{{p=JSON.parse(localStorage.getItem('hf-src')||'null')}}catch(e){{}}if(!s&&p&&Date.now()-p.t<2592e6)return;localStorage.setItem('hf-src',JSON.stringify({{s:s||'Direkt',h:h,c:q.get('utm_campaign')||'',l:location.pathname+(location.search.length<80?location.search:''),t:Date.now()}}))}}catch(e){{}}}})()</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/blog.css">{CSS}
""" + ''.join(f'<script type="application/ld+json">{json.dumps(x,ensure_ascii=False)}</script>' for x in ld) + f"""
</head>
<body>
<header class="top"><div class="in"><a class="logo" href="/"><span>aracım<span style="color:#1f5eff">kaça?</span></span></a><nav class="nav"><a class="hide" href="/arac-degerleme/">Araç değerleme</a><a class="hide" href="/arac-alim/">İller</a><a class="hide" href="/arac-sat/">Markalar</a><a class="btn" href="/#teklif">Teklif al</a></nav></div></header>
<main class="wrap"><nav class="crumb" aria-label="Konum">{cr}</nav>
<article>{body}{faqh}</article>
</main>
<footer class="wrap" style="padding-top:0;color:#6b7484;font-size:14px">© aracımkaça · <a href="/arac-degerleme/">Ücretsiz araç değerleme</a> · <a href="/arac-alim/">81 ilde araç alımı</a> · <a href="/arac-sat/">Markaya göre araç sat</a> · <a href="/blog/">Blog</a> · <a href="https://www.instagram.com/aracinkaca/" target="_blank" rel="noopener me">Instagram @aracinkaca</a> · info@aracimkaca.com</footer>
</body>
</html>
"""
    d=os.path.join(ROOT,path.strip('/'));os.makedirs(d,exist_ok=True);open(os.path.join(d,'index.html'),'w').write(html);return path
STEPS='<ol class="steps3"><li><b>1. Ön fiyat</b>Yıl, marka, model, kilometre ve hasar bilgisiyle yapay zeka destekli ön fiyatınızı 2 dakikada görün.</li><li><b>2. Ekspertiz</b>Uzmanımız sizi arar; aracınızı yerinde ya da ekspertiz noktasında birlikte kontrol ederiz.</li><li><b>3. Noterde satış</b>Satış noterde yapılır, ödeme Güvenli Ödeme Sistemi ile işlemle birlikte hesabınıza geçer.</li></ol>'
BLOGL=[('ikinci-el-araci-nereye-satmali','İkinci el aracımı nereye satmalıyım?'),('arabami-hemen-nasil-satarim','Arabamı hemen nasıl satarım?'),('arac-degeri-nasil-hesaplanir','Araç değeri nasıl hesaplanır?'),('boyali-degisen-parca-arac-fiyati','Boyalı ve değişen parça fiyatı ne kadar düşürür?'),('kilometre-arac-fiyatini-nasil-etkiler','Kilometre araç fiyatını nasıl etkiler?'),('ekspertiz-raporu-arac-fiyatina-etkisi','Ekspertiz raporu fiyata etkisi'),('tramerli-arac-nasil-satilir','Tramerli araç nasıl satılır?'),('noterde-arac-satisi-nasil-yapilir','Noterde araç satışı nasıl yapılır?'),('galeriye-mi-satayim-bireysele-mi','Galeriye mi satayım, bireysele mi?'),('arac-takas-mi-satis-mi','Takas mı, satış mı?'),('kasko-degeri-ile-piyasa-degeri-farki','Kasko değeri ile piyasa değeri farkı'),('arac-degerini-artirmanin-yollari','Aracın değerini artırmanın 8 yolu'),('ikinci-el-arac-fiyatlari','İkinci el araç fiyatları neye göre belirlenir?'),('en-az-deger-kaybeden-arabalar','En az değer kaybeden arabalar'),('arabam-satilmiyor-ne-yapmaliyim','Arabam satılmıyor, ne yapmalıyım?'),('galeri-araci-kaca-alir','Galeriler aracı kaça alır?'),('arac-satmadan-once-yapilacaklar','Araç satmadan önce yapılacak 10 şey'),('ilan-fiyati-ile-satis-fiyati-farki','İlan fiyatı ile satış fiyatı farkı')]
def bloglinks(seed,n=4):
    k=sum(ord(c) for c in seed)%len(BLOGL);sel=[BLOGL[(k+i*3)%len(BLOGL)] for i in range(n)]
    return '<h2>Araç satarken faydalı rehberler</h2><ul class="list">'+''.join(f'<li><a href="/blog/{a}.html">{b}</a></li>' for a,b in sel)+'</ul>'
ILCE={'İstanbul':'Adalar*,Arnavutköy,Ataşehir*,Avcılar,Bağcılar,Bahçelievler,Bakırköy,Başakşehir,Bayrampaşa,Beşiktaş,Beykoz*,Beylikdüzü,Beyoğlu,Büyükçekmece,Çatalca,Çekmeköy*,Esenler,Esenyurt,Eyüpsultan,Fatih,Gaziosmanpaşa,Güngören,Kadıköy*,Kağıthane,Kartal*,Küçükçekmece,Maltepe*,Pendik*,Sancaktepe*,Sarıyer,Silivri,Sultanbeyli*,Sultangazi,Şile*,Şişli,Tuzla*,Ümraniye*,Üsküdar*,Zeytinburnu',
 'Ankara':'Akyurt,Altındağ,Ayaş,Bala,Beypazarı,Çamlıdere,Çankaya,Çubuk,Elmadağ,Etimesgut,Evren,Gölbaşı,Güdül,Haymana,Kahramankazan,Kalecik,Keçiören,Kızılcahamam,Mamak,Nallıhan,Polatlı,Pursaklar,Sincan,Şereflikoçhisar,Yenimahalle',
 'İzmir':'Aliağa,Balçova,Bayındır,Bayraklı,Bergama,Beydağ,Bornova,Buca,Çeşme,Çiğli,Dikili,Foça,Gaziemir,Güzelbahçe,Karabağlar,Karaburun,Karşıyaka,Kemalpaşa,Kınık,Kiraz,Konak,Menderes,Menemen,Narlıdere,Ödemiş,Seferihisar,Selçuk,Tire,Torbalı,Urla',
 'Bursa':'Büyükorhan,Gemlik,Gürsu,Harmancık,İnegöl,İznik,Karacabey,Keles,Kestel,Mudanya,Mustafakemalpaşa,Nilüfer,Orhaneli,Orhangazi,Osmangazi,Yenişehir,Yıldırım',
 'Antalya':'Akseki,Aksu,Alanya,Demre,Döşemealtı,Elmalı,Finike,Gazipaşa,Gündoğmuş,İbradı,Kaş,Kemer,Kepez,Konyaaltı,Korkuteli,Kumluca,Manavgat,Muratpaşa,Serik',
 'Kocaeli':'Başiskele,Çayırova,Darıca,Derince,Dilovası,Gebze,Gölcük,İzmit,Kandıra,Karamürsel,Kartepe,Körfez',
 'Konya':'Ahırlı,Akören,Akşehir,Altınekin,Beyşehir,Bozkır,Cihanbeyli,Çeltik,Çumra,Derbent,Derebucak,Doğanhisar,Emirgazi,Ereğli,Güneysınır,Hadim,Halkapınar,Hüyük,Ilgın,Kadınhanı,Karapınar,Karatay,Kulu,Meram,Sarayönü,Selçuklu,Seydişehir,Taşkent,Tuzlukçu,Yalıhüyük,Yunak',
 'Adana':'Aladağ,Ceyhan,Çukurova,Feke,İmamoğlu,Karaisalı,Karataş,Kozan,Pozantı,Saimbeyli,Sarıçam,Seyhan,Tufanbeyli,Yumurtalık,Yüreğir',
 'Gaziantep':'Araban,İslahiye,Karkamış,Nizip,Nurdağı,Oğuzeli,Şahinbey,Şehitkamil,Yavuzeli',
 'Mersin':'Akdeniz,Anamur,Aydıncık,Bozyazı,Çamlıyayla,Erdemli,Gülnar,Mezitli,Mut,Silifke,Tarsus,Toroslar,Yenişehir',
 'Kayseri':'Akkışla,Bünyan,Develi,Felahiye,Hacılar,İncesu,Kocasinan,Melikgazi,Özvatan,Pınarbaşı,Sarıoğlan,Sarız,Talas,Tomarza,Yahyalı,Yeşilhisar',
 'Tekirdağ':'Çerkezköy,Çorlu,Ergene,Hayrabolu,Kapaklı,Malkara,Marmaraereğlisi,Muratlı,Saray,Süleymanpaşa,Şarköy',
 'Sakarya':'Adapazarı,Akyazı,Arifiye,Erenler,Ferizli,Geyve,Hendek,Karapürçek,Karasu,Kaynarca,Kocaali,Pamukova,Sapanca,Serdivan,Söğütlü,Taraklı',
 'Eskişehir':'Alpu,Beylikova,Çifteler,Günyüzü,Han,İnönü,Mahmudiye,Mihalgazi,Mihalıççık,Odunpazarı,Sarıcakaya,Seyitgazi,Sivrihisar,Tepebaşı',
 'Denizli':'Acıpayam,Babadağ,Baklan,Bekilli,Beyağaç,Bozkurt,Buldan,Çal,Çameli,Çardak,Çivril,Güney,Honaz,Kale,Merkezefendi,Pamukkale,Sarayköy,Serinhisar,Tavas',
 'Samsun':'Alaçam,Asarcık,Atakum,Ayvacık,Bafra,Canik,Çarşamba,Havza,İlkadım,Kavak,Ladik,Ondokuzmayıs,Salıpazarı,Tekkeköy,Terme,Vezirköprü,Yakakent'}
ILCE={k:[x.strip() for x in v.split(',')] for k,v in ILCE.items()}
def ilcechips(il):
    if il not in ILCE: return ''
    return f'<h2>{il} ilçelerinde araç alımı</h2><ul class="chipl">'+''.join(f'<li><a href="/arac-alim/{slug(il)}/{slug(x.rstrip("*"))}/">{x.rstrip("*")}</a></li>' for x in ILCE[il])+'</ul>'
urls=[]
# il sayfaları
by_region={}
for no,il,bolge in ILLER: by_region.setdefault(bolge,[]).append(il)
for no,il,bolge in ILLER:
    s=slug(il);plaka=f'{no:02d}';komsu=[x for x in by_region[bolge] if x!=il][:6]
    bs='büyükşehir' if il in BUYUK else 'il'
    title=f'{il} araç alımı: aracımı hemen sat, anında fiyat al | aracımkaça'
    desc=f'{il} ({plaka}) araç değerleme ve ikinci el araç alımı. Aracınız için ücretsiz yapay zeka ön fiyatı alın, uzmanımız {il} içinde sizi arasın; ekspertiz ve noterde güvenli satış.'
    body=f'''<div class="hero2"><h1>{loc(il)} aracınızı hemen satın</h1><p>{il} ve ilçelerinden her marka ve model ikinci el aracı satın alıyoruz. Birkaç bilgiyle ücretsiz ön fiyatınızı görün; uzmanımız {plaka} plakalı aracınız için sizi arasın.</p><a class="bigcta" href="/?il={il}#teklif">{il} için fiyat al →</a></div>
<h2>{loc(il)} araç satmak nasıl işliyor?</h2>{STEPS}
<p>{il} {bolge} Bölgesi'nde bir {bs}. İlan vermeden, pazarlık ve randevu trafiğiyle uğraşmadan aracınızı satmak için formu doldurmanız yeterli. Fiyatı aynı marka, model, yıl ve donanımdaki araçların güncel piyasa verisine göre hesaplıyoruz; kilometre, boya-değişen ve tramer kaydı fiyata yansır.</p>
<h2>{loc(il)} araç satarken bilmeniz gerekenler</h2><ul class="list"><li>Satış, aracın kayıtlı olduğu ilden bağımsız olarak {loc(il)}ki herhangi bir noterde yapılabilir.</li><li>Ruhsat, kimlik ve varsa rehin/haciz kaldırma belgeleri satış günü hazır olmalıdır.</li><li>Tramer ve ekspertiz sonucu, ön fiyatı yukarı ya da aşağı yönde netleştirir.</li><li>Ödeme, noter işlemiyle aynı anda Güvenli Ödeme Sistemi üzerinden yapılır.</li></ul>
<h2>{il} araç değerleme</h2><p>{loc(il)} aracınızın kaç para ettiğini merak ediyorsanız ücretsiz <a href="/arac-degerleme/">online araç değerleme</a> aracımızı kullanın: yıl, marka, model, paket, kilometre ve boya-değişen bilgisini girin, {il} piyasasına uygun ön fiyatı anında görün. Değerleme için ilan vermeniz ya da aracı göstermeniz gerekmez.</p>
<h2>{bolge} Bölgesi'ndeki diğer iller</h2><ul class="chipl">{''.join(f'<li><a href="/arac-alim/{slug(k)}/">{k} araç alımı</a></li>' for k in komsu)}</ul>
<h2>Popüler markalar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-sat/{slug(m)}/">{m}</a></li>' for m in list(MARKALAR)[:12])}</ul>'''+ilcechips(il)+bloglinks(il)
    faq=[(f'{loc(il)} aracımı ne kadar sürede satabilirim?',f'Ön fiyat birkaç dakikada çıkar. Uzmanımız aynı gün içinde arar; ekspertiz ve noter randevusuna göre satış çoğu zaman birkaç gün içinde tamamlanır.'),(f'{il} dışındaki bir plakalı aracı satabilir miyim?','Evet. Aracın plakası veya ruhsatta kayıtlı ili fark etmez; satış {il} içindeki bir noterde yapılabilir.'.replace('{il}',il)),('Ön fiyat bağlayıcı mı?','Hayır. Ön fiyat ücretsizdir ve bağlayıcı değildir; kesin fiyat ekspertiz kontrolünden sonra belirlenir.')]
    urls.append(page(f'/arac-alim/{s}/',title,desc,'',body,[('Anasayfa','/'),('81 ilde araç alımı','/arac-alim/'),(il,f'/arac-alim/{s}/')],faq=faq))
# ilçe sayfaları (İstanbul, Ankara, İzmir)
for il,ilceler in ILCE.items():
    ils=slug(il)
    names=[x.rstrip('*') for x in ilceler]
    for i,raw in enumerate(ilceler):
        ic=raw.rstrip('*'); ics=slug(ic)
        yaka=(' Anadolu Yakası' if raw.endswith('*') else ' Avrupa Yakası') if il=='İstanbul' else ''
        kom=[names[(i+k)%len(names)] for k in (1,2,3,4,5,6)]
        title=f'{ic} araç alımı: {loc(ic)} aracımı hemen sat | aracımkaça'
        desc=f'{ic} ({il}) ikinci el araç alımı. Aracınız için ücretsiz ön fiyat alın, uzmanımız {loc(ic)} sizi arasın; ekspertiz ve noterde güvenli satış ile aracınızı hemen satın.'
        body=f'''<div class="hero2"><h1>{loc(ic)} aracınızı hemen satın</h1><p>{il}{yaka} {ic} ilçesinde her marka ve model ikinci el aracı satın alıyoruz. Ücretsiz ön fiyatınızı 2 dakikada görün; uzmanımız {loc(ic)} sizinle iletişime geçsin.</p><a class="bigcta" href="/?il={il}#teklif">{ic} için fiyat al →</a></div>
<h2>{loc(ic)} araç satmak nasıl işliyor?</h2>{STEPS}
<p>{loc(ic)} aracınızı satmak için ilan vermenize, gelen telefonlarla uğraşmanıza ya da aracı tek tek alıcılara göstermenize gerek yok. Model yılı, marka, model, paket, kilometre ve boya-değişen bilgisini girin; {il} piyasasındaki benzer araçlara göre hesaplanmış ön fiyatı hemen görün. Fiyatı uygun bulursanız ekspertiz ve noter randevusunu birlikte planlarız.</p>
<h2>{ic} araç satarken bilmeniz gerekenler</h2><ul class="list"><li>Satış {il} içindeki herhangi bir noterde yapılabilir; aracın plakası fark etmez.</li><li>Ruhsat, kimlik ve varsa rehin veya haciz kaldırma belgeleri satış günü hazır olmalıdır.</li><li>Ekspertiz sonucu ve tramer kaydı ön fiyatı netleştirir.</li><li>Ödeme noter işlemiyle birlikte güvenli şekilde yapılır.</li></ul>
<h2>{il} çevre ilçelerde araç alımı</h2><ul class="chipl">{''.join(f'<li><a href="/arac-alim/{ils}/{slug(k)}/">{k} araç alımı</a></li>' for k in kom)}<li><a href="/arac-alim/{ils}/">Tüm {il}</a></li></ul>
<h2>Popüler markalar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-sat/{slug(m)}/">{m}</a></li>' for m in list(MARKALAR)[:10])}</ul>'''+bloglinks(ic)
        faq=[(f'{loc(ic)} aracımı ne kadar sürede satabilirim?','Ön fiyat birkaç dakikada çıkar. Uzmanımız aynı gün içinde arar; ekspertiz ve noter randevusuna göre satış çoğu zaman birkaç gün içinde tamamlanır.'),
             (f'{ic} dışında kayıtlı aracımı satabilir miyim?',f'Evet. Aracın plakası veya kayıtlı olduğu il fark etmez; satış {il} içindeki bir noterde yapılabilir.'),
             (f'{loc(ic)} hasarlı veya tramerli araç alıyor musunuz?','Evet. Boyalı, değişen parçası olan, tramer kaydı bulunan ve hasarlı araçları da değerlendiriyoruz.')]
        urls.append(page(f'/arac-alim/{ils}/{ics}/',title,desc,'',body,[('Anasayfa','/'),('81 ilde araç alımı','/arac-alim/'),(il,f'/arac-alim/{ils}/'),(ic,f'/arac-alim/{ils}/{ics}/')],faq=faq))
# il hub
reg=''.join(f'<h2>{b}</h2><ul class="chipl">'+''.join(f'<li><a href="/arac-alim/{slug(i)}/">{i}</a></li>' for i in sorted(ils,key=lambda x:x.replace('İ','I').replace('Ş','S').replace('Ç','C').replace('Ö','O').replace('Ü','U')))+'</ul>' for b,ils in by_region.items())
urls.append(page('/arac-alim/','81 ilde ikinci el araç alımı: aracımı sat | aracımkaça','Türkiye\'nin 81 ilinden ikinci el araç alımı. İlinizi seçin, ücretsiz ön fiyat alın, noterde güvenli satış yapın.','',f'<div class="hero2"><h1>81 ilde araç alımı</h1><p>Hangi ilde olursanız olun aracınızı satın alıyoruz. İlinizi seçin ya da hemen fiyat alın.</p><a class="bigcta" href="/#teklif">Fiyatımı göster →</a></div>{reg}',[('Anasayfa','/'),('81 ilde araç alımı','/arac-alim/')]))
# marka sayfaları
for m,models in MARKALAR.items():
    s=slug(m);lk=logo_key(m);img=f'<img class="bl2" src="/assets/logos/{lk}.webp" alt="{m} logosu" width="56" height="40">' if lk else ''
    title=f'{m} aracımı sat: ikinci el {m} alımı, anında fiyat | aracımkaça'
    desc=f'İkinci el {m} aracınızı hemen satın. {", ".join(models[:4])} ve tüm {m} modelleri için ücretsiz yapay zeka ön fiyatı, ekspertiz ve noterde güvenli satış.'
    body=f'''<div class="hero2"><h1>{img}{m} aracınızı hemen satın</h1><p>{m} marka aracınız için yıl, model, paket, kilometre ve hasar bilgisine göre ücretsiz ön fiyat alın. 81 ilde uzmanımız sizi arasın.</p><a class="bigcta" href="/#teklif">{m} fiyatımı göster →</a></div>
<h2>Aldığımız {m} modelleri</h2><ul class="chipl">{''.join(f'<li><span>{m} {x}</span></li>' for x in models)}<li><span>ve diğer tüm {m} modelleri</span></li></ul>
<h2>{m} fiyatı nasıl belirleniyor?</h2><p>{m} aracınızın fiyatı; aynı model yılı ve donanımdaki {m} araçların güncel piyasa ilanları, kilometre, boya-değişen parçalar ve tramer kaydı dikkate alınarak hesaplanır. Ön fiyat ücretsizdir ve bağlayıcı değildir; kesin fiyat ekspertizden sonra netleşir.</p>
<h2>Nasıl çalışır?</h2>{STEPS}
<h2>Diğer markalar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-sat/{slug(k)}/">{k}</a></li>' for k in MARKALAR if k!=m)}</ul>'''
    faq=[(f'{m} aracımı satmak için ne gerekiyor?','Ruhsat, kimlik ve varsa rehin kaldırma belgesi yeterlidir. Satış noterde yapılır.'),(f'Hasarlı ya da tramer kayıtlı {m} alıyor musunuz?','Evet. Boyalı, değişen parçası olan veya tramer kaydı bulunan araçları da alıyoruz; durum fiyata yansıtılır.'),('Ödeme ne zaman yapılır?','Ödeme noterdeki satış işlemiyle aynı anda Güvenli Ödeme Sistemi üzerinden yapılır.')]
    urls.append(page(f'/arac-sat/{s}/',title,desc,'',body,[('Anasayfa','/'),('Markaya göre araç sat','/arac-sat/'),(m,f'/arac-sat/{s}/')],faq=faq))
hub=''.join(f'<li><a href="/arac-sat/{slug(m)}/">'+(f'<img src="/assets/logos/{logo_key(m)}.webp" alt="" width="22" height="16">' if logo_key(m) else '')+f'{m}</a></li>' for m in MARKALAR)
urls.append(page('/arac-sat/','Markaya göre ikinci el araç sat | aracımkaça','Renault, Fiat, Volkswagen, Toyota ve tüm markalarda ikinci el araç alımı. Markanızı seçin, ücretsiz ön fiyat alın.','',f'<div class="hero2"><h1>Markaya göre aracımı sat</h1><p>Tüm marka ve modellerde ikinci el araç alıyoruz.</p><a class="bigcta" href="/#teklif">Fiyatımı göster →</a></div><ul class="chipl">{hub}</ul>',[('Anasayfa','/'),('Markaya göre araç sat','/arac-sat/')]))
# ===== araç değerleme kümesi =====
SEG={'Clio':'B','Megane':'C','Taliant':'B','Captur':'SUV','Austral':'SUV','Symbol':'B','Fluence':'C','Kadjar':'SUV','Egea':'C','Doblo':'TC','Fiorino':'TC','Linea':'C','Punto':'B','500':'A','Tipo':'C','Golf':'C','Passat':'D','Polo':'B','Jetta':'C','Tiguan':'SUV','T-Roc':'SUV','Caddy':'TC','Transporter':'TC','Corolla':'C','Yaris':'B','C-HR':'SUV','RAV4':'SUV','Auris':'C','Hilux':'PU','i20':'B','i10':'A','Accent':'B','Tucson':'SUV','Bayon':'SUV','Elantra':'C','Kona':'SUV','Focus':'C','Fiesta':'B','Courier':'TC','Connect':'TC','Kuga':'SUV','Puma':'SUV','Ranger':'PU','Transit':'TC','Corsa':'B','Astra':'C','Insignia':'D','Mokka':'SUV','Crossland':'SUV','Grandland':'SUV','Combo':'TC','208':'B','2008':'SUV','3008':'SUV','308':'C','301':'B','5008':'SUV','Partner':'TC','Rifter':'TC','C Serisi':'D','E Serisi':'E','A Serisi':'C','CLA':'C','GLA':'SUV','GLC':'SUV','Vito':'TC','3 Serisi':'D','5 Serisi':'E','1 Serisi':'C','X1':'SUV','X3':'SUV','X5':'SUV','4 Serisi':'D','A3':'C','A4':'D','A6':'E','Q2':'SUV','Q3':'SUV','Q5':'SUV','Civic':'C','City':'B','Jazz':'B','CR-V':'SUV','HR-V':'SUV','Octavia':'C','Superb':'D','Fabia':'B','Scala':'C','Kamiq':'SUV','Karoq':'SUV','Kodiaq':'SUV','Sandero':'B','Duster':'SUV','Logan':'B','Jogger':'C','Lodgy':'C','Dokker':'TC','C3':'B','C4':'C','C-Elysee':'B','C5 Aircross':'SUV','Berlingo':'TC','C3 Aircross':'SUV','Qashqai':'SUV','Juke':'SUV','Micra':'B','X-Trail':'SUV','Navara':'PU','Rio':'B','Ceed':'C','Sportage':'SUV','Stonic':'SUV','Picanto':'A','Sorento':'SUV','Leon':'C','Ibiza':'B','Arona':'SUV','Ateca':'SUV','Toledo':'C','S60':'D','XC40':'SUV','XC60':'SUV','XC90':'SUV','V40':'C','S90':'E','Model Y':'EV','Model 3':'EV','T10X':'EV','T10F':'EV','Formentor':'SUV','Born':'EV','Tiggo 7 Pro':'SUV','Tiggo 8 Pro':'SUV','Omoda 5':'SUV','Atto 3':'EV','Seal':'EV','Seal U':'EV','Dolphin':'EV','ZS':'SUV','HS':'SUV','MG4':'EV','Renegade':'SUV','Compass':'SUV','Wrangler':'SUV','Cooper':'B','Countryman':'SUV','Clubman':'C','Vitara':'SUV','Swift':'B','S-Cross':'SUV','3':'C','CX-3':'SUV','CX-5':'SUV','CX-30':'SUV','L200':'PU','ASX':'SUV','Space Star':'A','Range Rover Evoque':'SUV','Range Rover Sport':'SUV','Discovery Sport':'SUV','Defender':'SUV','Cayenne':'SUV','Macan':'SUV','911':'S','Panamera':'E','Giulietta':'C','Giulia':'D','Tonale':'SUV','Stelvio':'SUV','Forester':'SUV','XV':'SUV','Outback':'SUV','D-Max':'PU','NX':'SUV','RX':'SUV','UX':'SUV'}
SEGT={'A':('şehir içi küçük otomobil','düşük yakıt tüketimi ve kolay park, ilk araç arayan alıcıların ilgisini çeker; kilometre ve bakım geçmişi fiyatı en çok etkileyen kalemlerdir'),
 'B':('küçük sınıf (B segment) otomobil','Türkiye’de en çok alınıp satılan sınıflardan biridir; alıcı çok olduğu için doğru fiyatlanan araçlar hızlı satılır, paket (donanım) ve vites tipi fiyatta belirgin fark yaratır'),
 'C':('kompakt (C segment) otomobil','aile aracı olarak talep görür; sedan/hatchback kasa, otomatik vites ve dizel/benzin tercihi fiyatı doğrudan etkiler, boya-değişen parçalar alıcıların en çok sorduğu konudur'),
 'D':('orta-üst sınıf (D segment) otomobil','donanım paketi, motor hacmi ve servis bakım geçmişi fiyatı belirgin şekilde etkiler; yetkili servis bakımlı ve hasarsız araçlar piyasanın üst bandında alıcı bulur'),
 'E':('üst sınıf (E segment) otomobil','alıcılar opsiyon listesine, servis kayıtlarına ve hasar geçmişine çok dikkat eder; küçük bir tramer kaydı bile fiyatı ciddi oranda değiştirebilir'),
 'SUV':('SUV / crossover','yüksek sürüş pozisyonu nedeniyle son yıllarda talebi en çok artan sınıftır; 4x4, otomatik vites ve donanım paketi fiyatta öne çıkar'),
 'TC':('hafif ticari araç','hem esnaf hem aile kullanımına uygun olduğundan talebi süreklidir; kilometre yüksek olsa bile bakımlı araçlar iyi fiyat bulur, ticari/binek ruhsat durumu önemlidir'),
 'PU':('pick-up','iş ve arazi kullanımı nedeniyle 4x4 sistemi, kasa durumu ve kilometre fiyatın ana belirleyicileridir'),
 'EV':('elektrikli otomobil','batarya sağlık durumu (SoH), menzil, garanti süresi ve yazılım sürümü fiyatı belirleyen en önemli kalemlerdir'),
 'S':('spor otomobil','opsiyonlar, model yılı, kilometre ve kaza geçmişi fiyatı belirler; az kilometreli ve orijinal araçlar koleksiyon değeri taşır')}
DEG_STEPS='<ol class="steps3"><li><b>1. Aracını seç</b>Model yılı, marka, model ve paketi seç; kilometreyi gir.</li><li><b>2. Durumu işaretle</b>Kroki üzerinde boyalı ve değişen parçaları, varsa tramer tutarını belirt.</li><li><b>3. Fiyatı gör</b>Güncel piyasa ilanlarıyla karşılaştırılmış ön fiyatın ve emsal araçlar anında ekranda.</li></ol>'
FACT='<ul class="list"><li><b>Model yılı ve paket:</b> Aynı modelin farklı yıl ve donanım paketleri arasında ciddi fiyat farkı olur.</li><li><b>Kilometre:</b> Yıllık ortalama 15-20 bin km’nin üzerindeki kullanım fiyatı düşürür.</li><li><b>Boya ve değişen:</b> Kaput, tavan ve şasi gibi parçalardaki işlem fiyatı daha çok etkiler.</li><li><b>Tramer kaydı:</b> Hasar kaydının tutarı ve hasarın yeri değerlendirilir.</li><li><b>Piyasa:</b> Aynı modelin şu an satıştaki ilan fiyatları ve satış hızı karşılaştırılır.</li></ul>'
YR={'Renault Taliant':(2021,9999),'Renault Captur':(2013,9999),'Renault Austral':(2023,9999),'Renault Symbol':(0,2021),'Renault Fluence':(0,2016),'Renault Kadjar':(2015,2022),
'Fiat Egea':(2015,9999),'Fiat Linea':(0,2016),'Fiat Punto':(0,2018),'Fiat Tipo':(2016,9999),'Volkswagen Jetta':(0,2018),'Volkswagen T-Roc':(2018,9999),
'Toyota C-HR':(2017,9999),'Toyota Auris':(0,2018),'Hyundai Accent':(0,2019),'Hyundai Bayon':(2021,9999),'Hyundai Kona':(2018,9999),
'Ford Fiesta':(0,2023),'Ford Puma':(2020,9999),'Opel Crossland':(2017,9999),'Opel Grandland':(2018,9999),'Opel Insignia':(0,2022),
'Peugeot 301':(0,2022),'Peugeot Rifter':(2019,9999),'Mercedes-Benz CLA':(2014,9999),'Audi Q2':(2017,9999),'Honda Jazz':(0,2022),'Honda HR-V':(2015,9999),
'Skoda Scala':(2019,9999),'Skoda Kamiq':(2019,9999),'Skoda Karoq':(2018,9999),'Skoda Kodiaq':(2017,9999),'Dacia Jogger':(2022,9999),'Dacia Lodgy':(0,2022),'Dacia Dokker':(0,2021),
'Citroen C-Elysee':(0,2022),'Citroen C5 Aircross':(2019,9999),'Citroen C3 Aircross':(2018,9999),'Kia Stonic':(2018,9999),'Kia Rio':(0,2023),
'Seat Arona':(2018,9999),'Seat Ateca':(2017,9999),'Seat Toledo':(0,2019),'Volvo V40':(0,2019),'Volvo XC40':(2018,9999),'Volvo S90':(2017,9999),
'Tesla Model Y':(2023,9999),'Tesla Model 3':(2023,9999),'Togg T10X':(2023,9999),'Togg T10F':(2025,9999),'Cupra Formentor':(2021,9999),'Cupra Leon':(2021,9999),'Cupra Born':(2022,9999),
'Chery Tiggo 7 Pro':(2023,9999),'Chery Tiggo 8 Pro':(2023,9999),'Chery Omoda 5':(2023,9999),'BYD Atto 3':(2023,9999),'BYD Seal':(2024,9999),'BYD Seal U':(2024,9999),'BYD Dolphin':(2024,9999),
'MG ZS':(2020,9999),'MG HS':(2020,9999),'MG MG4':(2023,9999),'Jeep Renegade':(2015,9999),'Jeep Compass':(2017,9999),'Mini Clubman':(0,2024),'Suzuki S-Cross':(2014,9999),
'Mazda CX-30':(2020,9999),'Mazda CX-3':(0,2021),'Land Rover Defender':(2020,9999),'Land Rover Discovery Sport':(2015,9999),'Porsche Macan':(2014,9999),
'Alfa Romeo Giulietta':(0,2020),'Alfa Romeo Giulia':(2016,9999),'Alfa Romeo Tonale':(2023,9999),'Alfa Romeo Stelvio':(2017,9999),'Subaru XV':(0,2023),'Lexus UX':(2019,9999)}

# ===== gerçek piyasa verisi (data/fiyat.json — OtoAPI ilanlarından derlenir, bkz. data/README.md) =====
try: FIYAT=json.load(open(os.path.join(ROOT,'data','fiyat.json')))
except Exception: FIYAT={}
FTARIH=FIYAT.get('_tarih','')
AYLAR=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık']
def ayyil():
    t=FTARIH or TODAY;return f'{AYLAR[int(t[5:7])-1]} {t[:4]}'
def tl(n):
    n=int(round(n/1000.0))*1000;return f'{n:,}'.replace(',','.')+' TL'
def kmf(n): return f'{int(round(n/1000.0))*1000:,}'.replace(',','.')+' km'
def fv(full,y=None):
    d=FIYAT.get(full) or {}
    if y is None: return d.get('tum') if (d.get('tum') or {}).get('n',0)>=8 else None
    v=(d.get('yil') or {}).get(str(y));return v if v and v.get('n',0)>=5 else None
def agg_ld(name,v,url):
    return {"@context":"https://schema.org","@type":"Product","name":name,"category":"İkinci el otomobil","url":url,"brand":{"@type":"Brand","name":name.split(' ')[1] if name[:4].isdigit() else name.split(' ')[0]},
            "offers":{"@type":"AggregateOffer","priceCurrency":"TRY","lowPrice":int(v['p10']),"highPrice":int(v['p90']),"offerCount":int(v['n'])}}
def years(full):
    Y0=int(TODAY[:4]);a,b=YR.get(full,(0,9999));return [y for y in range(min(Y0,b),Y0-12,-1) if y>=a]
deg_urls=[]
for m,models in MARKALAR.items():
    ms=slug(m);lk=logo_key(m);img=f'<img class="bl2" src="/assets/logos/{lk}.webp" alt="{m} logosu" width="56" height="40">' if lk else ''
    for md in models:
        sg=SEG.get(md,'C');sgn,sgd=SEGT[sg];full=f'{m} {md}';mds=slug(md)
        title=f'{full} değerleme: {full} kaç para? Ücretsiz fiyat hesapla | aracımkaça'
        desc=f'{full} kaç para eder? Model yılı, paket, kilometre ve boya-değişen bilgisine göre ücretsiz {full} değerlemesi yapın, güncel piyasa fiyatını ve emsal ilanları anında görün.'
        vt=fv(full); yrows=[(y,fv(full,y)) for y in years(full)]; yrows=[(y,v) for y,v in yrows if v]
        if vt:
            title=f'{full} kaç para? {ayyil()} güncel fiyatları ({tl(vt["p25"])} – {tl(vt["p75"])}) | aracımkaça'
            desc=f'{full} fiyatları {ayyil()}: güncel {vt["n"]} ilana göre {full} genelde {tl(vt["p25"])} ile {tl(vt["p75"])} arasında. Yıla göre fiyat tablosu ve kendi aracınız için ön fiyat.'
        ptab=''
        if yrows:
            ptab=(f'<h2>{full} fiyatları ({ayyil()})</h2><p>Aşağıdaki tablo, satıştaki {full} ilanlarından derlenmiştir; ilan fiyatları pazarlık payı içerir. Kendi aracınızın paket, kilometre ve hasar durumuna göre ön fiyatı için <a href="/#teklif">değerleme yapın</a>.</p>'
                  '<div style="overflow-x:auto"><table class="ftab"><thead><tr><th>Model yılı</th><th>Fiyat aralığı</th><th>Ortanca fiyat</th><th>Ortanca km</th><th>İlan</th></tr></thead><tbody>'
                  +''.join(f'<tr><td><a href="/arac-degerleme/{ms}/{mds}/{y}/">{y} {full}</a></td><td>{tl(v["p25"])} – {tl(v["p75"])}</td><td>{tl(v["p50"])}</td><td>{kmf(v["km50"])}</td><td>{v["n"]}</td></tr>' for y,v in yrows)
                  +'</tbody></table></div>')
        others=[x for x in models if x!=md]
        body=f"""<div class="hero2"><h1>{img}{full} değerleme</h1><p>{full} aracınız kaç para eder? Yıl, paket, kilometre ve hasar bilgisini girin; {full} için güncel piyasa ilanlarıyla karşılaştırılmış ücretsiz ön fiyatı 2 dakikada görün.</p><a class="bigcta" href="/#teklif">{full} değerlemesi yap →</a></div>
{ptab}<h2>{full} fiyatını neler belirler?</h2><p>{full} bir {sgn}. Bu sınıfta {sgd}. Değerlemede şu bilgiler hesaba katılır:</p>{FACT}
<h2>{full} değerlemesi nasıl yapılır?</h2>{DEG_STEPS}
<p>Değerleme ücretsizdir ve bağlayıcı değildir. Fiyatı beğenirseniz uzmanımız sizi arar; ekspertiz sonrası aracınızı noterde, Güvenli Ödeme Sistemi ile hemen satın alırız. İsterseniz sadece fiyatı öğrenip çıkabilirsiniz.</p>
<h2>Diğer {m} modelleri</h2><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{ms}/{slug(x)}/">{m} {x} değerleme</a></li>' for x in others)}<li><a href="/arac-degerleme/{ms}/">Tüm {m} modelleri</a></li></ul>
<h2>Model yılına göre {full} değerleme</h2><p>{full} için her model yılında fiyat; paket, kilometre ve hasar durumuna göre farklılaşır. Aşağıdaki yıllardan herhangi birine sahip {full} aracınızın güncel değerini değerleme aracımızla ücretsiz öğrenebilirsiniz.</p><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{ms}/{mds}/{y}/">{y} {full} kaç para</a></li>' for y in years(full) if fv(full,y) or not FIYAT or full not in FIYAT)}</ul>
<h2>{full} satmak mı istiyorsunuz?</h2><p><a href="/arac-sat/{ms}/">{m} aracımı sat</a> sayfasından satış sürecini inceleyebilir ya da <a href="/arac-alim/">ilinize göre araç alımı</a> sayfalarına bakabilirsiniz.</p>"""+bloglinks(full)
        faq=[(f'{full} kaç para eder?',f'{full} fiyatı model yılı, paket, kilometre, boya-değişen parçalar ve tramer kaydına göre değişir. aracımkaça’da bilgilerinizi girerek güncel piyasa ilanlarıyla karşılaştırılmış ücretsiz ön fiyatı hemen görebilirsiniz.'),
             (f'{full} değerlemesi ücretli mi?','Hayır. Online araç değerleme tamamen ücretsizdir ve fiyatı görmek için aracınızı satmanız gerekmez.'),
             (f'Hasarlı {full} değerlemesi yapılır mı?','Evet. Kroki üzerinden boyalı ve değişen parçaları, varsa tramer tutarını girerek hasarlı araçlar için de ön fiyat alabilirsiniz.'),
             (f'Eski model {full} kaç para eder?',f'Eski model yıllarda {full} fiyatını en çok kilometre, bakım geçmişi ve boya-değişen durumu belirler. Model yılını ve paketi seçerek o yıla ait güncel ön fiyatı görebilirsiniz.'),
             (f'{full} satarken nelere dikkat etmeliyim?','Ekspertiz raporu, bakım kayıtları ve tramer bilgisini hazır tutun; satışı noterde güvenli ödeme ile tamamlayın.')]
        if vt: faq[0]=(f'{full} kaç para eder?',f'{ayyil()} itibarıyla satıştaki {vt["n"]} {full} ilanının yarısı {tl(vt["p25"])} ile {tl(vt["p75"])} arasında; ortanca ilan fiyatı {tl(vt["p50"])}. Fiyat model yılı, paket, kilometre ve hasar durumuna göre değişir; kendi aracınız için ön fiyatı aracımkaça’da hemen görebilirsiniz.')
        deg_urls.append(page(f'/arac-degerleme/{ms}/{mds}/',title,desc,'',body,[('Anasayfa','/'),('Araç değerleme','/arac-degerleme/'),(m,f'/arac-degerleme/{ms}/'),(md,f'/arac-degerleme/{ms}/{mds}/')],faq=faq,extra_ld=agg_ld(full,vt,BASE+f'/arac-degerleme/{ms}/{mds}/') if vt else None))
        Y0=int(TODAY[:4])
        YS=years(full)
        for y in YS:
            age=Y0-y; k1=age*15000; k2=age*22000; fy=f'{y} {full}'
            kmt=('sıfır ya da sıfıra yakın' if age==0 else f'yaklaşık {k1:,}–{k2:,} km'.replace(',','.'))
            if age<=1: dur=f'{fy} henüz çok yeni bir araç. Bu yaştaki araçlarda fiyatı en çok paket, renk, kilometre ve üretici garantisinin devam edip etmediği belirler; çizik ya da lokal boya bile alıcının gözünde önemlidir.'
            elif age<=4: dur=f'{fy} genç bir ikinci el araç. Garanti süresi, yetkili servis bakım kayıtları ve hasarsız olması fiyatı belirgin şekilde yukarı taşır. Bu yaşta tramer kaydı ve değişen parça, alıcıların en çok sorduğu konudur.'
            elif age<=8: dur=f'{fy} orta yaşlı bir araç. Bu dönemde kilometre, ağır bakımların (triger, debriyaj, şanzıman yağı vb.) yapılıp yapılmadığı ve boya-değişen durumu fiyat farkını oluşturur.'
            else: dur=f'{fy} artık yaşlı sayılan bir araç. Fiyatı belirleyen en önemli konular motor ve şanzıman sağlığı, paslanma, bakım geçmişi ve ekspertiz sonucudur; bakımlı örnekler benzerlerinden belirgin şekilde daha iyi fiyat bulur.'
            near=[x for x in range(y+2,y-3,-1) if x!=y and x in YS]
            t2=f'{fy} kaç para? {y} model {full} fiyatı ve değerleme | aracımkaça'
            d2=f'{y} model {full} kaç para eder? Paket, kilometre ve boya-değişen bilgisine göre {fy} için ücretsiz değerleme yapın, güncel piyasa fiyatını ve emsal ilanları 2 dakikada görün.'
            vy=fv(full,y); psec=''
            if vy:
                t2=f'{fy} kaç para? {ayyil()}: {tl(vy["p25"])} – {tl(vy["p75"])} | aracımkaça'
                d2=f'{y} model {full} fiyatı {ayyil()}: güncel {vy["n"]} ilana göre {tl(vy["p25"])} – {tl(vy["p75"])}, ortanca {tl(vy["p50"])}, ortanca {kmf(vy["km50"])}. Kendi aracınız için ön fiyat 2 dakikada.'
                kt=[(a,b,vy.get(k)) for a,b,k in [('0','75.000 km','k1'),('75.000','150.000 km','k2'),('150.000 km','üzeri','k3')] if vy.get(k)]
                psec=(f'<h2>{fy} fiyatı ({ayyil()})</h2><div class="fkart"><div><b>{tl(vy["p25"])} – {tl(vy["p75"])}</b><span>ilanların yarısı bu aralıkta</span></div><div><b>{tl(vy["p50"])}</b><span>ortanca ilan fiyatı</span></div><div><b>{kmf(vy["km50"])}</b><span>ortanca kilometre</span></div><div><b>{vy["n"]}</b><span>incelenen ilan</span></div></div>'
                      +(f'<h3>Kilometreye göre {fy} fiyatı</h3><div style="overflow-x:auto"><table class="ftab"><thead><tr><th>Kilometre</th><th>Ortanca ilan fiyatı</th><th>İlan</th></tr></thead><tbody>'+''.join(f'<tr><td>{a} – {b}</td><td>{tl(c["p50"])}</td><td>{c["n"]}</td></tr>' for a,b,c in kt)+'</tbody></table></div>' if len(kt)>=2 else '')
                      +f'<p class="mut">Veriler {ayyil()} tarihinde satıştaki {fy} ilanlarından derlenmiştir; ilan fiyatları pazarlık payı içerir. Paket, hasar ve tramer durumu fiyatı ayrıca etkiler.</p>')
            b2=f"""<div class="hero2"><h1>{img}{y} {full} kaç para?</h1><p>{y} model {full} aracınızın güncel değerini öğrenin. Paket, kilometre ve hasar bilgisini girin; {fy} için güncel ilanlarla karşılaştırılmış ücretsiz ön fiyatı hemen görün.</p><a class="bigcta" href="/#teklif">{fy} fiyatımı göster →</a></div>
{psec}<h2>{fy} fiyatını neler etkiler?</h2><p>{dur}</p><ul class="list"><li><b>Araç yaşı:</b> {age if age else 'Bu yıl'}{' yaşında' if age else ' üretilmiş'}.</li><li><b>Beklenen kilometre:</b> Bu yaştaki bir araç için {kmt}. Bunun belirgin şekilde üzerindeki kilometre fiyatı düşürür, altındaki ise artırır.</li><li><b>Paket ve motor:</b> {full} için paket, motor ve vites tipi aynı yıl içinde bile ciddi fiyat farkı yaratır.</li><li><b>Boya, değişen ve tramer:</b> Orijinal parça sayısı ve tramer tutarı ön fiyata doğrudan yansır.</li></ul>
<p>{full} bir {sgn}; bu sınıfta {sgd}.</p>
<h2>{fy} değerlemesi nasıl yapılır?</h2>{DEG_STEPS}
<p>Değerleme ücretsiz ve bağlayıcı değildir. Fiyatı uygun bulursanız uzmanımız sizi arar; ekspertizden sonra aracınızı noterde güvenli ödeme ile hemen satın alırız.</p>
<h2>Diğer yıllar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{ms}/{mds}/{x}/">{x} {full}</a></li>' for x in near)}<li><a href="/arac-degerleme/{ms}/{mds}/">Tüm {full} yılları</a></li></ul>
<h2>{y} model diğer {m} araçlar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{ms}/{slug(x)}/{y}/">{y} {m} {x}</a></li>' for x in [o for o in others if y in years(m+' '+o)][:8])}</ul>"""+bloglinks(fy)
            f2=[(f'{fy} kaç para eder?',f'{y} model {full} fiyatı paket, kilometre, boya-değişen ve tramer kaydına göre değişir. Bilgilerinizi girerek güncel ilanlarla karşılaştırılmış ücretsiz ön fiyatı hemen görebilirsiniz.'),
                (f'{fy} için normal kilometre ne kadar?',f'Türkiye ortalamasına göre bu yaştaki bir araç için {kmt} normal kabul edilir.'),
                (f'Hasarlı {fy} satılır mı?','Evet. Boyalı, değişen parçası olan ve tramer kaydı bulunan araçlar için de ön fiyat alabilir, aracınızı satabilirsiniz.')]
            if vy: f2.insert(0,(f'{fy} kaç para?',f'{ayyil()} itibarıyla satıştaki {vy["n"]} adet {y} model {full} ilanının yarısı {tl(vy["p25"])} ile {tl(vy["p75"])} arasında, ortanca fiyat {tl(vy["p50"])}. İlanlardaki ortanca kilometre {kmf(vy["km50"])}.'))
            idx=bool(vy) or not FIYAT or full not in FIYAT
            u2=page(f'/arac-degerleme/{ms}/{mds}/{y}/',t2,d2,'',b2,[('Anasayfa','/'),('Araç değerleme','/arac-degerleme/'),(m,f'/arac-degerleme/{ms}/'),(md,f'/arac-degerleme/{ms}/{mds}/'),(str(y),f'/arac-degerleme/{ms}/{mds}/{y}/')],faq=f2,extra_ld=agg_ld(fy,vy,BASE+f'/arac-degerleme/{ms}/{mds}/{y}/') if vy else None,robots='index,follow,max-image-preview:large' if idx else 'noindex,follow')
            if idx: deg_urls.append(u2)
    title=f'{m} değerleme: {m} kaç para? Ücretsiz {m} fiyat hesaplama | aracımkaça'
    desc=f'Tüm {m} modelleri için ücretsiz araç değerleme. {", ".join(models[:4])} ve diğer {m} modellerinin güncel piyasa fiyatını yıl, paket ve kilometreye göre hemen öğrenin.'
    body=f"""<div class="hero2"><h1>{img}{m} değerleme</h1><p>{m} aracınızın güncel değerini öğrenin. Modelinizi seçin ya da doğrudan değerleme aracına geçin; ön fiyat ücretsiz ve 2 dakika.</p><a class="bigcta" href="/#teklif">{m} değerlemesi yap →</a></div>
<h2>Modele göre {m} değerleme</h2><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{ms}/{slug(x)}/">{m} {x}</a></li>' for x in models)}</ul>
<h2>{m} fiyatı nasıl hesaplanır?</h2><p>{m} aracınızın değeri; aynı model yılı ve donanımdaki {m} araçların şu an satıştaki ilan fiyatları baz alınarak, kilometre, boya-değişen parçalar ve tramer kaydına göre düzeltilerek hesaplanır.</p>{FACT}
<h2>Nasıl çalışır?</h2>{DEG_STEPS}
<h2>Diğer markalar</h2><ul class="chipl">{''.join(f'<li><a href="/arac-degerleme/{slug(k)}/">{k} değerleme</a></li>' for k in MARKALAR if k!=m)}</ul>"""
    faq=[(f'{m} aracımın değerini nasıl öğrenirim?',f'aracımkaça’da model yılı, {m} modeli, paket ve kilometre bilgisini girin; boya-değişen durumunu işaretleyin. Ücretsiz ön fiyat anında ekranda görünür.'),('Değerleme sonucu kesin fiyat mı?','Ön fiyat güncel piyasa verisine dayanır; kesin fiyat ekspertiz kontrolünden sonra netleşir.')]
    deg_urls.append(page(f'/arac-degerleme/{ms}/',title,desc,'',body,[('Anasayfa','/'),('Araç değerleme','/arac-degerleme/'),(m,f'/arac-degerleme/{ms}/')],faq=faq))
hubm=''.join(f'<li><a href="/arac-degerleme/{slug(m)}/">'+(f'<img src="/assets/logos/{logo_key(m)}.webp" alt="" width="22" height="16">' if logo_key(m) else '')+f'{m}</a></li>' for m in MARKALAR)
hubbody=f"""<div class="hero2"><h1>Ücretsiz araç değerleme: aracım kaç para?</h1><p>Aracınızın güncel piyasa değerini 2 dakikada öğrenin. Model yılı, marka, model, paket, kilometre ve boya-değişen bilgisini girin; yapay zeka destekli değerleme, aynı araçların güncel ilanlarıyla karşılaştırılmış ön fiyatı ve emsal araçları anında gösterir.</p><a class="bigcta" href="/#teklif">Ücretsiz değerleme yap →</a></div>
<h2>Araç değerleme nasıl yapılır?</h2>{DEG_STEPS}
<h2>Araç değerini etkileyen faktörler</h2>{FACT}
<h2>Online araç değerleme ile ekspertiz arasındaki fark</h2><p>Online araç değerleme, girdiğiniz bilgilere ve güncel piyasa verisine göre aracınızın yaklaşık değerini gösterir; ücretsizdir ve birkaç dakika sürer. Ekspertiz ise aracın kaporta, motor, şanzıman ve yürüyen aksamının uzman tarafından fiziksel olarak kontrol edilmesidir. aracımkaça’da önce online ön fiyatı görürsünüz; satmaya karar verirseniz ekspertiz sonrası kesin fiyat verilir.</p>
<h2>Değerleme sonrası ne olur?</h2><p>Fiyatı sadece öğrenmek istiyorsanız hiçbir yükümlülüğünüz yoktur. Satmak isterseniz uzmanımız sizi arar, ekspertiz randevusu ayarlar; satış noterde yapılır ve ödeme Güvenli Ödeme Sistemi ile hesabınıza geçer. 81 ilde hizmet veriyoruz.</p>
<h2>Markaya göre araç değerleme</h2><ul class="chipl">{hubm}</ul>
<h2>İle göre araç değerleme ve alım</h2><ul class="chipl">{''.join(f'<li><a href="/arac-alim/{slug(i)}/">{i}</a></li>' for i in ['İstanbul','Ankara','İzmir','Bursa','Antalya','Konya','Kocaeli','Adana','Gaziantep','Kayseri','Samsun','Eskişehir'])}<li><a href="/arac-alim/">Tüm iller</a></li></ul>"""
hubfaq=[('Araç değerleme ücretsiz mi?','Evet, aracımkaça’da araç değerleme tamamen ücretsizdir; üyelik ya da ilan gerekmez.'),('Araç değerleme ne kadar sürer?','Bilgileri girmek yaklaşık 2 dakika sürer; ön fiyat anında ekranda görünür.'),('Değerleme fiyatı neye göre hesaplanıyor?','Aynı marka, model, yıl ve paketteki araçların güncel ilan fiyatları baz alınır; kilometre, boya-değişen ve tramer kaydına göre düzeltme yapılır.'),('Hasarlı veya tramer kayıtlı araç değerlemesi yapılır mı?','Evet. Hasarlı parçaları ve tramer tutarını girerek ön fiyat alabilirsiniz.'),('Değerlemeden sonra aracımı satmak zorunda mıyım?','Hayır. Fiyatı öğrenip çıkabilirsiniz; satmak isterseniz uzmanımız sizi arar.')]
hubld={"@context":"https://schema.org","@type":"Service","name":"Ücretsiz online araç değerleme","serviceType":"Araç değerleme","provider":{"@type":"Organization","name":"aracımkaça","url":BASE},"areaServed":{"@type":"Country","name":"Türkiye"},"offers":{"@type":"Offer","price":"0","priceCurrency":"TRY"}}
deg_urls.append(page('/arac-degerleme/','Araç değerleme: aracım kaç para? Ücretsiz online araç fiyat hesaplama | aracımkaça','Ücretsiz online araç değerleme. Model yılı, marka, model, kilometre ve boya-değişen bilgisine göre aracınızın güncel piyasa değerini 2 dakikada öğrenin, emsal ilanları görün.','',hubbody,[('Anasayfa','/'),('Araç değerleme','/arac-degerleme/')],extra_ld=hubld,faq=hubfaq))
urls+=deg_urls

# ===== niyet sayfaları =====
TOPC=['İstanbul','Ankara','İzmir','Bursa','Antalya','Kocaeli','Konya','Adana']
cityl='<ul class="chipl">'+''.join(f'<li><a href="/arac-alim/{slug(i)}/">{i}</a></li>' for i in TOPC)+'<li><a href="/arac-alim/">Tüm iller</a></li></ul>'
LPS=[
('/aracim-kac-para/','Aracım kaç para? Ücretsiz araç fiyatı hesapla, 2 dakikada öğren | aracımkaça','Aracım kaç para eder? Model yılı, marka, model, kilometre ve hasar bilgisini girin; güncel piyasa ilanlarıyla karşılaştırılmış ücretsiz fiyatı 2 dakikada görün.',
 'Aracım kaç para?','Arabanızın bugün kaç para ettiğini merak ediyorsanız doğru yerdesiniz. Birkaç soruyu cevaplayın, güncel piyasa ilanlarıyla karşılaştırılmış ön fiyatınızı ve benzer araçları anında görün.',
 '<h2>Arabamın fiyatını nasıl öğrenirim?</h2>{STEPS}<h2>Fiyatı neler etkiler?</h2>{FACT}<h2>Fiyatı öğrendim, sonra ne olacak?</h2><p>Hiçbir yükümlülüğünüz yok. İsterseniz sadece fiyatı öğrenip çıkın. Satmak isterseniz uzmanımız sizi arar, ekspertiz randevusu ayarlar; satış noterde yapılır, ödeme Güvenli Ödeme Sistemi ile hesabınıza geçer.</p><h2>Şehrinize göre</h2>{CITY}',
 [('Aracım kaç para eder, nasıl öğrenirim?','aracımkaça’da model yılı, marka, model, paket, kilometre ve hasar bilgisini girin; güncel ilanlarla karşılaştırılmış ön fiyat anında ekranda görünür.'),('Ücretli mi?','Hayır, tamamen ücretsizdir ve üyelik gerekmez.'),('Fiyat ne kadar doğru?','Ön fiyat aynı araçların güncel ilan fiyatlarına dayanır; kesin fiyat ekspertiz sonrası netleşir.')]),
('/arabam-kaca-satarim/','Arabam kaça satarım? Arabanın satış fiyatını ücretsiz öğren | aracımkaça','Arabam kaça satarım diye düşünüyorsanız: marka, model, yıl, kilometre ve hasar bilgisini girin, güncel ilanlara göre hesaplanmış satış fiyatını 2 dakikada ücretsiz görün.',
 'Arabam kaça satarım?','Arabanızı satmadan önce kaça gideceğini bilmek pazarlıkta elinizi güçlendirir. Birkaç soruyu cevaplayın, aracınızın bugünkü satış fiyatını ve benzer ilanları anında görün.',
 '<h2>Arabamı kaça satacağımı nasıl öğrenirim?</h2>{STEPS}<h2>Satış fiyatını neler belirler?</h2>{FACT}<h2>Arabamı kaça satarım, kaça alırlar?</h2><p>İlan fiyatı ile gerçek satış fiyatı aynı değildir; ilanlar genelde pazarlık payıyla yazılır. aracımkaça size hem piyasadaki ilan fiyatlarını hem de aracınızı hemen satarsanız alabileceğiniz ön teklifi gösterir. Satmak isterseniz uzmanımız sizi arar; satış noterde yapılır, ödeme Güvenli Ödeme Sistemi ile hesabınıza geçer.</p><p>Ayrıca bakın: <a href="/aracim-kac-para/">Aracım kaç para?</a> · <a href="/arabam-kac-para/">Arabam kaç para eder?</a> · <a href="/arabami-hemen-sat/">Arabamı hemen sat</a></p><h2>Şehrinize göre</h2>{CITY}',
 [('Arabam kaça satarım, nasıl öğrenirim?','aracımkaça’da marka, model, yıl, paket, kilometre ve hasar bilgisini girin; güncel ilanlara göre hesaplanmış satış fiyatı anında ekranda görünür.'),('Arabamı ilan fiyatına satabilir miyim?','İlanlar pazarlık payıyla yazıldığı için gerçek satış fiyatı genelde ilan fiyatının biraz altındadır. Ön fiyat ekranında ikisini birlikte görürsünüz.'),('Fiyatı öğrenmek ücretli mi?','Hayır, tamamen ücretsizdir; üyelik gerekmez ve satmak zorunda değilsiniz.')]),
('/arabam-kac-para/','Arabam kaç para eder? Ücretsiz araba fiyatı hesaplama | aracımkaça','Arabam kaç para eder? Model yılı, marka, model, kilometre ve boya-değişen bilgisini girin; arabanızın güncel piyasa değerini 2 dakikada ücretsiz öğrenin.',
 'Arabam kaç para eder?','Arabanızın bugünkü piyasa değerini öğrenmek için ilan ilan gezmenize gerek yok. Bilgileri girin, aynı araçların güncel ilanlarıyla karşılaştırılmış fiyatı hemen görün.',
 '<h2>Arabamın kaç para ettiğini nasıl öğrenirim?</h2>{STEPS}<h2>Fiyatı neler etkiler?</h2>{FACT}<p>Ayrıca bakın: <a href="/arabam-kaca-satarim/">Arabam kaça satarım?</a> · <a href="/aracim-kac-para/">Aracım kaç para?</a> · <a href="/arac-degerleme/">Markaya göre araç değerleme</a></p><h2>Şehrinize göre</h2>{CITY}',
 [('Arabam kaç para eder?','Marka, model, yıl, kilometre ve hasar durumuna göre değişir. aracımkaça’da bilgileri girerek güncel ilanlara dayalı ön fiyatı ücretsiz görebilirsiniz.'),('Araba fiyatı hesaplama ne kadar doğru?','Ön fiyat aynı araçların güncel ilan fiyatlarına dayanır; kesin fiyat ekspertiz sonrası netleşir.')]),
('/hasarli-arac-alim/','Hasarlı araç alımı: hasarlı, boyalı, değişenli aracınızı değerinde satın | aracımkaça','Hasarlı, boyalı, değişenli veya tramer kayıtlı aracınız için ücretsiz ön fiyat alın. Hasar durumunu krokiden işaretleyin, gerçekçi fiyatı hemen görün; 81 ilde alım.',
 'Hasarlı araç alımı','Boyalı, değişenli ya da tramer kayıtlı aracınızı satmak zor olmak zorunda değil. Hasarı kroki üzerinde işaretleyin, hasar durumuna göre hesaplanmış ön fiyatı hemen görün.',
 '<h2>Hasarlı araç nasıl değerlenir?</h2><p>Hasarın yeri ve büyüklüğü fiyatı farklı etkiler: kaput, tavan ve şasi gibi parçalardaki işlemler daha fazla, kapı ve çamurluktaki lokal boyalar daha az etki eder. Tramer kaydının tutarı da hesaba katılır. Bu yüzden değerleme formunda her parçayı ayrı ayrı işaretlersiniz.</p>{STEPS}<h2>Hasarlı aracı satarken nelere dikkat etmeli?</h2><ul class="list"><li>Hasar bilgisini eksiksiz verin; ekspertizde ortaya çıkan fark pazarlığı zorlaştırır.</li><li>Tramer sorgusunu önceden yaptırın.</li><li>Satışı mutlaka noterde yapın, ödemeyi güvenli yöntemle alın.</li></ul><h2>Hizmet verdiğimiz iller</h2>{CITY}',
 [('Hasarlı aracımı satabilir miyim?','Evet. Boyalı, değişenli ve tramer kayıtlı araçlar için de ön fiyat alabilir, uygun bulursanız satabilirsiniz.'),('Tramer kaydı fiyatı ne kadar düşürür?','Kaydın tutarına, hasarın yerine ve aracın yaşına göre değişir. Formda tramer tutarını girerek aracınıza özel ön fiyatı görebilirsiniz.')]),
('/tramerli-arac-alim/','Tramer kayıtlı araç alımı: tramerli aracımı nasıl satarım? | aracımkaça','Tramer kayıtlı aracınızın değerini ücretsiz öğrenin. Tramer tutarını ve hasarlı parçaları girin, gerçekçi ön fiyatı hemen görün; ekspertiz ve noterle güvenli satış.',
 'Tramer kayıtlı araç alımı','Tramer kaydı olan araçlar da alıcı bulur; önemli olan kaydın aracın değerine etkisini doğru hesaplamaktır.',
 '<h2>Tramer kaydı fiyatı nasıl etkiler?</h2><p>Aynı tutardaki tramer kaydı, hasarın şasi, direk veya tavan gibi yapısal bir bölgede olup olmamasına göre fiyatı çok farklı etkiler. Kayıt tutarını ve işlem gören parçaları girdiğinizde ön fiyat buna göre hesaplanır. Ayrıntılar için <a href="/blog/tramer-kaydi-arac-fiyati.html">tramer kaydı ve araç fiyatı</a> yazımıza bakabilirsiniz.</p>{STEPS}{FACT}<h2>İller</h2>{CITY}',
 [('Tramer kaydı olan araç satılır mı?','Evet. Tramer kaydı fiyatı etkiler ama satışa engel değildir.'),('Tramer tutarını nereden öğrenirim?','Şasi numarası veya plaka ile sigorta bilgi merkezi üzerinden sorgulayabilirsiniz.')]),
('/ticari-arac-alim/','Ticari araç alımı: panelvan, kamyonet ve hafif ticari aracınızı satın | aracımkaça','Hafif ticari, panelvan ve kamyonet gibi ticari araçlarınız için ücretsiz ön fiyat alın. Doblo, Fiorino, Caddy, Transit, Courier ve diğer modeller; 81 ilde alım.',
 'Ticari araç alımı','Hafif ticari aracınızı ilan vermeden, uzun pazarlık süreciyle uğraşmadan değerinde satın.',
 '<h2>Hangi ticari araçları alıyoruz?</h2><ul class="chipl">'+''.join(f'<li><a href="/arac-degerleme/{slug(b)}/{slug(m)}/">{b} {m}</a></li>' for b,m in [('Fiat','Doblo'),('Fiat','Fiorino'),('Volkswagen','Caddy'),('Volkswagen','Transporter'),('Ford','Transit'),('Ford','Courier'),('Ford','Connect'),('Renault','Kangoo') ,('Peugeot','Partner'),('Citroen','Berlingo'),('Opel','Combo'),('Dacia','Dokker')] if slug(m) in [slug(x) for x in MARKALAR.get(b,[])])+'</ul><h2>Ticari araçta fiyatı ne belirler?</h2><p>Ticari araçlarda kilometre yüksek olsa bile düzenli bakım geçmişi fiyatı korur. Kasa tipi, koltuk sayısı, ruhsat durumu (ticari/binek) ve hasar geçmişi fiyatı etkileyen başlıca kalemlerdir.</p>{STEPS}<h2>İller</h2>{CITY}',
 [('Yüksek kilometreli ticari aracımı satabilir miyim?','Evet. Ticari araçlarda kilometre yüksek olabilir; bakım geçmişi ve hasar durumu fiyatta daha belirleyicidir.')]),
('/arabami-hemen-sat/','Arabamı hemen sat: ilan vermeden aracınızı değerinde satın | aracımkaça','Arabanızı ilan vermeden, pazarlıkla uğraşmadan hemen satın. Ücretsiz ön fiyatı 2 dakikada görün; ekspertiz, noter ve Güvenli Ödeme Sistemi ile 81 ilde güvenli satış.',
 'Arabamı hemen sat','İlan vermek, telefon trafiği ve pazarlık uğraşı olmadan aracınızı satmanın en hızlı yolu: önce ücretsiz ön fiyatınızı görün, uygun bulursanız uzmanımız sizi arasın.',
 '<h2>Nasıl çalışır?</h2>{STEPS}<h2>Neden aracımkaça?</h2><ul class="list"><li><b>İlan yok:</b> Aracınızı sitelere koymanız, gelen telefonlarla uğraşmanız gerekmez.</li><li><b>Şeffaf fiyat:</b> Ön fiyatın hangi ilanlara göre hesaplandığını emsal araçlarla görürsünüz.</li><li><b>Güvenli satış:</b> Satış noterde yapılır, ödeme Güvenli Ödeme Sistemi ile hesabınıza geçer.</li></ul><h2>Markanıza göre</h2><ul class="chipl">'+''.join(f'<li><a href="/arac-sat/{slug(m)}/">{m} sat</a></li>' for m in list(MARKALAR)[:14])+'</ul><h2>İlinize göre</h2>{CITY}',
 [('Arabamı ne kadar sürede satarım?','Ön fiyat anında çıkar. Satmak isterseniz uzmanımız sizi arar ve ekspertiz randevusu ayarlar; süre randevu ve evrak durumuna göre değişir.'),('Ödemeyi nasıl alırım?','Satış noterde yapılır, ödeme Güvenli Ödeme Sistemi ile hesabınıza geçer.')]),
]
for path,title,desc,h1,intro,body,faq in LPS:
    b=f'<div class="hero2"><h1>{h1}</h1><p>{intro}</p><a class="bigcta" href="/#teklif">Ücretsiz fiyatımı gör →</a></div>'+body.replace('{STEPS}',DEG_STEPS).replace('{FACT}',FACT).replace('{CITY}',cityl)+'<p style="margin-top:24px"><a href="/arac-degerleme/">Markaya ve modele göre araç değerleme</a></p>'
    urls.append(page(path,title,desc,'',b,[('Anasayfa','/'),(h1,path)],faq=faq))
# sitemap: mevcut blog girdilerini koru
sm=os.path.join(ROOT,'sitemap.xml');old=open(sm).read() if os.path.exists(sm) else ''
keep=[u for u in re.findall(r'<url>.*?</url>',old,re.S) if '/blog/' in u or '<loc>'+BASE+'/</loc>' in u]
new=[f'  <url><loc>{BASE}{u}</loc><lastmod>{TODAY}</lastmod><changefreq>weekly</changefreq><priority>{"0.9" if u=="/arac-degerleme/" else "0.8" if u.count("/")==2 else "0.7"}</priority></url>' for u in urls]
open(sm,'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+'\n'.join(['  '+k.strip() for k in keep]+new)+'\n</urlset>\n')
print(len(urls),'sayfa')
