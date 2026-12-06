# Günlük blog yazısı kuralları (otomasyon)
- Her çalıştırmada TEK yeni yazı: `site/posts/YYYY-MM-DD-slug.md` (tarih = bugün, İstanbul).
- Ön bilgi alanları: title, description (150-160 karakter), date, slug, keywords. Mevcut yazılarla aynı biçim.
- Konu: Türkiye'de ikinci el araç satan/değerleten kişilerin Google'da gerçekten aradığı bir soru. `site/posts` ve `KONULAR.md` içindeki konuları tekrar etme.
- 600-1000 kelime, Türkçe, sade; ## alt başlıklar, gerekiyorsa liste. Uydurma rakam, yasa maddesi, ücret yazma; emin olunmayan güncel bilgi için "güncel tutarı resmi kaynaktan kontrol edin" de.
- Yazıda sitenin ilgili sayfalarına 2-4 iç bağlantı ver (ör. /arac-degerleme/fiat/egea/, /arac-alim/istanbul/, /hasarli-arac-alim/, /blog/...). Sadece var olan yolları kullan (site/sitemap.xml'e bak).
- Sonu her zaman şu bölümle biter: "## Aracınızın değerini hemen öğrenin" + mevcut yazılardaki CTA paragrafı.
- Sonra `cd site && python3 build.py`, `KONULAR.md`'ye konuyu ekle, commit ve push et.
