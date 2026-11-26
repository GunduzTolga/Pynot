# 🚀 Pynot'a Hoş Geldiniz!

**Pynot**, Windows masaüstünde `.md` (Markdown) başta olmak üzere tüm metin, kod ve tablo dosyalarınızı **modern derlenmiş görünümde** açmanız, canlı önizleme ile düzenlemeniz ve yönetmeniz için tasarlandı.

> [!TIP]
> **Hızlı Geçiş:** Üst barda bulunan **Okuma (Derlenmiş)**, **Bölünmüş (Canlı Önizleme)** ve **Düzenle (Kaynak)** butonlarıyla veya `Ctrl+1`, `Ctrl+2`, `Ctrl+3` kısayollarıyla görünüm modları arasında anında geçiş yapabilirsiniz!

---

## ✨ Neler Yapabilirsiniz?

- [x] **Markdown (`.md`, `.markdown`)** dosyalarını tam derlenmiş modern tipografiyle görüntüleme
- [x] **Üç Modlu Deneyim:** Okuma Modu, Bölünmüş Canlı Önizleme ve Zengin Kaynak Editörü
- [x] **Tablo Verileri (`.csv`, `.tsv`):** Otomatik filtreleme, sıralama ve arama destekli modern tablo görünümü
- [x] **Kod ve Yapılandırma Dosyaları (`.py`, `.js`, `.json`, `.yaml`, `.html`, `.css`, `.sql`, `.log`, `.txt`, `.ini`):** Otomatik dil algılama, sözdizimi renklendirme (Syntax Highlighting) ve JSON Ağaç/Formatlama araçları
- [x] **Windows "Birlikte Aç" & Sağ Tık Desteği:** Masaüstündeki herhangi bir dosyaya sağ tıklayıp **"Pynot ile Aç"** diyebilir veya `.md` dosyalarını çift tıklamayla doğrudan Pynot'ta açabilirsiniz
- [ ] Kendi notlarınızı oluşturup `Ctrl+S` ile kaydedin! *(Bu kutucuğa Okuma modunda doğrudan tıklayarak işaretleyebilirsiniz!)*

---

## 🖥️ Masaüstündeki `.md` Dosyalarını Doğrudan Açma

Masaüstünüzdeki bir `.md` dosyasına çift tıkladığınızda doğrudan **Pynot** ile derlenmiş olarak açılması için:

1. Sağ üstteki **⚡ Windows Entegrasyonu** butonuna tıklayın (veya ilk açılışta otomatik tanımlanmıştır).
2. Masaüstünde herhangi bir `.md` dosyasına **Sağ Tık → Pynot ile Aç** diyebilirsiniz.
3. Kalıcı varsayılan yapmak için dosyaya **Sağ Tık → Birlikte Aç → Başka bir uygulama seç → Pynot → "Her zaman"** seçeneğini işaretleyebilirsiniz.

> [!NOTE]
> Masaüstünden bir dosyayı açtığınızda Pynot onu otomatik olarak **Okuma (Derlenmiş)** modunda açar; böylece ham Markdown kodları yerine doğrudan şık belge görünümüyle karşılaşırsınız.

---

## 📊 Tablo ve Veri Görünümü Örneği

Markdown içindeki tablolar otomatik olarak modern tablo tasarımına dönüştürülür. Ayrıca `.csv` veya `.tsv` dosyaları açtığınızda **interaktif sıralama ve arama** tablosu devreye girer!

| Dosya Türü | Uzantılar | Derlenmiş Görünüm Özelliği | Kısayol / Mod |
| :--- | :--- | :--- | :---: |
| **Markdown** | `.md`, `.markdown`, `.mdx` | Tam GFM, Uyarı Kutuları, Görev Listesi, İçindekiler | `Ctrl+1 / 2 / 3` |
| **Tablo Verisi** | `.csv`, `.tsv` | Sütun Sıralama, Canlı Filtreleme, İstatistikler | Tablo / Kaynak |
| **JSON Verisi** | `.json`, `.jsonl` | Katlanabilir Ağaç Görünümü, Prettify / Doğrulama | Ağaç / Kod |
| **Kaynak Kod** | `.py`, `.js`, `.ts`, `.html`, `.css`, `.sql` | Satır Numaralı Kod Renklendirme & Kopyalama | Kod / Düzenle |
| **Sistem & Log** | `.log`, `.ini`, `.yaml`, `.xml`, `.txt` | Akıllı Seviye Renklendirme (`ERROR`, `WARN`, `INFO`) | Okuma / Düzenle |

---

## 💻 Kod Blokları ve Sözdizimi Renklendirme

Kod bloklarının sağ üst köşesindeki **Kopyala** butonu ile kodları tek tıkla panoya alabilirsiniz:

```python
# Pynot — Modern Dosya & Markdown Yöneticisi
from pathlib import Path

def not_ozeti(dosya_yolu: str) -> dict:
    path = Path(dosya_yolu)
    icerik = path.read_text(encoding="utf-8")
    kelime_sayisi = len(icerik.split())
    return {
        "dosya": path.name,
        "kelime": kelime_sayisi,
        "okuma_suresi_dk": max(1, round(kelime_sayisi / 200))
    }

print(not_ozeti("Hosgeldiniz.md"))
```

> [!IMPORTANT]
> **Sürükle & Bırak Desteği:** Masaüstünüzdeki herhangi bir dosyayı doğrudan Pynot penceresinin içine sürükleyip bırakarak yeni sekmede açabilirsiniz!

---

## ⌨️ Klavye Kısayolları

| Kısayol | İşlev |
| :--- | :--- |
| `Ctrl + 1` | **Okuma (Derlenmiş)** Moduna Geç |
| `Ctrl + 2` | **Bölünmüş Ekran (Canlı Önizleme)** Moduna Geç |
| `Ctrl + 3` | **Düzenleme (Kaynak)** Moduna Geç |
| `Ctrl + E` | Okuma ve Düzenleme Modu Arasında Hızlı Geçiş |
| `Ctrl + N` | Yeni Markdown Notu Oluştur |
| `Ctrl + O` | Bilgisayardan Dosya Aç |
| `Ctrl + S` | Dosyayı Kaydet (`Ctrl + Shift + S` Farklı Kaydet) |
| `Ctrl + F` | Belge İçinde Ara |
| `Ctrl + B` / `Ctrl + I` | **Kalın** / *İtalik* Metin (Düzenleme modunda) |
| `Ctrl + W` | Aktif Sekmeyi Kapat |
