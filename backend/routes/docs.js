import express from 'express';
import { db } from '../database/db.js';

const router = express.Router();

// Get requirements (SRS)
router.get('/requirements', (req, res) => {
  try {
    const reqs = db.prepare('SELECT * FROM requirements ORDER BY req_id ASC').all();
    res.json({ success: true, requirements: reqs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get test cases
router.get('/test-cases', (req, res) => {
  try {
    const tests = db.prepare('SELECT * FROM test_cases ORDER BY tc_id ASC').all();
    res.json({ success: true, testCases: tests });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get ISO 14971 risk matrix
router.get('/risks', (req, res) => {
  const risks = [
    {
      id: 'RISK-01',
      hazard: 'Hatalı / Yanıltıcı Ölçüm Gösterimi',
      cause: 'Sensör temas yetersizliği, hasta hareketi veya algoritma sapması',
      initialSeverity: 'Orta',
      initialProbability: 'Yüksek',
      initialRisk: 'Kabul Edilemez',
      mitigation: 'Sinyal kalitesi indeksi (SQI) doğrulama, OLED ekranda "Ölçüm Tekrarı" uyarısı ve tıbbi teşhis olmadığını belirten açık feragatname.',
      residualRisk: 'Düşük (Kabul Edilebilir)',
      standardRef: 'ISO 14971 Madde 4.4 & 5.1'
    },
    {
      id: 'RISK-02',
      hazard: 'Ölçümün Kaydedilememesi veya Kaybı',
      cause: 'Bluetooth bağlantısının kesilmesi veya yerel ağ kesintisi',
      initialSeverity: 'Düşük',
      initialProbability: 'Orta',
      initialRisk: 'Gözden Geçirilmeli',
      mitigation: 'Cihaz üzerinde yerel önbellek, web arayüzünde "Bağlantı Kesildi" göstergesi ve otomatik yeniden deneme protokolü.',
      residualRisk: 'İhmal Edilebilir',
      standardRef: 'IEC 62304 Madde 5.2.4'
    },
    {
      id: 'RISK-03',
      hazard: 'Yetkisiz Sağlık Verisi Erişimi',
      cause: 'Hasta rızası olmadan aile yakını veya üçüncü tarafların veriyi görmesi',
      initialSeverity: 'Yüksek',
      initialProbability: 'Düşük',
      initialRisk: 'Kabul Edilemez',
      mitigation: 'Açık hasta rızasına dayalı RBAC (Rol Tabanlı Erişim Kontrolü), tek tuşla anında izin iptali ve KVKK uyumlu denetim günlüğü (Audit Trail).',
      residualRisk: 'Çok Düşük',
      standardRef: 'ISO 27799 / KVKK Madde 12'
    },
    {
      id: 'RISK-04',
      hazard: 'Kritik Durum Bildiriminde Gecikme',
      cause: 'Sunucu arka plan kural motoru kuyruk tıkanması',
      initialSeverity: 'Orta',
      initialProbability: 'Düşük',
      initialRisk: 'Gözden Geçirilmeli',
      mitigation: 'Senkron kural değerlendirmesi, sesli rehber ile anlık yerel uyarı ("Lütfen doktorunuza danışınız") ve görsel acil durum bannerı.',
      residualRisk: 'Düşük',
      standardRef: 'IEC 62304 Madde 7.1'
    },
    {
      id: 'RISK-05',
      hazard: 'Yanlış Alarm Yorumu / Panik Oluşumu',
      cause: 'Kullanıcının geçici nabız yükselmesini acil durum sanması',
      initialSeverity: 'Orta',
      initialProbability: 'Orta',
      initialRisk: 'Gözden Geçirilmeli',
      mitigation: 'Doktor tanımlı eşiklerin klinik teşhis yerine bilgilendirme kuralı olduğunun açıkça yazılması ve sakinleştirici sesli rehber yönlendirmesi.',
      residualRisk: 'Düşük',
      standardRef: 'ISO 14971 Ek D'
    }
  ];

  res.json({ success: true, risks });
});

export default router;
