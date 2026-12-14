import React, { useState } from 'react';
import {
  User,
  Sliders,
  Volume2,
  Clock,
  Eye,
  ShieldCheck,
  RotateCcw,
  Check,
  Plus
} from 'lucide-react';

export default function Settings({
  currentUser,
  voiceEnabled,
  onToggleVoice,
  voiceRate,
  onChangeVoiceRate,
  highContrast,
  onToggleHighContrast,
  largeText,
  onToggleLargeText,
  reminders = [],
  onToggleReminder,
  onAddReminder,
  onResetDemo
}) {
  const [newTime, setNewTime] = useState('08:00');
  const [newLabel, setNewLabel] = useState('');

  const handleAddReminderSubmit = (e) => {
    e.preventDefault();
    if (!newLabel) return;
    onAddReminder({
      patient_id: 1,
      time: newTime,
      label: newLabel,
      is_active: 1
    });
    setNewLabel('');
  };

  return (
    <div className="page-container">
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Uygulama & Profil Ayarları</h2>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
          Erişilebilirlik seçenekleri, sesli yönlendirme ve hatırlatıcı planı
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* 1. Accessibility & Voice Settings */}
        <div className="metric-card" style={{ gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={18} /> Erişilebilirlik & Sesli Rehber (Web Speech API)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Sesli Yönlendirme (Ses Sentezi)</span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Ölçüm adımlarını ve uyarıları sesli okur</p>
              </div>
              <button
                className={`action-btn ${voiceEnabled ? 'btn-success' : 'btn-outline'}`}
                onClick={onToggleVoice}
              >
                {voiceEnabled ? 'Açık' : 'Kapalı'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Konuşma Hızı</span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Yaşlı erişilebilirliği için yavaş konuşma</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="range"
                  min="0.7"
                  max="1.2"
                  step="0.05"
                  value={voiceRate}
                  onChange={(e) => onChangeVoiceRate(Number(e.target.value))}
                />
                <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>{voiceRate}x</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Yüksek Kontrast Modu</span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Görme güçlüğü yaşayanlar için yüksek karşıtlık</p>
              </div>
              <button
                className={`action-btn ${highContrast ? 'btn-warning' : 'btn-outline'}`}
                onClick={onToggleHighContrast}
              >
                {highContrast ? 'Aktif' : 'Pasif'}
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Büyük Yazı Boyutu</span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Tüm metinleri %115 büyütür</p>
              </div>
              <button
                className={`action-btn ${largeText ? 'btn-success' : 'btn-outline'}`}
                onClick={onToggleLargeText}
              >
                {largeText ? 'Büyük' : 'Normal'}
              </button>
            </div>
          </div>
        </div>

        {/* 2. Measurement Reminders */}
        <div className="metric-card" style={{ gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} /> Ölçüm Hatırlatıcıları
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {reminders.map((rem) => (
              <div
                key={rem.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: 'var(--bg-subtle)',
                  padding: '10px 14px',
                  borderRadius: '10px'
                }}
              >
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: '15px' }}>
                    {rem.time}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{rem.label}</div>
                </div>

                <button
                  className={`action-btn ${rem.is_active ? 'btn-success' : 'btn-outline'}`}
                  onClick={() => onToggleReminder(rem.id, rem.is_active ? 0 : 1)}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                >
                  {rem.is_active ? 'Aktif' : 'Kapalı'}
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddReminderSubmit} style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
            <input
              type="time"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              style={{ padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
            />
            <input
              type="text"
              placeholder="Hatırlatıcı adı..."
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
            />
            <button type="submit" className="action-btn btn-primary" style={{ padding: '8px 12px' }}>
              <Plus size={16} />
            </button>
          </form>
        </div>
      </div>

      {/* Profile & Demo Reset Section */}
      <div className="table-card">
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '12px' }}>
          Eğitmen ve Değerlendirici Araçları
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
          Sunum sonrasında veya yeni bir senaryo denemeden önce veri tabanını ve izin durumunu başlangıç haline getirebilirsiniz.
        </p>

        <button className="action-btn btn-danger-outline" onClick={onResetDemo}>
          <RotateCcw size={16} /> Tüm Demo Verilerini Sıfırla (Başlangıç Haline Getir)
        </button>
      </div>
    </div>
  );
}
