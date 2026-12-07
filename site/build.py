#!/usr/bin/env python3
"""aracımkaça blog derleyici.

Kullanım:  python3 build.py
- posts/ klasöründeki her .md dosyasından blog/<slug>.html sayfası üretir
- blog/index.html (tüm yazılar) sayfasını üretir
- index.html içindeki "son yazılar" bölümünü günceller
- sitemap.xml ve robots.txt dosyalarını yeniden yazar
Ek paket gerekmez (yalnızca Python 3).
"""
import html, json, re
from datetime import date
from pathlib import Path

SITE_URL = "https://aracimkaca.com"   # alan adı değişirse burayı düzenleyin
SITE_NAME = "aracımkaça"
ROOT = Path(__file__).resolve().parent
POSTS, BLOG = ROOT / "posts", ROOT / "blog"
AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"]
LOGO = '<svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="13" fill="#1f5eff"/><path d="M6 35v-6.5c0-1.7 1.2-3.2 2.9-3.6l5.3-1.2 5-5.6c.9-1 2.2-1.6 3.6-1.6h6.4c1.4 0 2.8.6 3.7 1.8l4 5.2 2.4.6c1.5.4 2.7 1.8 2.7 3.4V35H6z" fill="#fff"/><circle cx="14.5" cy="35" r="5" fill="#1f5eff"/><circle cx="14.5" cy="35" r="3" fill="#fff"/><circle cx="33.5" cy="35" r="5" fill="#1f5eff"/><circle cx="33.5" cy="35" r="3" fill="#fff"/><path d="M23.055736636245115 26.89602346805737H25.396675358539767V26.66329856584094C25.396675358539767 25.86929595827901 25.773142112125164 25.472294654498047 26.491851368970018 25.047913950456326C27.47066492829205 24.479791395045634 28.134615384615387 23.767926988265973 28.134615384615387 22.55638852672751C28.134615384615387 20.6877444589309 26.55345501955672 19.75 24.424706649282925 19.75C22.487614080834422 19.75 20.86538461538462 20.667209908735334 20.86538461538462 22.857561929595832H23.411668839634945C23.411668839634945 22.28259452411995 23.87027379400261 21.885593220338983 24.411016949152547 21.885593220338983C24.903846153846157 21.885593220338983 25.30084745762712 22.220990873533246 25.30084745762712 22.72066492829205C25.30084745762712 23.275097783572363 24.82170795306389 23.617340286831812 24.191981747066496 24.034876140808347C23.44589308996089 24.51401564537158 23.055736636245115 25.02053455019557 23.055736636245115 26.66329856584094ZM24.22620599739244 30.25C25.116036505867015 30.25 25.691003911342897 29.729791395045634 25.691003911342897 28.887874837027383C25.691003911342897 28.045958279009128 25.116036505867015 27.52574967405476 24.22620599739244 27.52574967405476C23.336375488917867 27.52574967405476 22.761408083441985 28.045958279009128 22.761408083441985 28.887874837027383C22.761408083441985 29.729791395045634 23.336375488917867 30.25 24.22620599739244 30.25Z" fill="#1f5eff"/></svg>'


def tr_date(d):
    y, m, g = map(int, d.split("-"))
    return f"{g} {AYLAR[m - 1]} {y}"


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"\[(.+?)\]\((.+?)\)", lambda m: f'<a href="{html.escape(m.group(2))}">{m.group(1)}</a>', t)
    return t


def md(text):
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>"); para = []
        if lst:
            out.append(f"<{lst[0]}>" + "".join(f"<li>{inline(i)}</li>" for i in lst[1]) + f"</{lst[0]}>"); lst = None
    for line in text.splitlines():
        s = line.strip()
        if not s:
            flush(); continue
        m = re.match(r"^(#{2,3})\s+(.*)", s)
        if m:
            flush(); n = len(m.group(1)); out.append(f"<h{n}>{inline(m.group(2))}</h{n}>"); continue
        m = re.match(r"^(-|\d+\.)\s+(.*)", s)
        if m:
            kind = "ul" if m.group(1) == "-" else "ol"
            if para: flush()
            if not lst or lst[0] != kind:
                flush(); lst = (kind, [])
            lst[1].append(m.group(2)); continue
        if lst: flush()
        para.append(s)
    flush()
    return "\n".join(out)


def load():
    posts = []
    for f in sorted(POSTS.glob("*.md")):
        raw = f.read_text(encoding="utf-8")
        m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", raw, re.S)
        if not m:
            print("Atlandı (başlık bilgisi yok):", f.name); continue
        meta = dict(re.findall(r"^(\w+):\s*(.+)$", m.group(1), re.M))
        for k in ("title", "description", "date", "slug"):
            if k not in meta:
                raise SystemExit(f"{f.name}: '{k}' eksik")
        if meta["date"] > date.today().isoformat():
            print("İleri tarihli, yayınlanmadı:", f.name); continue
        meta["body"] = m.group(2)
        meta["words"] = len(re.findall(r"\w+", m.group(2)))
        posts.append(meta)
    posts.sort(key=lambda p: p["date"], reverse=True)
    return posts


def head(title, desc, url, extra="", og_type="website"):
    t, d = html.escape(title), html.escape(desc)
    return f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="{SITE_NAME}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{url}">
<meta property="og:locale" content="tr_TR">
<meta name="twitter:card" content="summary">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/blog.css">
<script src="/assets/t.js" defer></script>
<script>(function(){{try{{var q=new URLSearchParams(location.search),r=document.referrer,h='',ua=navigator.userAgent||'';try{{h=r?new URL(r).hostname.replace(/^www[.]/,''):''}}catch(e){{}}if(h&&/(aracimkaca|hemenfiyatal)[.]com$/.test(h))return;var u=q.get('utm_source'),s='';if(u){{var md=q.get('utm_medium')||'';s=/^(ig|instagram|fb|facebook|meta)$/i.test(u)&&/paid|cpc|reklam|ad/i.test(md)?(/^(fb|facebook)$/i.test(u)?'Facebook Reklam':'Instagram Reklam'):u+(md?' / '+md:'')}}else if(q.get('fbclid')&&/Instagram/.test(ua)&&!h)s='Instagram';else if(q.get('gclid')||q.get('gbraid')||q.get('wbraid'))s='Google Reklam';else if(/(^|[.])google[.]/.test(h))s='Google';else if(/instagram/.test(h)||/Instagram/.test(ua))s='Instagram';else if(/facebook|fb[.]com/.test(h)||/FBAN|FBAV/.test(ua))s='Facebook';else if(q.get('fbclid'))s='Instagram / Facebook';else if(/bing[.]/.test(h))s='Bing';else if(/yandex/.test(h))s='Yandex';else if(/youtube/.test(h))s='YouTube';else if(/tiktok/.test(h))s='TikTok';else if(/^t[.]co$|twitter|x[.]com/.test(h))s='X (Twitter)';else if(/sahibinden/.test(h))s='Sahibinden';else if(h)s=h;var p=null;try{{p=JSON.parse(localStorage.getItem('hf-src')||'null')}}catch(e){{}}if(!s&&p&&Date.now()-p.t<2592e6)return;localStorage.setItem('hf-src',JSON.stringify({{s:s||'Direkt',h:h,c:q.get('utm_campaign')||'',l:location.pathname+(location.search.length<80?location.search:''),t:Date.now()}}))}}catch(e){{}}}})()</script>
{extra}
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/favicon-96.png" type="image/png" sizes="96x96"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
</head>
<body>
<header class="top"><div class="in"><a class="logo" href="../index.html"><span>aracım<span style="color:#1f5eff">kaça?</span></span></a><nav class="nav"><a class="hide" href="index.html">Blog</a><a class="btn" href="../index.html#teklif">Teklif al</a></nav></div></header>
"""


FOOT = f"""<footer><div class="in"><span>© {date.today().year} aracimkaca.com · 81 ilden ikinci el araç alımı</span><span><a href="index.html">Blog</a> · <a href="../index.html">Anasayfa</a> · <a href="https://www.instagram.com/aracinkaca/" target="_blank" rel="noopener me">Instagram @aracinkaca</a></span></div></footer>
</body>
</html>
"""

CTA = """<div class="cta"><div><h2>Aracınızın fiyatını hemen öğrenin</h2><p>Ücretsiz, bağlayıcı değil. Yapay zeka destekli ön fiyat.</p></div><a class="btn" href="../index.html#teklif">Teklif al</a></div>"""


def card(p, prefix=""):
    return (f'<a class="post" href="{prefix}{p["slug"]}.html"><time datetime="{p["date"]}">{tr_date(p["date"])}</time>'
            f'<h3>{html.escape(p["title"])}</h3><p>{html.escape(p["description"])}</p><span>Devamını oku →</span></a>')


def build():
    BLOG.mkdir(exist_ok=True)
    posts = load()
    for old in BLOG.glob("*.html"):
        old.unlink()
    for p in posts:
        url = f"{SITE_URL}/blog/{p['slug']}.html"
        ld = [{
            "@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"],
            "description": p["description"], "datePublished": p["date"], "dateModified": p.get("updated", p["date"]),
            "inLanguage": "tr-TR", "mainEntityOfPage": url, "keywords": p.get("keywords", ""),
            "author": {"@type": "Organization", "name": SITE_NAME},
            "publisher": {"@type": "Organization", "name": SITE_NAME, "url": SITE_URL}},
            {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Anasayfa", "item": SITE_URL + "/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": SITE_URL + "/blog/"},
                {"@type": "ListItem", "position": 3, "name": p["title"], "item": url}]}]
        extra = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
        extra += f'\n<meta property="article:published_time" content="{p["date"]}">'
        _i = posts.index(p); _n = len(posts)
        others = [posts[(_i + k) % _n] for k in range(1, min(5, _n))]  # her yazı farklı 4 yazıya bağlanır
        body = md(p["body"])
        page = head(f'{p["title"]} | {SITE_NAME}', p["description"], url, extra, "article")
        page += f"""<main class="wrap"><nav class="crumb" aria-label="Konum"><a href="../index.html">Anasayfa</a> › <a href="index.html">Blog</a></nav>
<article><h1>{html.escape(p["title"])}</h1><p class="meta"><time datetime="{p["date"]}">{tr_date(p["date"])}</time> · {max(1, round(p["words"] / 200))} dk okuma</p>
{body}
</article>
{CTA}
{'<section class="more"><h2>Diğer yazılar</h2><div class="list">' + "".join(card(o) for o in others) + '</div></section>' if others else ''}
</main>
""" + FOOT
        (BLOG / f'{p["slug"]}.html').write_text(page, encoding="utf-8")

    idx_url = f"{SITE_URL}/blog/"
    ld = {"@context": "https://schema.org", "@type": "Blog", "name": "aracımkaça Blog", "url": idx_url,
          "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": f"{SITE_URL}/blog/{p['slug']}.html", "datePublished": p["date"]} for p in posts]}
    page = head("Araç satış rehberi ve blog | aracımkaça", "İkinci el araç satışı, araç değerleme, tramer, ekspertiz ve noter süreçleri hakkında güncel rehber yazıları.",
                idx_url, f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')
    page += ('<main class="wrap"><nav class="crumb" aria-label="Konum"><a href="../index.html">Anasayfa</a> › Blog</nav>'
             '<h1 style="font-size:clamp(32px,4.6vw,46px)">Araç satış rehberi</h1><p class="lead">Aracınızı satmadan önce bilmeniz gerekenler: değerleme, hasar kaydı, ekspertiz ve noter süreçleri.</p>'
             '<div class="list" style="margin-top:28px">' + "".join(card(p) for p in posts) + "</div>" + CTA + "</main>\n" + FOOT)
    (BLOG / "index.html").write_text(page, encoding="utf-8")

    home = ROOT / "index.html"
    h = home.read_text(encoding="utf-8")
    latest = "".join(card(p, "blog/") for p in posts[:3])
    h2 = re.sub(r"(<!--BLOG-START-->).*?(<!--BLOG-END-->)", lambda m: m.group(1) + latest + m.group(2), h, flags=re.S)
    home.write_text(h2, encoding="utf-8")

    urls = [(SITE_URL + "/", date.today().isoformat(), "daily", "1.0"), (idx_url, posts[0]["date"] if posts else date.today().isoformat(), "daily", "0.8")]
    urls += [(f"{SITE_URL}/blog/{p['slug']}.html", p.get("updated", p["date"]), "monthly", "0.7") for p in posts]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sm += "".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod><changefreq>{c}</changefreq><priority>{pr}</priority></url>\n" for u, d, c, pr in urls)
    _old = (ROOT / "sitemap.xml").read_text(encoding="utf-8") if (ROOT / "sitemap.xml").exists() else ""
    sm += "".join("  " + u.strip() + "\n" for u in re.findall(r"<url>.*?</url>", _old, re.S) if "/blog/" not in u and f"<loc>{SITE_URL}/</loc>" not in u)
    sm += "</urlset>\n"
    (ROOT / "sitemap.xml").write_text(sm, encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nDisallow: /yonetim/\nDisallow: /calisan/\nDisallow: /degerleme/\nDisallow: /giris/\nDisallow: /api/\n\nSitemap: {SITE_URL}/sitemap.xml\n", encoding="utf-8")
    print(f"{len(posts)} yazı derlendi. blog/, sitemap.xml ve anasayfa güncellendi.")


if __name__ == "__main__":
    build()
