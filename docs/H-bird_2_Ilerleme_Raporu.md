# H-bird – 2. İlerleme Raporu
## Web Arayüzü Tamamlama ve Backend Entegrasyonu

**Proje Adı:** H-bird – Taşınabilir Sağlık Takip Sistemi  
**Rapor Tarihi:** 25 Ekim 2026  
**Rapor No:** 2 / 4  
**Hazırlayanlar:** Fatih Bartın (2300009373), Cemre Mamuşoğlu (2300006955), Ayça Sude Ekmekçi (2300006501)  
**Danışman:** Mehmet Demir  
**Kurum:** Bilgisayar Mühendisliği Bölümü, Mühendislik Fakültesi  

---

## 1. Yönetici Özeti

Bu raporlama döneminde H-bird projesinin **web platformu (frontend)** ile **REST API ve SQLite tabanlı backend** katmanları tamamlanmış ve entegrasyon testleri başarıyla geçilmiştir. 1. İlerleme Raporu'nda öngörülen web panosu tasarımı hayata geçirilmiş; hasta, hekim ve aile yakını rollerine özgü ekranlar, açık rızaya dayalı erişim kontrolü mekanizması ve Türkçe sesli rehberlik sistemi üretime hazır hale getirilmiştir.

---

## 2. Tamamlanan İş Paketleri

### 2.1 Web Panosu (React + Vite)

**Genel Bakış Ekranı** — 1. rapordaki konsept görseli (Sayfa 3) birebir yansıtılarak dört temel vital kart düzeni oluşturulmuştur:

| Kart | Gösterge | Değer Aralığı | Kaynak |
|---|---|---|---|
| Nabız | BPM | 55–100 normal | H-bird Pocket sensörü |
| Kandaki Oksijen | SpO₂ % | ≥ %95 normal | H-bird Pocket PPG |
| Yüzey Sıcaklığı | °C | 36.0–37.2 | H-bird Pocket NTC |
| Tansiyon | mmHg | Manuel giriş | Harici alet – kullanıcı girişi |

> **Önemli:** Tansiyon verisi H-bird Pocket tarafından ölçülmemektedir. Bu alan, harici koldan ölçüm aleti sonuçlarının sisteme işlenmesi için opsiyonel bir **manuel giriş** alanı olarak tasarlanmış olup arayüzde açıkça belirtilmektedir.

**Ölçüm Geçmişi** — Gün, Hafta ve Ay filtreli zaman serisi grafiği (Recharts), tablo görünümü ve CSV indirme desteği eklenmiştir.

**Sesli Rehber (Web Speech API)** — `tr-TR` dil ayarı ile Türkçe ses sentezi başarıyla entegre edilmiştir. Desteklenen senaryolar:
- *"H-bird cihazına hoş geldiniz."*
- *"Ölçümü başlatmak için düğmeye basınız."*
- *"Ölçüm başlatıldı. Lütfen parmağınızı sabit tutunuz."*
- *"Ölçüm tamamlandı. Nabız 72 atım, oksijen yüzde 98, sıcaklık 36,4 derece."*
- *"Cihaz bağlantısı kesildi."*
- *"Kritik uyarı! Lütfen doktorunuza danışınız."*

### 2.2 Backend API (Node.js + Express + SQLite)

Node.js 24'ün yerleşik `node:sqlite` modülü kullanılarak harici C derleyici bağımlılığı tamamen ortadan kaldırılmıştır. Oluşturulan REST API uç noktaları:

| Uç Nokta | Yöntem | Açıklama |
|---|---|---|
| `/api/auth/users` | GET | Demo kullanıcı listesi |
| `/api/measurements` | GET / POST | Ölçüm sorgulama ve kayıt |
| `/api/measurements/latest` | GET | Son ölçüm (pano kartları) |
| `/api/device/status` | GET / POST | Cihaz durumu ve senkronizasyon |
| `/api/permissions/toggle` | POST | İzin açma/kapatma |
| `/api/rules` | GET / POST / PUT / DELETE | Hekim kural motoru |
| `/api/notifications` | GET | Kullanıcı bildirim listesi |
| `/api/reminders` | GET / POST / PUT | Ölçüm hatırlatıcıları |
| `/api/demo/reset` | POST | Demo sıfırlama |
| `/api/docs/*` | GET | SRS, RTM, ISO 14971 risk matrisi |

### 2.3 SQLite Veri Tabanı Şeması

Toplam 13 tablo oluşturulmuş ve 1. dönem demo verileri ile tohumlanmıştır:

```
users, patients, devices, device_sessions, measurements,
access_permissions, monitoring_rules, notifications,
reminders, audit_logs, requirements, test_cases, sqlite_sequence
```

### 2.4 Rol Tabanlı Erişim Kontrolü (RBAC)

**Hasta → Hekim / Aile** izin mekanizması `access_permissions` tablosu üzerinden yönetilmektedir. İzin iptal edildiği anda ilgili rol sorguları HTTP 403 döndürerek verileri gizlemektedir. Tüm işlemler `audit_logs` tablosunda zaman damgası ve IP adresiyle kaydedilmektedir.

### 2.5 Erişilebilirlik Özellikleri

- **Yüksek Kontrast Modu:** WCAG AAA uyumlu sarı-siyah renk şeması.
- **Büyük Yazı Boyutu:** Tüm metinleri %115 büyüten CSS sınıfı.
- **Klavye Navigasyonu:** Tüm buton ve form elemanları `aria-label` ile işaretlenmiştir.
- **Görsel Metin Alternatifi:** Web Speech API kullanılamadığında sesli mesajlar ekranda görüntülenmektedir.

---

## 3. Hekim İzleme Paneli

Hekim rolüne özel ayrı bir görünüm tasarlanmıştır. Bu panel aracılığıyla:

- Yetkili hastaların vital eğilim grafikleri incelenebilir.
- Nabız, SpO₂ ve sıcaklık için minimum/maksimum eşik kuralları tanımlanabilir.
- Kural motoru ölçüm anında çalıştırılarak eşik ihlali halinde hasta, hekim ve aile yakınına eş zamanlı bildirim üretilir.

> **Klinik Uyarı:** Hekim tarafından tanımlanan eşik kuralları eğitim ve prototip amaçlı bir kural motoru çıktısıdır. Sistem klinik teşhis koymaz; ölçüm değerlerini doktor gözetimini kolaylaştırmak amacıyla izler.

---

## 4. Aile Paneli

Aile yakını rolüne özel sadeleştirilmiş bir görünüm oluşturulmuştur:

- Yakının son vital durumu (stabil/dikkat) renkli banner ile özetlenir.
- Nabız, oksijen ve sıcaklık kartları normal aralık bilgisiyle birlikte sunulur.
- Tek tıkla acil arama bağlantısı yerleştirilmiştir.
- Hasta izin kapatıldığında panel derhal kilitlenir.

---

## 5. Doğrulama Testleri

| Test Kodu | Gereksinim | Sonuç |
|---|---|---|
| TC-02 | Veri Tabanı Senkronizasyonu | BAŞARILI |
| TC-03 | Hasta İzin İptal Güvenliği | BAŞARILI |
| TC-05 | Türkçe Sesli Yönlendirme | BAŞARILI |

---

## 6. Bilinen Sınırlamalar ve Riskler

- **Kimlik Doğrulama:** Mevcut demo sürümünde şifreli JWT oturumu yerine basit kullanıcı adı tabanlı geçiş kullanılmaktadır. Ürün sürümünde güçlendirilmesi planlanmaktadır.
- **Veri Senkronizasyonu:** Gerçek zamanlı güncelleme için WebSocket yerine istek üzerine GET modeli uygulanmaktadır.
- **Tansiyon Ölçümü:** H-bird Pocket cihazı tansiyon ölçmemektedir; bu alan yalnızca harici alet verilerinin işlenmesi için manuel girişe açıktır.

---

## 7. Sonraki Dönem Hedefleri

Bir sonraki raporlama döneminde (3. İlerleme Raporu) **H-bird Pocket 3D interaktif cihaz simülatörü** tamamlanacak ve web panosuyla gerçek zamanlı veri akışı kurulacaktır.
