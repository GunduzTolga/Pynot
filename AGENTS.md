# Pynot: yapay zekâ araçları için kurallar

**Önce YOL-HARITASI.md oku:** amaç, durum, komutlar, kararlar ve dersler orada. Koda oradan git, bütün depoyu tarama.

## Not ve devir
- "Not:" gelirse `main` dalındaki YOL-HARITASI.md'ye tek satır yaz (hata: Bulunan sorunlar, fikir: Sonra), [skip ci] ile hemen `main`'a gönder, işe başlama. Gönderilmeden "kaydettim" deme.
- İş biterken ya da yarım kalırken durumu, dalı ve sıradaki adımı oraya yaz, dalı GitHub'a gönder. Gönderilmeyen işi başka araç göremez.
- YOL-HARITASI.md 8.000 karakteri geçmez: maddeyi denenince tarihle işaretle, biteni kısalt, yeni plan dosyası açma. Dosya kodla çelişirse kod doğrudur.
- Sürüm çıkarken "Şu an" ve "Sürümler" aynı commit'te yenilenir.

## Çalışma
- Tolga'yla Türkçe ve sade konuş. Planlı işte her adımda onay sorma.
- İşi `main`'dan açılan kısa bir dalda yap, PR aç. Birleştirme, yayın, silme ve para tutan iş Tolga'nın onayıyla (tek istisna "Not:"). Başkasının dalına yazma.
- Kararlar'a uy, geri çevrilen yolu yeniden önerme. İstek hedefle çelişiyorsa önce söyle.
- "Çalışıyor" yalnız denendiyse, nerede denendiğiyle yazılır.
- Hatayı kapatmadan aynı türü her yerde ara, türü yakalayan test yaz. Aynı parça iki kez bozulduysa yama değil tasarım değişir.
- Önemli hata (para, veri, güvenlik, kilitlenme) açıkken yeni özelliğe başlama.
- Tarama yalnız değişen parçaya, en çok iki tur.
- Parola, anahtar, kişi ve müşteri bilgisi depoya ya da sohbete yazılmaz.
- Bu depo herkese açık: "Not:" dahil hiçbir yere kişisel ya da özel bilgi yazma; emin değilsen önce sor.
