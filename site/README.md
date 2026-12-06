# aracimkaca.com site dosyaları

## Klasörler
- `index.html`: anasayfa (teklif formu, SEO etiketleri, son blog yazıları)
- `posts/`: blog yazılarının kaynak dosyaları (her yazı bir `.md` dosyası)
- `blog/`: derlenmiş blog sayfaları (`build.py` üretir, elle düzenlemeyin)
- `assets/`: görseller ve blog stili
- `sitemap.xml`, `robots.txt`: Google için (`build.py` üretir)
- `build.py`: blogu derleyen araç (yalnızca Python 3 gerekir)

## Her gün yeni yazı eklemek
1. `posts/` klasörüne yeni bir dosya ekleyin, örnek: `posts/2026-12-04-boyali-arac-deger-kaybi.md`
2. Dosyanın başına şu bilgileri yazın, altına yazının metnini ekleyin:

```
---
title: Boyalı araç ne kadar değer kaybeder?
description: Google sonuçlarında görünecek 140-160 karakterlik özet.
date: 2026-12-04
slug: boyali-arac-deger-kaybi
keywords: boyalı araç değer kaybı, lokal boya, değişen parça
---
Giriş paragrafı...

## Ara başlık
Metin... Kalın yazı için **böyle**, link için [metin](adres.html).

- madde
- madde
```

3. Terminalde site klasöründe `python3 build.py` çalıştırın.
4. Değişen dosyaları (`index.html`, `blog/`, `sitemap.xml`) sunucuya yükleyin.

İleri tarihli yazılar (`date` bugünden sonra) o gün gelene kadar yayınlanmaz; böylece yazıları önceden hazırlayıp her gün `build.py` çalıştırabilirsiniz.

## Google'da çıkmak için ilk kurulum
1. Siteyi yayına alın (alan adı `aracimkaca.com`, farklıysa `build.py` içindeki `SITE_URL` ve `index.html` içindeki adresleri değiştirin).
2. Google Search Console'a siteyi ekleyip `https://aracimkaca.com/sitemap.xml` adresini gönderin.
3. Google Business Profile (işletme profili) açın.

## API bağlantısı
`index.html` içinde `const API={base:'',key:''}` satırına API adresini yazın. Beklenen uç noktalar aynı yerdeki açıklamada listelidir. Yönetim paneli: `siteadresi/yonetim/` (eski `#panel` adresi oraya yönlenir) (yayına almadan önce sunucu tarafında şifre korumalı yapılmalıdır).

Çalışan (arayıcı) paneli: `siteadresi/calisan/`. Çalışan yalnızca kendisine atanan talepleri görür. Atama, yönetim panelindeki **Data dağıtımı** ekranından yapılır (eşit dağıtım, yükü az olana öncelik, tek kişiye atama, devir, geri alma). Canlıda bu filtre sunucuda uygulanmalıdır: `GET /leads?staff={oturumdaki çalışan}`. Çalışan hiçbir koşulda başkasının kaydını çekememelidir.


Değerleme sayfası: `siteadresi/degerleme/?id={talep id}`. Yönetim ve çalışan panellerinden açılır. Fiyat güncelleme, WhatsApp onay ve ulaşılamadı mesajı, not, emsal araçlar, fiyatı etkileyenler ve "Müşteri çıktısı" (iç bilgiler gizli, A4 yazdırma / PDF) bu sayfada. Çalışan yalnızca kendisine atanan kaydı açabilir; canlıda bu kontrol sunucuda yapılmalıdır.
