<p align="center">
  <img src="assets/pynot.png" alt="Pynot Logo" width="128" height="128">
</p>

<h1 align="center">Pynot</h1>

<p align="center">
  <strong>Windows için modern, hızlı ve derlenmiş görünümlü Markdown, kod, tablo ve metin görüntüleyici / düzenleyici.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.10+">
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white" alt="Windows">
  <img src="https://img.shields.io/badge/UI-pywebview-00B4D8?style=flat-square" alt="pywebview">
  <img src="https://img.shields.io/badge/Lisans-MIT-22c55e?style=flat-square" alt="MIT Lisansı">
</p>

---

**Pynot**, masaüstünüzdeki `.md` (Markdown) başta olmak üzere `.csv`, `.json`, `.log` ve kaynak kod dosyalarını ham metin yığını yerine **modern ve okunabilir derlenmiş görünümde** açmanız, canlı önizleme ile düzenlemeniz ve Windows'a doğrudan entegre etmeniz için geliştirilmiş hafif bir masaüstü uygulamasıdır.

## ✨ Özellikler

- **Üç Görünüm Modu:** Tek tıkla veya klavye kısayollarıyla **Derlenmiş (Okuma)**, **Bölünmüş (Canlı Önizleme)** ve **Kaynak Kod (Düzenleyici)** modları arasında anında geçiş.
- **Zengin Markdown Desteği:** GitHub Flavored Markdown (GFM), uyarı kutuları (`NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`), tıklanabilir görev listeleri, otomatik içindekiler haritası (TOC) ve tek tıkla kopyalanabilir kod blokları.
- **Akıllı Dosya Türü Görünümleri:**
  - **`.csv` / `.tsv`:** Sütun sıralama, canlı arama ve filtreleme destekli interaktif tablo görünümü.
  - **`.json` / `.jsonl`:** Katlanabilir ağaç görünümü, biçimlendirme (*Prettify*) ve doğrulama.
  - **Kaynak Kod:** `highlight.js` tabanlı otomatik dil algılama ve satır numaralı sözdizimi renklendirme.
  - **`.log`:** `ERROR`, `WARN`, `INFO` seviyelerine göre akıllı renklendirme.
- **Panodan Yapıştır & Derle:** Panodaki ham Markdown veya metni tek tıkla (`Ctrl+V` / `Ctrl+Shift+V`) yeni sekmede derlenmiş belge olarak açın.
- **Çoklu Sekme & Sürükle-Bırak:** Dosyaları pencereye sürükleyip bırakarak yeni sekmelerde açın, sol paneldeki klasör gezgini ve son açılanlar listesiyle hızlıca gezinin.
- **Göz Yormayan Temalar:** **Yumuşak Grafit (Koyu)**, **Sıcak Kağıt (Açık)** ve **Sepya (Okuma Modu)** temaları + ayarlanabilir yazı boyutu ve satır kaydırma.
- **Dışa Aktarma:** Belgeleri tek dosya HTML olarak dışa aktarın veya PDF olarak yazdırın.
- **Yerleşik Windows Entegrasyonu:** Uygulama içinden tek tıkla tüm dosyalara **Sağ Tık → "Pynot ile Aç"** menüsü, `.md` dosya ilişkilendirmesi ve masaüstü kısayolu ekleyin veya kaldırın.

---

## 📂 Desteklenen Dosya Türleri

| Kategori | Uzantılar | Özellik |
| :--- | :--- | :--- |
| **Markdown** | `.md`, `.markdown`, `.mdx`, `.mdown`, `.mkd` | Tam GFM, görev kutuları, uyarı blokları, içindekiler |
| **Tablo Verisi** | `.csv`, `.tsv` | Sütun sıralama, canlı arama, tablo / kaynak geçişi |
| **JSON** | `.json`, `.geojson`, `.jsonl` | Katlanabilir ağaç görünümü ve biçimlendirme (Prettify) |
| **Kaynak Kod** | `.py`, `.js`, `.ts`, `.html`, `.css`, `.sql`, `.yaml`, `.xml`, `.sh`, `.ps1`, `.c`, `.cpp`, `.cs`, `.java`, `.go`, `.rs` | Otomatik dil algılama ve sözdizimi renklendirme |
| **Log & Metin** | `.log`, `.txt`, `.ini`, `.cfg`, `.conf`, `.env` | Akıllı log seviye vurgulama ve temiz okuma görünümü |

---

## 🚀 İndirme ve Kurulum

### Seçenek 1: Hazır Kurulumsuz Tek Dosya (`Pynot.exe`) — Önerilen
Python kurmanıza gerek yoktur.

1. [**Releases**](https://github.com/GunduzTolga/Pynot/releases/latest) sayfasından **`Pynot.exe`** dosyasını indirin ve çalıştırın.
2. İlk açılışta **Pynot Kurulum Sihirbazı** otomatik olarak açılır. Tek tıkla şunları seçip kurabilirsiniz:
   - **Kalıcı Kurulum (`%LOCALAPPDATA%\Pynot`)** — İndirilen dosyayı silseniz bile Pynot çalışmaya devam eder.
   - **Sağ Tık "Pynot ile Aç" & `.md` Dosya İlişkilendirmesi**
   - **Masaüstü ve Başlat Menüsü Kısayolları**
   - **Tercih Edilen Tema** (Koyu / Açık / Sepya)

---

### Seçenek 2: Kaynak Koddan Çalıştırma (Geliştiriciler İçin)

**Gereksinimler:** Windows 10 / 11 (WebView2) ve Python 3.10+

1. Depoyu klonlayın:
   ```bash
   git clone https://github.com/GunduzTolga/Pynot.git
   cd Pynot
   ```

2. Bağımlılıkları yükleyin:
   ```bash
   pip install -r requirements.txt
   ```

3. Uygulamayı başlatın:
   ```bash
   python main.py
   ```
   > **İpucu:** Konsol penceresi olmadan başlatmak için `Pynot_Baslat.bat` dosyasına çift tıklayabilirsiniz.

### Tek Dosya `.exe` Derleme
Kendi `Pynot.exe` dosyanızı derlemek için:
```bash
pip install pyinstaller
python build_exe.py
```
Çıktı `dist/Pynot.exe` konumunda oluşturulur.

---

## 🪟 Windows Entegrasyonu

Uygulama içindeki **Ayarlar** penceresinden (veya **Araçlar → Windows "Birlikte Aç" & Sağ Tık Ayarları** menüsünden) yönetici izni gerekmeden (`HKEY_CURRENT_USER` altında) şunları etkinleştirebilirsiniz:

- Herhangi bir dosyada **Sağ Tık → "Pynot ile Aç"**
- `.md` ve desteklenen metin/kod dosyaları için **"Birlikte Aç"** kaydı
- Masaüstüne tek tıkla **Pynot kısayolu** oluşturma

İsterseniz komut satırından da doğrudan etkinleştirebilirsiniz:
```bash
python windows_integration.py
```

---

## ⌨️ Klavye Kısayolları

| Kısayol | İşlev |
| :--- | :--- |
| `Ctrl + 1` | Derlenmiş Görünüm (Okuma) |
| `Ctrl + 2` | Bölünmüş Ekran (Canlı Önizleme) |
| `Ctrl + 3` | Kaynak Kod Düzenleyici |
| `Ctrl + E` | Okuma / Düzenleme hızlı geçiş |
| `Ctrl + N` | Yeni not oluştur |
| `Ctrl + O` | Dosya aç |
| `Ctrl + S` / `Ctrl + Shift + S` | Kaydet / Farklı kaydet |
| `Ctrl + V` / `Ctrl + Shift + V` | Panodan yapıştır ve derle / yeni sekmede aç |
| `Ctrl + F` | Belge içinde bul |
| `Ctrl + B` / `Ctrl + I` | Kalın / İtalik biçimlendirme |
| `Ctrl + +` / `Ctrl + -` | Yazı boyutunu büyüt / küçült |
| `Ctrl + P` | Yazdır / PDF olarak kaydet |
| `Ctrl + W` | Aktif sekmeyi kapat |

---

## 📁 Proje Yapısı

```text
Pynot/
├── assets/                     # Uygulama logosu (.png, .ico) ve örnek görseller
├── docs/                       # Hoş geldiniz notu ve Markdown kullanım rehberi
├── examples/                   # Örnek CSV ve JSON test dosyaları
├── ui/                         # Arayüz (HTML, CSS, JS ve çevrimdışı vendor kütüphaneleri)
│   └── vendor/                 # marked.js ve highlight.js (tamamen çevrimdışı çalışır)
├── main.py                     # Ana uygulama ve pywebview Python API katmanı
├── windows_integration.py      # Windows kayıt defteri, sağ tık menüsü ve kısayol modülü
├── Pynot_Baslat.bat            # Windows konsolsuz başlatıcı
├── requirements.txt            # Python bağımlılıkları
├── LICENSE                     # MIT Lisansı
└── README.md
```

> Uygulama ayarları ve son açılan dosyalar yerel `data/config.json` dosyasında tutulur ve `.gitignore` ile hariç bırakılmıştır.

---

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.
