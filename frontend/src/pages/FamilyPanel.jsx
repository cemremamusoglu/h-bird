import React from 'react';
import { Users, Heart, Droplets, Thermometer, Lock, CheckCircle, ShieldAlert, PhoneCall, User } from 'lucide-react';

export default function FamilyPanel({
  latestMeasurement,
  deviceStatus,
  isPermissionGranted = true,
  onSwitchBackToPatient
}) {
  if (!isPermissionGranted) {
    return (
      <div className="page-container">
        <div className="table-card" style={{ textAlign: 'center', padding: '60px 20px', border: '2px solid #ef4444' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: '#fee2e2',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <Lock size={32} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#dc2626' }}>Erişim Yetkisi İptal Edildi</h2>
          <p style={{ maxWidth: '480px', margin: '10px auto 24px', color: 'var(--text-muted)', fontSize: '14px' }}>
            Fatih Bartın aile paylaşım iznini kaldırmıştır.
            Güncel ölçüm ve durum bilgisi paylaşılamamaktadır.
          </p>
          <button className="action-btn btn-primary" onClick={onSwitchBackToPatient}>
            Hasta Rolüne Geri Dön
          </button>
        </div>
      </div>
    );
  }

  const hr = latestMeasurement?.heart_rate ?? 72;
  const spo2 = latestMeasurement?.spo2 ?? 98;
  const temp = latestMeasurement?.temperature ?? 36.4;

  const isNormal = hr >= 55 && hr <= 100 && spo2 >= 95;

  return (
    <div className="page-container">
      {/* Warm & Reassuring Family Banner */}
      <div style={{
        background: isNormal ? 'linear-gradient(135deg, #ecfdf5, #d1fae5)' : 'linear-gradient(135deg, #fffbeb, #fef3c7)',
        border: `1px solid ${isNormal ? '#a7f3d0' : '#fde68a'}`,
        borderRadius: 'var(--radius-xl)',
        padding: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: isNormal ? '#10b981' : '#f59e0b',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Heart size={28} />
          </div>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: isNormal ? '#047857' : '#b45309', textTransform: 'uppercase' }}>
              {isNormal ? 'Genel Durum Stabil' : 'Dikkat Gerektiren Değer'}
            </span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a' }}>
              Fatih Bartın'ın Sağlık Durumu
            </h2>
            <p style={{ fontSize: '13px', color: '#475569', marginTop: '2px' }}>
              {isNormal
                ? 'Son ölçülen vital bulgular hekimin belirlediği normal aralıktadır. Endişelenecek bir durum tespit edilmedi.'
                : 'Son ölçülen değerler takip eşiklerinin sınırındadır. Gerekirse yakınınızı arayıp dinlenmesini tavsiye edebilirsiniz.'}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <a
            href="tel:+905321002030"
            className="action-btn btn-success"
            style={{ textDecoration: 'none' }}
          >
            <PhoneCall size={16} /> Yakınını Ara (+90 532 100 2030)
          </a>
          <button className="action-btn btn-outline" onClick={onSwitchBackToPatient}>
            <User size={15} /> Hasta Rolüne Dön
          </button>
        </div>
      </div>

      {/* Simplified Vital Cards for Family Caregiver */}
      <div className="metrics-grid-four" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble red">
              <Heart size={20} />
            </div>
            <h4>Nabız</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">{hr}</span>
            <span className="card-unit">BPM</span>
          </div>
          <div className="card-bottom-info">
            <span>Normal: 60 - 100</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>Stabil</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble cyan">
              <Droplets size={20} />
            </div>
            <h4>Kandaki Oksijen</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">%{spo2}</span>
          </div>
          <div className="card-bottom-info">
            <span>Hedef: %95 üzeri</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>İyi</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble orange">
              <Thermometer size={20} />
            </div>
            <h4>Vücut Sıcaklığı</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">{temp}</span>
            <span className="card-unit">°C</span>
          </div>
          <div className="card-bottom-info">
            <span>Normal: 36.0 - 37.2</span>
            <span style={{ color: '#10b981', fontWeight: 700 }}>Normal</span>
          </div>
        </div>
      </div>

      {/* Pocket Connection Status */}
      <div className="metric-card">
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '8px' }}>Cihaz & Paylaşım Bilgisi</h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          H-bird Pocket cihazı Bluetooth ile bağlıdır. Pil seviyesi %{deviceStatus?.battery_level ?? 87}.
          Hasta tarafından verilen 1. Derece Aile Paylaşım İzni aktiftir.
        </p>
      </div>
    </div>
  );
}
