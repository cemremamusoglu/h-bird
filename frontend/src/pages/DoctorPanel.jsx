import React, { useState } from 'react';
import {
  Stethoscope,
  Sliders,
  AlertTriangle,
  CheckCircle,
  Plus,
  Trash2,
  Lock,
  ShieldAlert,
  TrendingUp,
  User
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

export default function DoctorPanel({
  patient,
  measurements = [],
  rules = [],
  onAddRule,
  onToggleRule,
  onDeleteRule,
  isPermissionGranted = true,
  onSwitchBackToPatient
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [metric, setMetric] = useState('heart_rate');
  const [minVal, setMinVal] = useState('');
  const [maxVal, setMaxVal] = useState('');
  const [severity, setSeverity] = useState('warning');
  const [alertMsg, setAlertMsg] = useState('');

  // If permission revoked, show strict access denied banner!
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
          <p style={{ maxWidth: '500px', margin: '10px auto 24px', color: 'var(--text-muted)', fontSize: '14px' }}>
            Hasta (Fatih Bartın) sağlık verilerinin hekim ile paylaşım iznini kapatmıştır.
            KVKK ve tıbbi gizlilik protokolleri uyarınca hasta verilerine erişim durdurulmuştur.
          </p>
          <button className="action-btn btn-primary" onClick={onSwitchBackToPatient}>
            Hasta Rolüne Geri Dön
          </button>
        </div>
      </div>
    );
  }

  const handleCreateRule = (e) => {
    e.preventDefault();
    onAddRule({
      doctor_id: 2,
      patient_id: 1,
      metric,
      min_threshold: minVal ? Number(minVal) : null,
      max_threshold: maxVal ? Number(maxVal) : null,
      severity,
      alert_message: alertMsg || `${metric.toUpperCase()} eşik değeri aşıldı`
    });
    setShowAddModal(false);
    setMinVal('');
    setMaxVal('');
    setAlertMsg('');
  };

  const chartData = measurements.map((m) => {
    const d = new Date(m.measured_at);
    return {
      time: isNaN(d.getTime()) ? m.measured_at : `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`,
      nabiz: m.heart_rate,
      spo2: m.spo2
    };
  }).reverse();

  return (
    <div className="page-container">
      {/* Clinician Educational Disclaimer */}
      <div className="disclaimer-banner" style={{ background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' }}>
        <div className="disclaimer-content">
          <ShieldAlert size={20} color="#d97706" />
          <span>
            <strong>Klinik Karar Destek Feragati:</strong> Hekim tarafından tanımlanan eşik kuralları eğitim ve prototip
            amaçlı bir kural motoru olup valide edilmiş bir klinik karar mekanizması değildir. Sistem tıbbi teşhis koymaz.
          </span>
        </div>
      </div>

      {/* Patient Header Summary */}
      <div className="metric-card" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div className="user-avatar" style={{ width: '48px', height: '48px', fontSize: '18px' }}>
            FB
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800 }}>Fatih Bartın (Hasta Dosyası)</h3>
              <span className="status-badge normal">Yetkili Hasta</span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Doğum: 12.04.1962 (64 Yaş) • Kan Grubu: A Rh+ • Tanı: Hipertansiyon & Aritmi Takibi
            </p>
          </div>
        </div>

        <button className="action-btn btn-outline" onClick={onSwitchBackToPatient}>
          <User size={15} /> Hasta Paneline Dön
        </button>
      </div>

      {/* Doctor Trend Chart & Rule Configurator */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '20px' }}>
        {/* Vital Trends Chart */}
        <div className="chart-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Hasta Vital Parametre Trendleri</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Nabız ve oksijen saturasyon değişimi</p>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{measurements.length} Kayıt</span>
          </div>

          <div style={{ height: '240px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[50, 140]} stroke="#94a3b8" fontSize={11} />
                <Tooltip />
                <Line type="monotone" name="Nabız" dataKey="nabiz" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" name="SpO2" dataKey="spo2" stroke="#0284c7" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Doctor Monitoring Rules Card */}
        <div className="table-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sliders size={18} /> Takip Eşik Kuralları
            </h3>
            <button className="action-btn btn-primary" onClick={() => setShowAddModal(true)} style={{ padding: '6px 12px', fontSize: '12px' }}>
              <Plus size={14} /> Yeni Kural
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {rules.map((r) => (
              <div
                key={r.id}
                style={{
                  background: 'var(--bg-subtle)',
                  borderRadius: '10px',
                  padding: '12px',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontWeight: 800, fontSize: '13px', textTransform: 'uppercase' }}>
                      {r.metric === 'heart_rate' ? 'Nabız' : r.metric === 'spo2' ? 'SpO₂' : 'Sıcaklık'}
                    </span>
                    <span className={`status-badge ${r.severity === 'critical' ? 'critical' : 'attention'}`} style={{ fontSize: '10px' }}>
                      {r.severity === 'critical' ? 'Kritik' : 'Uyarı'}
                    </span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Limit: {r.min_threshold ?? '—'} ile {r.max_threshold ?? '—'} arası
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-light)', marginTop: '2px' }}>
                    {r.alert_message}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    className={`toggle-link ${r.is_active ? 'connected' : 'disconnected'}`}
                    onClick={() => onToggleRule(r.id, r.is_active ? 0 : 1)}
                    style={{ fontSize: '11px' }}
                  >
                    {r.is_active ? 'Aktif' : 'Pasif'}
                  </button>
                  <button
                    onClick={() => onDeleteRule(r.id)}
                    style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Rule Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'var(--bg-card)',
            padding: '24px',
            borderRadius: '16px',
            width: '420px',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>Yeni Takip Kuralı Ekle</h3>
            <form onSubmit={handleCreateRule} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Parametre</label>
                <select
                  value={metric}
                  onChange={(e) => setMetric(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                >
                  <option value="heart_rate">Nabız (Heart Rate - BPM)</option>
                  <option value="spo2">Oksijen Doygunluğu (SpO2 - %)</option>
                  <option value="temperature">Yüzey Sıcaklığı (Temp - °C)</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Min Eşik</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Örn: 55"
                    value={minVal}
                    onChange={(e) => setMinVal(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Max Eşik</label>
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Örn: 100"
                    value={maxVal}
                    onChange={(e) => setMaxVal(e.target.value)}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Önem Derecesi</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                >
                  <option value="warning">Dikkat / Uyarı (Sarı)</option>
                  <option value="critical">Kritik Alarm (Kırmızı)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '12px', fontWeight: 700, display: 'block', marginBottom: '4px' }}>Uyarı Mesajı</label>
                <input
                  type="text"
                  placeholder="Örn: Nabız aralık dışına çıktı"
                  value={alertMsg}
                  onChange={(e) => setAlertMsg(e.target.value)}
                  style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid var(--border-color)' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="action-btn btn-outline" onClick={() => setShowAddModal(false)}>
                  İptal
                </button>
                <button type="submit" className="action-btn btn-primary">
                  Kuralı Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
