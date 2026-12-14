# H-bird – 3. İlerleme Raporu
## 3D Cihaz Simülatörü ve Sensör Motoru Tamamlama

**Proje Adı:** H-bird – Taşınabilir Sağlık Takip Sistemi  
**Rapor Tarihi:** 8 Kasım 2026  
**Rapor No:** 3 / 4  
**Hazırlayanlar:** Fatih Bartın (2300009373), Cemre Mamuşoğlu (2300006955), Ayça Sude Ekmekçi (2300006501)  
**Danışman:** Mehmet Demir  
**Kurum:** Bilgisayar Mühendisliği Bölümü, Mühendislik Fakültesi  

---

## 1. Yönetici Özeti

Bu dönemde H-bird projesinin en kritik teknik bileşeni olan **H-bird Pocket 3D interaktif cihaz simülatörü** tamamlanmıştır. Three.js ve React Three Fiber kullanılarak geliştirilen model, 1. İlerleme Raporu'nun 3. sayfasındaki tasarım konseptine birebir sadık kalınarak modellenmiştir. Cihaz; 360° döndürme, mandal klipsi açma/kapama, sanal parmak yerleştirme, fiziksel buton etkileşimi ve çift renkli OLED ekran simülasyonu özelliklerini tam işlevsel olarak desteklemektedir.

Aynı dönemde **sanal sensör motoru** (sensorEngine.js) geliştirilmiş ve cihaz ile web panosu arasındaki **gerçek zamanlı veri senkronizasyonu** tamamlanmıştır.

---

## 2. H-bird Pocket 3D Cihaz Modeli

### 2.1 Fiziksel Tasarım Uyumu

Modelleme, 1. İlerleme Raporu'nun 3. sayfasındaki parmak tipi nabız oksimetresini (pulse oximeter) referans alarak yapılmıştır. Uygulanan geometrik bileşenler:

| Bileşen | Malzeme | Renk / Özellik |
|---|---|---|
| Üst Kapak (Klips) | `MeshPhysicalMaterial` | Beyaz, clearcoat kaplama |
| Alt Gövde | `MeshStandardMaterial` | Medikal açık mavi (#38bdf8) |
| Silikon Parmak Yuvası | `MeshStandardMaterial` | Siyah, yüksek pürüzlülük |
| Optik Sensör Penceresi | `MeshStandardMaterial` | Parlak siyah/metal |
| LED Yayıcı | `MeshStandardMaterial` | Kırmızı, ölçüm sırasında parlama |
| Mavi Fiziksel Buton | `MeshStandardMaterial` | Medikal mavi, basılınca koyulaşır |
| Arka Pivot Pimi | `MeshStandardMaterial` | Metalik gümüş |
| Torsion Yayı | `MeshStandardMaterial` | Metalik çelik |

Tüm geometriler `RoundedBox` ve `CapsuleGeometry` kullanılarak dikdörtgen köşelerden kaçınılmıştır.

### 2.2 Mekanik Etkileşimler

**Mandal Klipsi Açma/Kapama**
- Üst kapak arka pivot noktası etrafında 18° döner.
- `useFrame` kancasındaki `MathUtils.damp()` fonksiyonu ile yumuşak geçiş animasyonu sağlanır.
- Gerçek oximeter cihazlarındaki yay mekanizması taklit edilmektedir.

**Sanal Parmak Animasyonu**
- Anatomik kapsül ve küre geometrilerinden oluşan 3B parmak modeli.
- Cihaza yerleştirme sırasında Z ekseninde `damp()` ile kayma animasyonu.
- Tırnak plakası ayrı geometri ve malzeme ile temsil edilmektedir.
- Ölçüm sırasında parmak ucuna kırmızı nokta ışık (PointLight) eklenerek optik sensör ışıması simüle edilmektedir.

**Fiziksel Buton Etkileşimi**
- 3B model üzerinde tıklanabilir bölge tanımlanmıştır (`onClick` / `onPointerOver`).
- Basılınca Y ekseninde 0.07 birim çökme animasyonu oynatılır.
- Fare imleci üzerine gelince sistem imleci işaretçiye dönüşür.
- Tıklama hem cihaz butonunu hem de kontrol panelindeki başlatma butonunu tetikler.

**Kamera Önayarları (OrbitControls)**

| Önayar | Kullanım Amacı |
|---|---|
| İzometrik | Genel tanıtım görünümü |
| Ön Bakış | Parmak girişi ve OLED ekran incelemesi |
| Yan Profil | Yay mekanizması ve menteşe incelemesi |
| Üst Ekran | OLED ekranın tam görünümü |

### 2.3 OLED Ekran Simülasyonu

Drei kütüphanesinin `Html` bileşeni kullanılarak HTML içeriği 3B uzayda cihaz yüzeyine oturtulmuştur. Ekranın kamera açısı değiştikçe koordinat hizalaması korunmaktadır.

**Ölçüm Sırasında Göstergeler:**
- Atan kalp ikonu (CSS animasyonu, 0.8s döngü)
- %0–100 ilerleme çubuğu (renk geçişli, gölgeli)
- Gerçek zamanlı PPG nabız dalgası (Canvas 2D API)
- "Parmağınızı sabit tutun" alt yazısı

**Sonuç Görünümü:**
- Nabız değeri (büyük monospace font, beyaz)
- SpO₂ değeri
- PPG dalgası (akan, gölgeli medikal siyan renk)
- Yüzey sıcaklığı ve mod etiketi (Normal/Dikkat/Kritik)

**Hata Durumları:**
- Sensör Hatası: Kırmızı gürültülü yatay çizgi + "PARMAK TEMASI YOK"
- Kopma: Düz gri çizgi + "BAĞLANTI KESİLDİ"

---

## 3. Sanal Sensör Motoru

### 3.1 Fotopletismogram (PPG) Dalga Modeli

```
Faz 0.00–0.25 : Anacrotic limb (hızlı sistolik yükseliş)
Faz 0.25–0.40 : Sistolik azalış ve dikrotik çentik girişi
Faz 0.40–0.55 : Dikrotik dalga (diyastolik yansıma)
Faz 0.55–1.00 : Diyastolik düşüş (üstel azalma)
```

Dalga formu Canvas 2D API üzerinde gerçek zamanlı olarak çizilmekte ve nabız hızına (BPM) göre ölçeklenmektedir.

### 3.2 Simülasyon Senaryoları

| Senaryo | Nabız | SpO₂ | Sıcaklık | Kullanım |
|---|---|---|---|---|
| **Normal** | 72 BPM | %98.0 | 36.4°C | Rutin ölçüm |
| **Dikkat** | 104 BPM | %94.0 | 37.9°C | Hekim kural tetikleme |
| **Kritik** | 138 BPM | %89.0 | 39.1°C | Acil alarm senaryosu |
| **Sensör Hatası** | — | — | — | Parmak temas kaybı |
| **Kopma** | — | — | — | Kablosuz bağlantı kesintisi |

Tüm senaryolar hem **deterministik** (sunumlar için sabit, tekrarlanabilir) hem de **rastgele** (fizyolojik dalgalanma simülasyonu) modda çalışabilmektedir.

### 3.3 Cihazdan Web'e Veri Senkronizasyonu

Ölçüm döngüsü sekiz adımda tamamlanmaktadır:

1. Kullanıcı 3B cihazdaki mavi butona basar.
2. 3.8 saniyelik ölçüm döngüsü başlar; OLED ekranda ilerleme animasyonu oynatılır.
3. Sensör motoru seçili senaryoya göre vital değerler üretir.
4. `POST /api/measurements` isteği ile SQLite veri tabanına yazılır.
5. Hekim kural motoru (`ruleEngine.js`) yeni veriyi senkron olarak değerlendirir.
6. Eşik ihlali varsa hasta, hekim ve aile yakınına bildirim oluşturulur.
7. Pano vital kartları ve zaman serisi grafiği güncellenir.
8. Web Speech API ile Türkçe sesli sonuç bildirimi oynatılır.

---

## 4. 15 Adımlı Eğitmen Demo Turu

Rapor değerlendirme sunumları için özel bir rehberli tur modu geliştirilmiştir. Sol menünün altındaki **"Eğitmen Demo Turu"** kutucuğundan başlatılan ve 15 adımı kapsayan bu rehber:

- Sayfa yönlendirmelerini otomatik gerçekleştirir.
- İlgili kamera önayarlarını, mandal açma ve parmak yerleştirme eylemlerini tetikler.
- Dikkat senaryosunu başlatır, hekim rolüne geçiş yapar ve izin iptali sürecini gösterir.

**Sıfırla Butonu:** Sunum sonrasında tüm veri tabanı ve demo durumu tek tıkla ilk temiz haline getirilmektedir.

---

## 5. Doğrulama Testleri

| Test Kodu | Test Başlığı | Sonuç |
|---|---|---|
| TC-01 | 3D Buton Basımı ile Ölçüm Tetikleme | BAŞARILI |
| TC-04 | Kritik Eşik Değer Alarmı | BAŞARILI |
| — | Mandal klipsi animasyonu | BAŞARILI |
| — | Parmak yerleştirme ve geri çekme | BAŞARILI |
| — | OLED PPG dalga gerçek zamanlı render | BAŞARILI |
| — | OrbitControls kamera önayarları | BAŞARILI |

---

## 6. Bilinen Sınırlamalar

- **3B Model Karmaşıklığı:** Mevcut geometri Three.js primitifleriyle oluşturulmuştur; Blender ile hazırlanmış bir GLB dosyası görsel kaliteyi artırabilir.
- **PPG Modeli:** Kullanılan dalga formu fizyolojik gözlem temeline dayanmaktadır; klinik olarak doğrulanmış bir matematiksel model değildir.
- **Mobil Destek:** 3B Canvas; masaüstü ve tablet tarayıcılarda optimize edilmiştir, mobil cihazlarda performans sınırlı olabilir.

---

## 7. Sonraki Dönem Hedefleri

4. ve final döneminde sistem bütünlük testleri, IEC 62304 / ISO 14971 dokümantasyonunun tamamlanması ve ürün kalitesine uygun son iyileştirmeler gerçekleştirilecektir.
