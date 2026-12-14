# H-BIRD – IEC 62304 MİMARİ VE DOĞRULAMA PLANI

**Standart:** IEC 62304:2006+AMD1:2015 Tıbbi Cihaz Yazılımı – Yazılım Yaşam Döngüsü Süreçleri  
**Yazılım Güvenlik Sınıfı:** Sınıf B (Ölümcül olmayan ancak yaralanma riski minimize edilmesi gereken yazılım)  
**Proje:** H-bird Taşınabilir Sağlık Takip Sistemi  

---

## 1. Yazılım Mimarisi ve Bileşenleri

### Katman 1: H-bird Pocket 3D Simülatör (İstemci Donanım Katmanı)
- **Three.js & React Three Fiber:** 360 derece dönebilen ve mandal/parmak animasyonu barındıran parametrik oximeter geometrisi.
- **Drei HTML Projection:** Cihaz yüzeyine oturtulmuş, koordinat ve açı değişimlerine tam duyarlı çift renkli OLED simülasyonu.
- **Sanal Sensör ve PPG Motoru:** Fotopletismogram (PPG) dikrotik çentik dalga formu ve fizyolojik vital simülasyonu.

### Katman 2: Backend & Kural Motoru (Sunucu Katmanı)
- **Express.js & SQLite (node:sqlite):** Kalıcı veri depolama, ACID uyumluluğu ve sıfır harici C derleyici bağımlılığı.
- **Kural Motoru (Rule Engine):** Hekim eşik kurallarını (Min/Max BPM, SpO2, Temp) senkron olarak denetleyen ve çok kanallı bildirim üreten servis.
- **Erişim ve Yetki Servisi:** Hasta açık rızasına dayalı RBAC mekanizması.

### Katman 3: Web Dashboard (Kullanıcı Katmanı)
- **Hasta Paneli:** 4 temel vital kartı, geçmiş trend grafiği, sesli rehber ve paylaşım durumu.
- **Hekim Paneli:** Trend analitiği ve eşik kuralı tanımlama.
- **Aile Paneli:** Sadeleştirilmiş genel durum kartları ve tek tıkla arama.

---

## 2. Gereksinim İzlenebilirlik Matrisi (RTM)

| Gereksinim Kodu | SRS Başlığı | Doğrulama Testi | Test Kapsamı | Sonuç |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-SYS-01** | Cihaz Üzerinden Ölçüm Başlatma | **TC-01** | 3D model üzerindeki butona basılarak döngünün tetiklenmesi | **BAŞARILI (PASSED)** |
| **REQ-SYS-02** | Vital Veri Kaydı ve Senkronizasyon | **TC-02** | Ölçüm bitiminde verinin SQLite'a yazılıp dashboard'a yansıması | **BAŞARILI (PASSED)** |
| **REQ-SEC-01** | İzin İptal ve Erişim Güvenliği | **TC-03** | Hastanın doktor iznini kapattığında doktor sorgusunun engellenmesi | **BAŞARILI (PASSED)** |
| **REQ-SAF-01** | Kritik Eşik Değer Alarmı | **TC-04** | Kritik modda ölçüm yapıldığında hekim kuralının alarm üretmesi | **BAŞARILI (PASSED)** |
| **REQ-SYS-04** | Türkçe Sesli Rehberlik | **TC-05** | Web Speech API ile sesli durum cümlelerinin oynatılması | **BAŞARILI (PASSED)** |

---

## 3. Doğrulama ve Test Sonuçları (V&V Raporu)
Tüm temel fonksiyonel, güvenlik ve erişilebilirlik gereksinimleri yerel test ortamında başarıyla doğrulanmıştır.
Sistem, üniversite proje teslimi ve eğitmen canlı sunumu için 15 adımlı interaktif rehber moduyla eksiksiz hazır durumdadır.
