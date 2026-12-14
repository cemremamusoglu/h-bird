import { db, initializeDatabase } from './db.js';
import { hashPassword } from '../services/passwordService.js';

export function seedDatabase() {
  initializeDatabase();

  // Check if data already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) {
    console.log('[DB] Database already seeded.');
    return;
  }

  console.log('[DB] Seeding database with initial university prototype data...');

  const insertUser = db.prepare(`
    INSERT INTO users (username, password_hash, name, role, email, phone)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const pHash = hashPassword('demo123');
  insertUser.run('fatih', pHash, 'Fatih Bartın', 'patient', 'fatih.bartin@ogr.university.edu.tr', '+90 532 100 2030');
  insertUser.run('dr_demir', pHash, 'Dr. Mehmet Demir', 'doctor', 'mehmet.demir@hastane.edu.tr', '+90 533 200 4050');
  insertUser.run('ayse_aile', pHash, 'Ayşe Bartın', 'family', 'ayse.bartin@mail.com', '+90 535 300 6070');

  const insertPatient = db.prepare(`
    INSERT INTO patients (user_id, birth_date, blood_type, emergency_contact_name, emergency_contact_phone, medical_notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertPatient.run(1, '1962-04-12', 'A Rh+', 'Ayşe Bartın', '+90 535 300 6070', 'Hipertansiyon ve hafif aritmi takibi. Düzenli sabah ve akşam vital bulgu kontrolü.');

  const insertDevice = db.prepare(`
    INSERT INTO devices (device_serial, model, patient_id, battery_level, firmware_version, connection_status, last_sync)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertDevice.run('HBP-2026-TR', 'H-bird Pocket v1', 1, 87, '1.0.4-edu', 'connected', '2026-11-16 23:50:00');

  const insertPermission = db.prepare(`
    INSERT INTO access_permissions (patient_id, grantee_user_id, role, status, permission_level)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertPermission.run(1, 2, 'doctor', 'granted', 'view_all');
  insertPermission.run(1, 3, 'family', 'granted', 'view_all');

  const insertRule = db.prepare(`
    INSERT INTO monitoring_rules (doctor_id, patient_id, metric, min_threshold, max_threshold, severity, alert_message)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertRule.run(2, 1, 'heart_rate', 55, 100, 'warning', 'Nabız aralık dışı (Hedef: 55-100 BPM)');
  insertRule.run(2, 1, 'spo2', 95, 100, 'critical', 'Kandaki oksijen oranı düşük (<%95 SpO2)');
  insertRule.run(2, 1, 'temperature', 35.8, 37.6, 'warning', 'Vücut yüzey sıcaklığı yüksek (>37.6 °C)');

  const insertMeasurement = db.prepare(`
    INSERT INTO measurements (patient_id, device_id, heart_rate, spo2, temperature, systolic_bp, diastolic_bp, source_type, simulation_mode, is_valid, note, measured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Historical measurements matching PDF concept
  const todayPoints = [
    { time: '2026-11-16 00:00:00', hr: 68, spo2: 98.2, temp: 36.3, bpS: 118, bpD: 78 },
    { time: '2026-11-16 04:00:00', hr: 64, spo2: 97.8, temp: 36.2, bpS: 116, bpD: 76 },
    { time: '2026-11-16 08:00:00', hr: 74, spo2: 98.5, temp: 36.4, bpS: 122, bpD: 82 },
    { time: '2026-11-16 12:00:00', hr: 71, spo2: 98.1, temp: 36.6, bpS: 120, bpD: 80 },
    { time: '2026-11-16 16:00:00', hr: 78, spo2: 97.9, temp: 36.5, bpS: 124, bpD: 81 },
    { time: '2026-11-16 20:00:00', hr: 69, spo2: 98.4, temp: 36.3, bpS: 119, bpD: 79 },
    { time: '2026-11-16 23:50:00', hr: 72, spo2: 98.0, temp: 36.4, bpS: 120, bpD: 80 }
  ];

  for (const p of todayPoints) {
    insertMeasurement.run(1, 1, p.hr, p.spo2, p.temp, p.bpS, p.bpD, 'hbird_pocket', 'normal', 1, 'Rutin otomatik ölçüm', p.time);
  }

  // Measurements from past 6 days for weekly/monthly analytics
  for (let day = 1; day <= 6; day++) {
    const dStr = `2026-11-${String(16 - day).padStart(2, '0')}`;
    const hrVal = Math.round(68 + Math.random() * 8);
    const spo2Val = +(97.5 + Math.random() * 1.5).toFixed(1);
    const tempVal = +(36.2 + Math.random() * 0.4).toFixed(1);
    insertMeasurement.run(1, 1, hrVal, spo2Val, tempVal, 120, 80, 'hbird_pocket', 'normal', 1, 'Geçmiş gün ölçümü', `${dStr} 09:30:00`);
    insertMeasurement.run(1, 1, hrVal + 3, +(spo2Val - 0.3).toFixed(1), +(tempVal + 0.1).toFixed(1), 122, 81, 'hbird_pocket', 'normal', 1, 'Geçmiş gün akşam ölçümü', `${dStr} 21:00:00`);
  }

  const insertNotif = db.prepare(`
    INSERT INTO notifications (user_id, patient_id, measurement_id, title, message, severity, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertNotif.run(1, 1, 7, 'Ölçüm Tamamlandı', 'Son ölçümünüz (72 BPM, %98 SpO2, 36.4°C) başarıyla kaydedildi.', 'info', 0, '2026-11-16 23:51:00');
  insertNotif.run(1, 1, null, 'Cihaz Bağlantısı Aktif', 'H-bird Pocket cihazı bluetooth protokolü üzerinden bağlandı.', 'info', 1, '2026-11-16 23:45:00');
  insertNotif.run(2, 1, 7, 'Hasta Ölçüm Güncellemesi', 'Fatih Bartın yeni bir rutin vital ölçüm gerçekleştirdi.', 'info', 0, '2026-11-16 23:51:00');

  const insertReminder = db.prepare(`
    INSERT INTO reminders (patient_id, time, label, is_active, days_of_week)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertReminder.run(1, '09:00', 'Sabah Açlık Ölçümü', 1, '1,2,3,4,5,6,7');
  insertReminder.run(1, '14:00', 'Öğle İlaç Sonrası Kontrol', 1, '1,2,3,4,5,6,7');
  insertReminder.run(1, '21:00', 'Akşam İstirahat Ölçümü', 1, '1,2,3,4,5,6,7');

  const insertReq = db.prepare(`
    INSERT INTO requirements (req_id, category, title, description, iec62304_class, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insertReq.run('REQ-SYS-01', 'Functional', 'Cihaz Üzerinden Ölçüm Başlatma', 'Kullanıcı H-bird Pocket fiziksel butonuna bastığında optik ve termal ölçüm döngüsü başlatılmalıdır.', 'Class B', 'Implemented');
  insertReq.run('REQ-SYS-02', 'Functional', 'Vital Veri Kaydı', 'Nabız, tahmini SpO₂ ve yüzey sıcaklığı değerleri tarih ve saat bilgisiyle SQLite veri tabanına kaydedilmelidir.', 'Class B', 'Implemented');
  insertReq.run('REQ-SYS-03', 'Functional', 'Ölçüm Geçmişi ve Eğilimler', 'Sistem ölçüm verilerini tablo, günlük, haftalık ve aylık etkileşimli grafiklerle sunmalıdır.', 'Class A', 'Implemented');
  insertReq.run('REQ-SYS-04', 'Accessibility', 'Sesli ve Görsel Rehberlik', 'Web Speech API ile Türkçe sesli yönlendirme ve büyük butonlu erişilebilir arayüz sağlanmalıdır.', 'Class A', 'Implemented');
  insertReq.run('REQ-SEC-01', 'Security', 'İzinli Erişim ve Rol Yönetimi', 'Hasta onayına dayalı olarak Doktor ve Aile fertlerine rollere göre veri görüntüleme izni verilmelidir.', 'Class B', 'Implemented');
  insertReq.run('REQ-SAF-01', 'Safety', 'Takip Kuralları ve Uyarılar', 'Doktor tarafından tanımlanan eşik değerler aşıldığında sistem uyarı ve bildirim üretmelidir.', 'Class B', 'Implemented');
  insertReq.run('REQ-RISK-01', 'Risk Management', 'Tıbbi Teşhis İddiasından Kaçınma', 'Sistem doğrudan teşhis/tedavi kararı vermemeli, ölçümlerin simülasyon ve takip amaçlı olduğu açıkça belirtilmelidir.', 'Class B', 'Implemented');

  const insertTC = db.prepare(`
    INSERT INTO test_cases (tc_id, req_id, title, description, expected_result, actual_result, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertTC.run('TC-01', 'REQ-SYS-01', '3D Buton Basımı ile Ölçüm Tetikleme', '3D arayüzde cihaza tıklandığında ölçüm durumunun progress bar ve OLED ekranda animasyonla başlaması.', 'Ölçüm %0-100 ilerler, OLED ekranda animasyon gösterilir.', 'Başarılı şekilde simüle edildi ve tetiklendi.', 'PASSED');
  insertTC.run('TC-02', 'REQ-SYS-02', 'Veri Tabanı Senkronizasyonu', 'Cihaz ölçüm sonucu REST API ile backend veri tabanına yazılması ve genel bakış ekranında anında belirmesi.', 'Yeni ölçüm id ile kaydedilir, HTTP 201 döner.', 'Doğrulandı, anlık dashboard güncelleniyor.', 'PASSED');
  insertTC.run('TC-03', 'REQ-SEC-01', 'Hasta İzin İptal Güvenliği', 'Hasta doktor veya aile iznini kapattığında yetkili panelde verilerin anında gizlenmesi.', 'İzin iptal edildiğinde HTTP 403 / Erişim Engellendi mesajı verilir.', 'Doğrulandı, rol bazlı denetim sağlandı.', 'PASSED');
  insertTC.run('TC-04', 'REQ-SAF-01', 'Kritik Eşik Değer Alarmı', 'Kritik modda ölçülen değerlerin (ör. SpO2 <%95) bildirim listesine düşmesi.', 'Kritik seviyeli bildirim oluşturulur ve sesli uyarı verilir.', 'Kural motoru tetiklendi, bildirim üretildi.', 'PASSED');
  insertTC.run('TC-05', 'REQ-SYS-04', 'Türkçe Sesli Yönlendirme', 'Ölçüm başladığında ve bittiğinde Web Speech API ses sentezinin çalışması.', 'Sesli cümle oynatılır veya görsel metin alt yazısı sunulur.', 'Ses motoru testi başarılı.', 'PASSED');

  console.log('[DB] Seeding completed.');
}
