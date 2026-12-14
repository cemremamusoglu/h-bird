import React, { useState } from 'react';
import {
  Download,
  Calendar,
  Filter,
  Heart,
  Droplets,
  Thermometer,
  Activity,
  Plus
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

export default function MeasurementHistory({
  measurements = [],
  range = 'all',
  onChangeRange,
  onOpenManualBp
}) {
  const [metricFilter, setMetricFilter] = useState('all');

  const exportCSV = () => {
    const headers = 'ID,Tarih,Nabiz(BPM),SpO2(%),Sicaklik(C),Tansiyon_Sistolik,Tansiyon_Diyastolik,Kaynak,Simulasyon_Modu\n';
    const rows = measurements.map((m) =>
      `${m.id},"${m.measured_at}",${m.heart_rate || ''},${m.spo2 || ''},${m.temperature || ''},${m.systolic_bp || ''},${m.diastolic_bp || ''},"${m.source_type}","${m.simulation_mode}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `hbird_olcum_gecmisi_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const chartData = measurements.map((m) => {
    const d = new Date(m.measured_at);
    const timeStr = isNaN(d.getTime()) ? m.measured_at : `${d.getDate()} Kas ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
    return {
      time: timeStr,
      nabiz: m.heart_rate,
      spo2: m.spo2,
      sicaklik: m.temperature
    };
  }).reverse();

  return (
    <div className="page-container">
      {/* Top Filter and Actions Bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>Ölçüm Geçmişi & Vital Eğilimler</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            H-bird Pocket cihazı ve manuel kayıtların zaman serisi dökümü
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="time-filter-pills">
            <button
              className={`filter-btn ${range === 'day' ? 'active' : ''}`}
              onClick={() => onChangeRange('day')}
            >
              Gün
            </button>
            <button
              className={`filter-btn ${range === 'week' ? 'active' : ''}`}
              onClick={() => onChangeRange('week')}
            >
              Hafta
            </button>
            <button
              className={`filter-btn ${range === 'month' ? 'active' : ''}`}
              onClick={() => onChangeRange('month')}
            >
              Ay
            </button>
            <button
              className={`filter-btn ${range === 'all' ? 'active' : ''}`}
              onClick={() => onChangeRange('all')}
            >
              Tümü
            </button>
          </div>

          <button className="action-btn" onClick={onOpenManualBp}>
            <Plus size={16} /> Tansiyon Ekle (Manuel Demo)
          </button>

          <button className="action-btn" onClick={exportCSV}>
            <Download size={16} /> CSV İndir
          </button>
        </div>
      </div>

      {/* Multi-Metric Trend Chart */}
      <div className="chart-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 800 }}>Çoklu Vital Parametre Eğrisi</h3>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              className={`pill-btn ${metricFilter === 'all' ? 'active' : ''}`}
              onClick={() => setMetricFilter('all')}
            >
              Tümü
            </button>
            <button
              className={`pill-btn ${metricFilter === 'hr' ? 'active' : ''}`}
              onClick={() => setMetricFilter('hr')}
            >
              Nabız (BPM)
            </button>
            <button
              className={`pill-btn ${metricFilter === 'spo2' ? 'active' : ''}`}
              onClick={() => setMetricFilter('spo2')}
            >
              SpO₂ (%)
            </button>
            <button
              className={`pill-btn ${metricFilter === 'temp' ? 'active' : ''}`}
              onClick={() => setMetricFilter('temp')}
            >
              Sıcaklık (°C)
            </button>
          </div>
        </div>

        <div style={{ height: '280px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
              <YAxis yAxisId="left" domain={[30, 150]} stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px'
                }}
              />
              <Legend verticalAlign="top" height={36} />

              {(metricFilter === 'all' || metricFilter === 'hr') && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  name="Nabız (BPM)"
                  dataKey="nabiz"
                  stroke="#ef4444"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              )}

              {(metricFilter === 'all' || metricFilter === 'spo2') && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  name="SpO₂ (%)"
                  dataKey="spo2"
                  stroke="#0284c7"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              )}

              {(metricFilter === 'all' || metricFilter === 'temp') && (
                <Line
                  yAxisId="left"
                  type="monotone"
                  name="Sıcaklık (°C)"
                  dataKey="sicaklik"
                  stroke="#f59e0b"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Measurement Records Table */}
      <div className="table-card">
        <h3 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '14px' }}>
          Kayıt Dökümü ({measurements.length} Ölçüm)
        </h3>

        <table className="styled-table">
          <thead>
            <tr>
              <th>Tarih & Saat</th>
              <th>Nabız (BPM)</th>
              <th>SpO₂ (%)</th>
              <th>Yüzey Sıcaklığı</th>
              <th>Tansiyon (mmHg)</th>
              <th>Kaynak</th>
              <th>Simülasyon Modu</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody>
            {measurements.map((m) => {
              const isNormal = m.heart_rate >= 55 && m.heart_rate <= 100 && m.spo2 >= 95;
              const isCritical = m.spo2 < 92 || m.heart_rate > 125;
              const statusClass = isCritical ? 'critical' : isNormal ? 'normal' : 'attention';
              const statusText = isCritical ? 'Kritik Alarm' : isNormal ? 'Normal' : 'Dikkat';

              return (
                <tr key={m.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                    {m.measured_at?.slice(0, 19).replace('T', ' ')}
                  </td>
                  <td style={{ fontWeight: 700, color: '#ef4444' }}>
                    {m.heart_rate ? `${m.heart_rate} bpm` : '-'}
                  </td>
                  <td style={{ fontWeight: 700, color: '#0284c7' }}>
                    {m.spo2 ? `%${m.spo2}` : '-'}
                  </td>
                  <td style={{ fontWeight: 700, color: '#f59e0b' }}>
                    {m.temperature ? `${m.temperature} °C` : '-'}
                  </td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>
                    {m.systolic_bp ? `${m.systolic_bp} / ${m.diastolic_bp}` : '-'}
                  </td>
                  <td>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      {m.source_type === 'hbird_pocket' ? 'H-bird Pocket' : 'Manuel Giriş'}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: '11px', textTransform: 'capitalize' }}>
                      {m.simulation_mode}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${statusClass}`}>{statusText}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
