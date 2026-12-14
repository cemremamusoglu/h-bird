import React from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, X, CheckCircle2 } from 'lucide-react';

export const DEMO_STEPS = [
  {
    step: 1,
    title: '1. Genel Bakış Ekranı',
    desc: 'H-bird web kontrol paneli açıldı. Sayfa 3 görseliyle birebir uyumlu 4 vital kartı ve grafik görünümü incelenir.',
    targetPage: 'overview'
  },
  {
    step: 2,
    title: '2. "Cihazım" Bölümüne Geçiş',
    desc: 'Sol menüden "Cihazım" sekmesine gidilerek taşınabilir H-bird Pocket 3D simülasyonu açılır.',
    targetPage: 'device'
  },
  {
    step: 3,
    title: '3. 3D Cihazı İnceleme',
    desc: '3D model fare ile 360° döndürülür, yakınlaştırılır; üst beyaz gövde, alt mavi gövde ve oled yuvası incelenir.',
    targetPage: 'device',
    action: 'view_preset'
  },
  {
    step: 4,
    title: '4. Mandal Klipsini Açma',
    desc: 'Mekanik yay mandalı açılır ("Mandalı Aç"), yay ve menteşe hareketi 3D ortamda gözlemlenir.',
    targetPage: 'device',
    action: 'open_clip'
  },
  {
    step: 5,
    title: '5. Sanal Parmağı Yerleştirme',
    desc: 'Sanal parmak optik ve termal sensör yuvasına yerleştirilir ("Parmak Yerleştir").',
    targetPage: 'device',
    action: 'insert_finger'
  },
  {
    step: 6,
    title: '6. Güç Butonu Etkileşimi',
    desc: 'Cihazın açık olduğu kontrol edilir; gerekirse güç döngüsü simüle edilir.',
    targetPage: 'device',
    action: 'power_on'
  },
  {
    step: 7,
    title: '7. Ölçüm Başlatma',
    desc: '3D model üzerindeki mavi butona veya "Ölçümü Başlat" paneline tıklanır.',
    targetPage: 'device',
    action: 'start_measurement'
  },
  {
    step: 8,
    title: '8. OLED Ekran & PPG Dalgası',
    desc: 'OLED ekranda %0-100 ilerleme çubuğu, atan kalp ikonu ve akan fotopletismogram (PPG) dalgası izlenir.',
    targetPage: 'device'
  },
  {
    step: 9,
    title: '9. Verinin Web Paneline Aktarımı',
    desc: 'Ölçüm tamamlandığında REST API ile backend SQLite veri tabanına otomatik aktarılır.',
    targetPage: 'overview'
  },
  {
    step: 10,
    title: '10. Grafikte Yeni Kayıt İnceleme',
    desc: 'Genel bakış kartlarındaki değerler güncellenir ve zaman serisi grafiğinde anlık nokta belirir.',
    targetPage: 'overview'
  },
  {
    step: 11,
    title: '11. Dikkat / Uyarı Senaryosu',
    desc: '"Dikkat Modu" aktif edilerek eşik değer sınırındaki ölçüm (104 BPM, %94 SpO2) tetiklenir.',
    targetPage: 'device',
    action: 'set_attention'
  },
  {
    step: 12,
    title: '12. Kural Motoru & Bildirim Üretimi',
    desc: 'Hekim kuralı tetiklenir, bildirim panelinde ve sesli yönlendirmede uyarı mesajı üretilir.',
    targetPage: 'notifications'
  },
  {
    step: 13,
    title: '13. Yetkili Hekim Girişi',
    desc: 'Profil menüsünden "Dr. Mehmet Demir" seçilerek hekim paneline geçilir.',
    targetPage: 'sharing',
    action: 'switch_doctor'
  },
  {
    step: 14,
    title: '14. Hekim İzleme & Kural Yönetimi',
    desc: 'Hekim yetkili hastasının ölçüm geçmişini, trendlerini inceler ve yeni takip kuralı belirler.',
    targetPage: 'sharing'
  },
  {
    step: 15,
    title: '15. İzin İptali & Erişim Güvenliği',
    desc: 'Hasta rolüne dönülüp hekim erişim izni kapatılır; hekim panelinde veri anında engellenir.',
    targetPage: 'sharing',
    action: 'revoke_demo'
  }
];

export default function InstructorDemoBar({
  currentStepIndex,
  onNextStep,
  onPrevStep,
  onResetDemo,
  onCloseTour
}) {
  const current = DEMO_STEPS[currentStepIndex] || DEMO_STEPS[0];
  const isLast = currentStepIndex === DEMO_STEPS.length - 1;

  return (
    <div className="demo-walkthrough-bar">
      <div className="walkthrough-left">
        <div className="step-counter-bubble">
          Adım {current.step} / {DEMO_STEPS.length}
        </div>
        <div>
          <div className="step-info-title">{current.title}</div>
          <div className="step-info-desc">{current.desc}</div>
        </div>
      </div>

      <div className="walkthrough-actions">
        <button
          className="demo-nav-btn"
          onClick={onPrevStep}
          disabled={currentStepIndex === 0}
        >
          <ChevronLeft size={16} /> Önceki
        </button>

        <button
          className="demo-nav-btn primary"
          onClick={onNextStep}
        >
          {isLast ? (
            <>
              <CheckCircle2 size={16} /> Tamamla
            </>
          ) : (
            <>
              Sonraki <ChevronRight size={16} />
            </>
          )}
        </button>

        <button
          className="demo-nav-btn reset-btn"
          onClick={onResetDemo}
          title="Veri tabanını ve tüm demo durumunu sıfırlar"
        >
          <RotateCcw size={14} /> Sıfırla
        </button>

        <button
          className="demo-nav-btn"
          onClick={onCloseTour}
          title="Demo çubuğunu gizle"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
