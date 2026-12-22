# v72 – Kaynakları güncelle ve ortak tasarım (22.12.2026)

## Kaynakları güncelle
- Yetki: harita için veri düzenleme, döküm için ayrıca muhasebe.
- “Güncel Ana Harita” KMZ'si ile 120.99 ve 127 dökümleri tek pencerede seçilir. Dosyalar tarayıcıda okunur; onaydan önce kayıt değişmez.
- Klasör kodları: A mevcut, B planlanan (“önceki onaylı planda olup” alt klasörü ayrı durum), C kaldırılacak, D yol/otopark, E ve ayrımsız liste belirtilmemiş, F arşiv plan. Teklif, pafta görüntüsü ve taslaklar alınmaz.
- Dış hattı olan tesisin etiket noktası ayrıca sayılmaz. Bozuk geometri düzeltilmez, listelenir.
- Onay tarihi yazmayan plan “güncel” sayılmaz.
- Eski planlar arşive, eski sınır “önceki sınır çizimleri”ne alınır. Bir metreye kadar sınır farkı değişiklik sayılmaz.
- Adı birebir eşleşmeyen park yalnız öneridir; kullanıcı işaretlemeden alınmaz.
- Dökümde kaybolan satır, eksik alt hesap veya eski tarih varsa ek onay istenir.

## Muhasebe dökümü
- Sütunlar başlık adından bulunur; 18 ve 19 sütunlu düzenler okunur. Önceki sürüm sabit sıra kullandığı için 18 sütunlu dökümü okuyamıyordu.

## Tasarım
- `tasarim-v72.css` son yüklenen dosyadır ve yalnız ekranı etkiler; resmî form ve rapor baskısı değişmez.
