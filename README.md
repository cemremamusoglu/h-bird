# H-bird – Taşınabilir Sağlık Takip Sistemi & 3D İnteraktif Cihaz Simülatörü

> **Güvenlik sınırı:** Bu uygulama yalnızca yerel demo içindir. Demo hesapları ortak, bilinen şifre kullanır. Yeni veri tabanı şifreli olsa da geçiş sırasında eski şifresiz dosya korunur. Gerçek hasta verisi kullanmayın ve uygulamayı internete veya yerel ağa açmayın. Ayrıntılar için `SECURITY.md` dosyasına bakın.

![H-bird Logo](frontend/src/assets/logo.svg)

**H-bird (Portable Health Monitoring System)**; evde yaşayan yaşlıların ve düzenli sağlık takibi gereken bireylerin vital bulgularını (Nabız, tahmini $\text{SpO}_2$ ve yüzey sıcaklığı) kolayca kaydetmesini, geçmiş değişimleri incelemesini ve açık rızaları doğrultusunda aile yakınları ve hekimleriyle güvenle paylaşabilmesini sağlayan tam kapsamlı bir üniversite mühendislik prototipidir.

Proje, **iki entegre sistemi** gerçek zamanlı olarak bir araya getirir:
1. **Modern Sağlık Takip Web Platformu:** Hasta, Hekim ve Aile rollerine özel paneller, kural motoru, Türkçe sesli rehberlik ve IEC 62304 / ISO 14971 dokümantasyonu.
2. **H-bird Pocket 3D Cihaz Simülatörü:** *H-bird_1_Ilerleme_Raporu.pdf* belgesinin 3. sayfasındaki özgün tasarıma birebir sadık kalınarak modellenen; 360° döndürülebilen, mandal klipsi açılıp kapanabilen, sanal parmak yerleştirilebilen, fiziksel buton etkileşimli ve çift renkli OLED ekranlı Three.js simülatörü.

---

## 🚀 Hızlı Başlangıç (Windows Kurulumu ve Çalıştırma)

### Gereksinimler
- **İşletim Sistemi:** Windows 10 / 11
- **Node.js:** v24.x (CI ve yerel kontroller bu sürümü kullanır)
- **Paket Yöneticisi:** npm

---

### Adım 1: Bağımlılıkları Kurma
Terminalde (PowerShell veya Komut Satırı) proje ana dizinindeyken:

```powershell
# 1. Backend bağımlılıklarını kurun:
npm --prefix backend install

# 2. Frontend bağımlılıklarını kurun:
npm --prefix frontend install

# Windows'ta tek tıkla başlatma için ön yüzü derleyin:
npm --prefix frontend run build
```

### Mevcut verileri şifreli veri tabanına taşıma

Eski `backend/database/hbird.db` varsa, sunucuları kapattıktan sonra bir kez `npm --prefix backend run db:migrate` çalıştırın. Komut eski dosyayı değiştirmez; şifreli `hbird.encrypted.db` kopyasını oluşturur ve doğrular. Yeni kurulumda eski dosya yoksa uygulama ilk açılışta yeni şifreli veri tabanı oluşturur. Oluşturulan rastgele anahtar, kullanıcı profilindeki `.hbird/database.key` dosyasındadır; bu dosyayı GitHub'a yüklemeyin. Anahtar kaybolursa şifreli veriler açılamaz. Eski şifresiz kopya otomatik olarak silinmez.

---

### Adım 2: Sunucuları Başlatma

Windows'ta proje kökündeki **H-BIRD BAŞLAT.bat** dosyasına çift tıklayabilirsiniz. Başlatıcı boş bir yerel port seçer ve tarayıcıyı açar. Başka bir işlemi sonlandırmaz.

İki ayrı terminal penceresinde veya arka planda çalıştırın:

#### Terminal 1 (Backend API & SQLite):
```powershell
npm run dev:backend
# veya
cd backend
node server.js
```
> Backend API: `http://localhost:5000` adresinde aktifleşir ve SQLite veri tabanını otomatik olarak oluşturup tohum verilerle (seed) doldurur.

#### Terminal 2 (Frontend & 3D Simülatör):
```powershell
npm run dev:frontend
# veya
cd frontend
npm run dev
```
> Web Arayüzü: `http://localhost:3000` adresinde açılır.

---

## 👥 Demo Kullanıcı Hesapları ve Rolleri

Uygulamada hesapla giriş yapın. Rol değiştirmek için çıkış yapıp diğer hesapla giriş yapın:

| Kullanıcı Adı | İsim | Rol | Yetki & Kapsam |
| :--- | :--- | :--- | :--- |
| `fatih` | **Fatih Bartın** | **Hasta (Ana Kullanıcı)** | Tüm vital kartları, 3D cihaz kontrolü, sesli yönlendirme, hekim/aile izin yönetimi |
| `dr_demir` | **Dr. Mehmet Demir** | **Hekim** | İzinli hastaların ölçüm geçmişi, trend analizleri, vital eşik kuralı tanımlama |
| `ayse_aile` | **Ayşe Bartın** | **Aile Yakını** | İzinli yakınının stabil/dikkat durumu, sadeleştirilmiş vital göstergeleri, tek tıkla arama |

*Tüm demo hesaplarının şifresi:* `demo123`. Bu şifre yalnızca yerel gösterim içindir.

### Otomatik kontroller

`npm test --prefix backend` parola doğrulama ve yerel API güvenlik kontrollerini çalıştırır. `npm run build --prefix frontend` ön yüzü derler. `.github/workflows/ci.yml`, depo GitHub'a yüklendikten sonra push ve pull request olaylarında bu kontrolleri çalıştıracak şekilde hazırlanmıştır. Bu bir dağıtım hattı değildir; GitHub üzerinde henüz çalıştırılmış olduğu anlamına gelmez.

---

## 🕹️ H-bird Pocket 3D Cihazı Özellikleri

- **Özgün Geometri:** Sayfa 3'teki beyaz kavisli üst gövde, medikal açık mavi alt gövde, siyah iç silikon hazne ve yaylı arka menteşe.
- **360° İnceleme:** Sol tık ile döndürme, tekerlek ile yakınlaştırma, sağ tık ile kaydırma.
- **Kamera Önayarları:** İzometrik, Ön Bakış (parmak ağzı), Yan Profil (menteşe ve mandal), Üst Ekran.
- **Mekanik Eylemler:**
  - *Mandalı Aç / Kapat:* Üst gövde 18° açılarak yay mekanizması gözlemlenir.
  - *Parmak Yerleştir / Çıkar:* Anatomik sanal parmak oximeter yuvasına pürüzsüzce kayar.
  - *Güç Butonu:* Cihazı açar veya kapatır.
  - *Fiziksel Butona Bas:* 3D model üzerindeki mavi butona tıklandığında buton fiziksel olarak basılır ve ölçüm döngüsü başlar.
- **OLED Ekran:** Cihaz yüzeyine oturtulmuş ekranda gerçek zamanlı PPG dalgası (dikrotik çentikli fotopletismogram), nabız atım animasyonu, %0-100 ilerleme çubuğu, SpO2 ve yüzey sıcaklığı gösterilir.

---

## 🧪 Simülasyon Motoru Senaryoları

Cihaz kontrol panelinden tek tıkla seçilebilir:
1. **Normal Mod:** Rutin fizyolojik değerler (72 BPM, %98 SpO2, 36.4°C).
2. **Dikkat Modu:** Hekim takip kuralını tetikleyen sınır değerler (104 BPM, %94 SpO2, 37.9°C).
3. **Kritik Demo Modu:** Acil hekim alarmı üreten taşikardi ve hipoksi değerleri (138 BPM, %89 SpO2).
4. **Sensör Hatası:** Parmak teması kesildiğinde ekranda beliren "PARMAK BULUNAMADI" uyarısı.
5. **Kopma Modu:** Cihaz-web kablosuz haberleşmesinin kesilmesi durumundaki hata bildirimi.
6. **Eğitmen Sunum Modu:** Sunumlarda tam tekrarlanabilirlik sağlayan deterministik mod.

---

## 🎓 15 Adımlı Eğitmen Demo Turu

Sol menünün altındaki **"Eğitmen Demo Turu"** kutucuğuna tıklayarak rapordaki tüm isterleri kapsayan rehberli turu başlatabilirsiniz:
1. H-bird Genel Bakış panelini açma
2. "Cihazım" sekmesine geçiş
3. 3D cihazı 360° inceleme
4. Mandal klipsini açma
5. Sanal parmağı takma
6. Güç butonunu kontrol etme
7. Ölçümü başlatma
8. OLED ekranda PPG dalgasını ve ilerlemeyi izleme
9. Ölçümün SQLite veri tabanına otomatik yazılması
10. Genel bakış grafiğinde yeni kaydı görme
11. Dikkat senaryosunu tetikleme
12. Hekim kuralı alarmını ve bildirimini görme
13. Çıkış yapıp Dr. Mehmet Demir hesabıyla giriş yapma
14. Hekim izleme panelini ve kural motorunu inceleme
15. Hasta hesabına tekrar giriş yapıp hekim iznini iptal etme ve doktor erişimini kontrol etme

Güvenlik nedeniyle otomatik rol değiştirme ve demo veri tabanını sıfırlama işlevleri devre dışıdır; rol değiştirmek için çıkış yapıp diğer demo hesabıyla giriş yapılmalıdır.

---

## 📋 Standart ve Dokümantasyon Dosyaları

Bu klasördeki bazı rapor ve test ifadeleri önceki geliştirme aşamalarından kalmıştır. Bir belgede "başarılı" yazması, testin mevcut sürümde yeniden çalıştırıldığı veya standart uygunluğunun belgelendiği anlamına gelmez.

- `docs/SRS_Yazilim_Gereksinimleri.md` (IEC 62304 Class B Yazılım Gereksinimleri Şartnamesi)
- `docs/ISO_14971_Risk_Yonetimi.md` (Tıbbi Cihaz Yazılımı Risk Analizi ve Kontrol Eşleştirmesi)
- `docs/IEC_62304_Mimari_ve_Dogrulama.md` (Sistem Mimarisi, RTM ve Doğrulama Testleri)
- `reference/H-bird_1_Ilerleme_Raporu.pdf` (Özgün Proje İlerleme Raporu)

---

## ⚖️ Yasal ve Tıbbi Feragatname
H-bird bir üniversite mühendislik dersi kapsamında geliştirilmiş bir prototiptir. Tıbbi cihaz sertifikasyonu bulunmamaktadır. Hiçbir ölçüm değeri klinik teşhis veya tedavi kararı yerine geçemez.
