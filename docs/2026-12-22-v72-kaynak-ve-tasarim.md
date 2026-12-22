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

## v73
- Pencere açılırken sunucuya yazma bağlantısı denetlenir. Kapalıysa nedeni ve “Anahtarı yenile” düğmesi gösterilir, kayıt düğmesi kapalı kalır.
- Süresi dolmuş anahtar artık “harita sunucuda değişti” diye bildirilmez.
- Ayrı klasörlerdeki dosyalar sırayla eklenebilir; önceki seçim silinmez.
- Kayıt sonunda sunucuya yazılan sürüm, satır ve son yevmiye ayrı ekranda gösterilir.
- Döküm 30 günden eskiyse veya ana harita aktarılmamışsa Genel Durum'da uyarı çıkar.

## v74
- `#/guncelle` bağlantısı yönetici girişini, ardından güncelleme penceresini açar.
- “Klasörden kendisi bulsun”: seçilen ana klasörde en yeni ana harita ve en yeni tarihli klasördeki 120/127 dökümleri bulunur. Klasör izni yalnız o tarayıcıda hatırlanır.
- Adı birebir olmayan eşleşmeler işaretli gelir ve uyarı notuyla gösterilir; kayıt yine onayla yapılır.

## v75
- Ana haritanın 45. sürümdeki klasör adları okunur: “02 – YENİ PLAN (geçerli)”, “05 – ESKİ PLAN (GEÇERSİZ)”, “06 – TASLAK”. Önceki düzen de okunmaya devam eder.
- Eski planlar arşive alınır. Taslak ve tanınmayan klasörler alınmaz, önizlemede adı ve çizim sayısıyla yazılır.
- Haritadaki plan onayı park kartındaki GYP onayından farklıysa önizlemede uyarı çıkar; kart kendiliğinden değişmez.

## v76
- “01 – Güncel Sınır” içindeki “sahipli arazi – orman parkı DIŞI” klasörü park sınırına katılmaz; önizlemede not olarak yazılır. Önceki sürüm bu parçaları ikinci bir sınır poligonu sayıyordu.

## v77
- Telefonda Genel Durum'daki borç tutarı metnin altına iner, kesilmez. Hesaplama tabloları kendi içinde kayar; park dosyasındaki uzun durum etiketi satıra bölünür.
- Yalnız arşivdeki eski planı değişen park artık “Aynı” sayılmaz, “Değişecek” olarak işaretli gelir (47. sürümde Kayabaşı).
- Statüsü boş parkta Ek-2 satırına “undefined” yazılmaz.

## v78
- Çizimi aynı kalıp yalnız adı, durumu, klasörü veya kart bilgisi değişen tesis de fark sayılır; park “Değişecek” olarak işaretli gelir ve tesis sayısı yazılır. Önceki sürüm böyle parkı “Aynı” gösterip atlıyordu (48. sürümde İmrahor ve Göktürk).
