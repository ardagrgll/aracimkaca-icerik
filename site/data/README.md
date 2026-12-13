# Fiyat verisi (SEO sayfaları için)

- `modeller.json`: seo_build.py'deki marka/model/yıl listesi (topla.js bunu okur).
- `topla.js`: aracimkaca.com/yonetim'e yönetici olarak girilmiş bir sekmede konsolda çalıştırılır; OtoAPI ilanlarından her model/yıl için fiyat dağılımını (p10–p90, ortanca km, km'ye göre fiyat) toplar ve `fiyat.json` indirir.
- `fiyat.json`: buraya konur, sonra `cd site && python3 seo_build.py` çalıştırılır.

seo_build.py davranışı:
- Verisi olan model ve model-yıl sayfalarına fiyat tablosu, km'ye göre fiyat, sayılı SSS ve Product/AggregateOffer işaretlemesi eklenir; başlık ve açıklamaya fiyat aralığı yazılır.
- Bir modelin verisi varsa, o modelin ilanı 5'ten az olan yıl sayfaları `noindex` yapılır ve site haritasından çıkarılır (ince içerik).
- Hiç verisi olmayan modellerin sayfaları eskisi gibi kalır.
- Veriyi ayda bir yenilemek yeterli.
