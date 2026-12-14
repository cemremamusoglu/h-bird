# H-BIRD – YAZILIM GEREKSİNİMLERİ ŞARTNAMESİ (SRS)
**Standart Uyumu:** IEC 62304 Tıbbi Cihaz Yazılımı Yaşam Döngüsü (Sınıf B Kapsamı)  
**Proje Adı:** H-bird Taşınabilir Sağlık Takip Sistemi & 3D Cihaz Simülatörü  
**Tarih:** 23 Ekim 2026 / Güncelleme: 17 Kasım 2026  
**Ekip:** Fatih Bartın (2300009373), Cemre Mamuşoğlu (2300006955), Ayça Sude (2300006501)  
**Danışman:** Mehmet Demir  

---

> **ÖNEMLİ BİLGİLENDİRME & FERAGATNAME:**  
> Bu belge ve yazılım prototipi bir üniversite mühendislik dersi kapsamında eğitim ve araştırma amaçlı hazırlanmıştır. Sistem klinik olarak doğrulanmamış olup tıbbi teşhis veya tedavi kararı veremez.

---

## 1. Giriş ve Amaç
H-bird projesinin temel amacı; evde yaşayan yaşlıların ve düzenli ölçüm yapması gereken hastaların vital bulgularını (nabız, tahmini SpO₂ ve vücut yüzey sıcaklığı) zahmetsizce kaydetmesini, geçmiş değişimleri incelemesini ve açık rızaları doğrultusunda hekim ve yakınlarıyla paylaşabilmesini sağlamaktır.

## 2. Kullanıcı Grupları ve İhtiyaç Analizi
1. **Evde Yaşayan Yaşlılar ve Yakınları (Birincil Hedef):** Tek tuşla kolay ölçüm, otomatik bulut/sunucu senkronizasyonu, yetkilendirilmiş yakın takibi.
2. **Düzenli Takip Gereken Hastalar (Birincil Hedef):** Ölçüm geçmişi dökümü, periyodik hatırlatıcılar, doktorla paylaşım.
3. **Dijital Araçları Kullanmakta Zorlanan Bireyler:** Web Speech API ile Türkçe sesli rehberlik, yüksek kontrast modu, büyük simgeler ve butonlar.
4. **Hekim ve Sağlık Profesyonelleri:** Yetkili hasta listesi, vital eğilim grafikleri, kişiselleştirilebilir takip kuralları (kural motoru).

---

## 3. Fonksiyonel Gereksinimler

| Gereksinim ID | Başlık | Tanım | Kabul Kriteri | IEC 62304 Sınıfı |
| :--- | :--- | :--- | :--- | :--- |
| **REQ-SYS-01** | Cihaz Üzerinden Ölçüm Tetikleme | Kullanıcı H-bird Pocket fiziksel butonuna bastığında optik ve termal ölçüm döngüsü başlatılmalıdır. | 3D cihazda butona basıldığında %0-100 ilerleme ve OLED animasyonu başlar. | Class B |
| **REQ-SYS-02** | Vital Veri Kaydı ve Zaman Damgası | Nabız (BPM), tahmini SpO₂ (%) ve yüzey sıcaklığı (°C) zaman damgası ve kaynak türü ile kalıcı olarak SQLite veri tabanına kaydedilmelidir. | Her ölçüm sunucuya POST edilir, HTTP 201 ve JSON döner. | Class B |
| **REQ-SYS-03** | Çoklu Zaman Dilimli Ölçüm Geçmişi | Ölçüm geçmişi; tablo, gün, hafta ve ay bazlı etkileşimli grafiklerle sunulmalıdır. | Filtreleme butonlarına tıklandığında grafik verileri anında güncellenir. | Class A |
| **REQ-SYS-04** | Erişilebilir Sesli Rehberlik | Web Speech API kullanılarak Türkçe ses sentezi ile kullanıcının ölçüm durumu seslendirilmeli; görsel alternatif metin sunulmalıdır. | "Ölçüm başlatıldı", "Ölçüm tamamlandı" gibi ifadeler hoparlörden duyulur. | Class A |
| **REQ-SYS-05** | Manuel Tansiyon Girişi | Tansiyon verisi, H-bird Pocket tarafından doğrudan ölçülmediği açıkça belirtilerek manuel giriş alanı olarak sunulmalıdır. | Manuel tansiyon modalında tıbbi mimari uyarısı açıkça gösterilir. | Class A |

---

## 4. Güvenlik ve Güvenilirlik Gereksinimleri

| Gereksinim ID | Başlık | Tanım | Kabul Kriteri |
| :--- | :--- | :--- | :--- |
| **REQ-SEC-01** | Açık Rızaya Dayalı Rol Erişimi | Hasta; doktor ve aile üyelerine ayrı ayrı veri görüntüleme izni verebilmeli veya bu izni anında iptal edebilmelidir. | İzin iptal edildiğinde hekim/aile sorguları anında HTTP 403 ile engellenir. |
| **REQ-SEC-02** | Denetim Günlüğü (Audit Trail) | Tüm izin değişimleri, ölçüm kayıtları ve veri görüntüleme eylemleri denetim günlüğünde (audit_logs) kayıt altına alınmalıdır. | Veri tabanında eylem, zaman damgası ve IP adresi saklanır. |
| **REQ-SAF-01** | Hekim Kural Motoru ve Alarmlar | Hekim tarafından belirlenen sınır değerler aşıldığında sistem ilgili kişilere (hasta, hekim, aile) bildirim üretmelidir. | Eşik dışı değer ölçüldüğünde bildirim listesinde alarm kaydı oluşur. |
| **REQ-SAF-02** | Hata ve Kopma Toleransı | Cihaz parmak teması kesildiğinde veya kablosuz haberleşme koptuğunda güvenli hata durumuna geçmeli, hatalı veri üretmemelidir. | OLED ekranda "PARMAK BULUNAMADI" uyarısı belirir, DB'ye hatalı veri yazılmaz. |
