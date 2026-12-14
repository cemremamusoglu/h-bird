import React, { useState } from 'react';
import { Activity, ShieldAlert, X } from 'lucide-react';

export default function ManualBloodPressureModal({ isOpen, onClose, onSubmit }) {
  const [systolic, setSystolic] = useState(120);
  const [diastolic, setDiastolic] = useState(80);
  const [note, setNote] = useState('Evde tansiyon aletiyle ölçülen manuel değer');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      systolic_bp: Number(systolic),
      diastolic_bp: Number(diastolic),
      note,
      source_type: 'manual_entry',
      simulation_mode: 'manual'
    });
    onClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    }}>
      <div style={{
        background: 'var(--bg-card)',
        borderRadius: '20px',
        padding: '24px',
        maxWidth: '460px',
        width: '90%',
        boxShadow: 'var(--shadow-lg)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="metric-icon-bubble green">
              <Activity size={20} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Manuel Tansiyon Girişi</h3>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Clear Medical Architecture Notice */}
        <div className="disclaimer-banner" style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46', marginBottom: '16px' }}>
          <div className="disclaimer-content" style={{ fontSize: '11px' }}>
            <ShieldAlert size={16} />
            <span>
              <strong>Önemli Bilgilendirme:</strong> H-bird Pocket cihazı optik nabız, SpO₂ ve yüzey sıcaklığı ölçer.
              Tansiyon verisi yalnızca harici koldan ölçüm cihazı sonuçlarının sisteme işlenebilmesi için opsiyonel manuel alandır.
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Büyük Tansiyon (Sistolik mmHg)
              </label>
              <input
                type="number"
                min="70"
                max="220"
                value={systolic}
                onChange={(e) => setSystolic(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '16px', fontWeight: 700 }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
                Küçük Tansiyon (Diyastolik mmHg)
              </label>
              <input
                type="number"
                min="40"
                max="140"
                value={diastolic}
                onChange={(e) => setDiastolic(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '16px', fontWeight: 700 }}
                required
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>
              Ölçüm Notu
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)', fontSize: '13px' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" className="action-btn btn-outline" onClick={onClose}>
              İptal
            </button>
            <button type="submit" className="action-btn btn-primary">
              Tansiyon Kaydını Ekle
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
