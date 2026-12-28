# Yol haritası: Pynot

Hedef: Windows için Markdown, CSV, JSON, log ve kaynak kod dosyalarını derlenmiş görünümde açan ve düzenleyen, tek dosya `Pynot.exe` olarak dağıtılan hafif masaüstü uygulaması.
Durum: bitti

## Şu an
v1.0.0 yayımlandı (2026-11-26, GitHub Releases'te `Pynot.exe`, 17,9 MB); depoda tek commit var ve `main` ile aynı (2026-11-27). Açık PR ve issue yok. Depoda test klasörü yok, otomatik test ya da CI kaydı bulunmuyor; `Pynot.exe`'nin Windows'ta denendiği depoda kayıtlı değil. Yayın notu SmartScreen uyarısı çıkabileceğini söylüyor (exe imzasız görünüyor). Kayıtlı açık iş yok; sıradaki iş belirlenmedi.

## Nerede ne var
- `main.py`: uygulama girişi ve pywebview Python API katmanı (691 satır).
- `windows_integration.py`: kayıt defteri (HKCU, yönetici izni gerekmez), sağ tık "Pynot ile Aç", `.md` ilişkilendirmesi, kısayol.
- `ui/`: arayüz (`index.html`, `app.js`, `styles.css`); `ui/vendor/` içinde `marked.min.js` ve `highlight.min.js`, tam çevrimdışı çalışır.
- `assets/`: logo ve ikon. `docs/`: karşılama notu ve Markdown rehberi (exe'ye gömülür). `examples/`: örnek CSV ve JSON.
- Çalıştırma: `pip install -r requirements.txt` (pywebview>=6.0.0, Pillow>=10.0.0), sonra `python main.py` (Windows 10/11, WebView2, Python 3.10+). Konsolsuz: `Pynot_Baslat.bat`.
- Derleme: `pip install pyinstaller`, sonra `python build_exe.py`; çıktı `dist/Pynot.exe` (PyInstaller `--onefile --noconsole`).
- Test: yok. Yayın: GitHub Releases'e `Pynot.exe` yüklenir (v1.0.0 böyle yayımlandı).
- Ayrıntılı eski notlar: `README.md` (özellikler, kısayol tablosu, desteklenen dosya türleri).

## 1. İlk sürüm (v1.0.0)
- [x] Üç görünüm modu: derlenmiş, bölünmüş canlı önizleme, kaynak (2026-11-26)
- [x] GFM, uyarı kutuları, görev listeleri, içindekiler, kopyalanabilir kod blokları (2026-11-26)
- [x] CSV/TSV tablo görünümü, JSON ağaç görünümü, kod renklendirme, log seviye renkleri (2026-11-26)
- [x] Sekmeler, sürükle-bırak, klasör gezgini, son açılanlar, üç tema (2026-11-26)
- [x] HTML dışa aktarma ve PDF yazdırma (2026-11-26)
- [x] Windows entegrasyonu ve ilk açılışta kurulum sihirbazı (`%LOCALAPPDATA%\Pynot`) (2026-11-26)

## Sürümler
- 1.0.0 (2026-11-26): ilk sürüm; `Pynot.exe` tek dosya, Python gerekmez. GitHub Releases, Latest

## Kararlar
- Arayüz pywebview + yerel HTML/JS; vendor kütüphaneler depoda, çevrimdışı çalışır · `README.md` · 2026-11-27
- Windows entegrasyonu HKCU altında, yönetici izni istemez · `README.md` · 2026-11-27
- Ayarlar ve son açılanlar yerel `data/config.json`'da, `.gitignore` ile dışarıda · `README.md` · 2026-11-27
- Lisans MIT (`LICENSE`) · 2026-11-27
