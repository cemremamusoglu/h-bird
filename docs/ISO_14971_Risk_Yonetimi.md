# H-BIRD – ISO 14971 TIBBİ CİHAZ YAZILIMI RİSK YÖNETİM RAPORU

**Standart:** ISO 14971:2019 Tıbbi Cihazlar – Risk Yönetiminin Tıbbi Cihazlara Uygulanması  
**Proje:** H-bird Taşınabilir Sağlık Takip Sistemi & 3D Cihaz Simülatörü  
**Tarih:** 23 Ekim 2026 / Revizyon: 17 Kasım 2026  
**Yazarlar:** Fatih Bartın, Cemre Mamuşoğlu, Ayça Sude  
**Danışman:** Mehmet Demir  

---

## 1. Amaç ve Kapsam
Bu çalışma, H-bird taşınabilir sağlık takip sisteminin yazılım ve donanım etkileşim noktalarında ortaya çıkabilecek olası tehlikelerin sistematik olarak belirlenmesi, risk düzeylerinin değerlendirilmesi ve uygun risk kontrol (mitigasyon) önlemlerinin geliştirilmesi amacıyla hazırlanmıştır.

## 2. Risk Değerlendirme Metodolojisi
Risk Seviyesi Matrisi: **Risk = Şiddet (Severity) × Olasılık (Probability)**
- **Şiddet Kategorileri:** İhmal Edilebilir (1), Düşük (2), Orta (3), Yüksek (4), Kritik (5)
- **Olasılık Kategorileri:** Çok Düşük (1), Düşük (2), Orta (3), Yüksek (4), Sürekli (5)
- **Kabul Edilebilirlik:** Yeşil (Kabul Edilebilir), Sarı (ALARP - Makul Düzeyde Düşürülebilir), Kırmızı (Kabul Edilemez)

---

## 3. Tehlike Belirleme ve Risk Analiz Tablosu

| Risk ID | Tehlike (Hazard) | Olası Neden | Başlangıç Riski | Risk Azaltma Kontrolü (Mitigation) | Kalan Risk (Residual) | İlgili Standart Maddesi |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **RISK-01** | **Hatalı / Yanıltıcı Ölçüm Gösterimi** | Sensör temas yetersizliği, hasta hareketi veya algoritma sapması | **YÜKSEK (Kırmızı)** | Sinyal kalitesi indeksi (SQI) doğrulama, OLED ekranda "Ölçüm Tekrarı" uyarısı ve tıbbi teşhis olmadığını belirten açık feragatname. | **DÜŞÜK (Kabul Edilebilir)** | ISO 14971 Madde 4.4 & 5.1 |
| **RISK-02** | **Ölçümün Kaydedilememesi veya Kaybı** | Bluetooth BLE bağlantısının kesilmesi veya yerel ağ kesintisi | **ORTA (Sarı)** | Cihaz üzerinde yerel önbellek, web arayüzünde "Bağlantı Kesildi" göstergesi ve otomatik yeniden deneme protokolü. | **İHMAL EDİLEBİLİR** | IEC 62304 Madde 5.2.4 |
| **RISK-03** | **Yetkisiz Sağlık Verisi Erişimi** | Hasta rızası olmadan aile yakını veya üçüncü tarafların veriyi görmesi | **YÜKSEK (Kırmızı)** | Açık hasta rızasına dayalı RBAC (Rol Tabanlı Erişim Kontrolü), tek tuşla anında izin iptali ve KVKK uyumlu denetim günlüğü (Audit Trail). | **ÇOK DÜŞÜK** | ISO 27799 / KVKK Madde 12 |
| **RISK-04** | **Kritik Durum Bildiriminde Gecikme** | Sunucu arka plan kural motoru kuyruk tıkanması | **ORTA (Sarı)** | Senkron kural değerlendirmesi, sesli rehber ile anlık yerel uyarı ("Lütfen doktorunuza danışınız") ve görsel acil durum bannerı. | **DÜŞÜK** | IEC 62304 Madde 7.1 |
| **RISK-05** | **Yanlış Alarm Yorumu / Panik Oluşumu** | Kullanıcının geçici nabız yükselmesini acil durum sanması | **ORTA (Sarı)** | Doktor tanımlı eşiklerin klinik teşhis yerine bilgilendirme kuralı olduğunun açıkça yazılması ve sakinleştirici sesli rehber yönlendirmesi. | **DÜŞÜK** | ISO 14971 Ek D |

---

## 4. Simülasyon Kabulleri ve Sınırları
1. **Sensör Doğrulaması:** Bu prototipte fiziksel sensör verisi yerine fizyolojik sınırları modelleyen matematiksel bir sanal sensör motoru kullanılmıştır.
2. **Klinik Teşhis İddiası:** Sistem herhangi bir hastalık teşhisi veya ilaç dozaj kararı üretmez.
3. **Manuel Tansiyon Alanı:** H-bird Pocket doğrudan tansiyon ölçmez; arayüzdeki tansiyon alanı yalnızca harici tansiyon aleti verilerinin manuel işlenmesi içindir.
