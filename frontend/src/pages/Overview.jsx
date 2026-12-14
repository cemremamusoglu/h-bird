import React, { useState } from 'react';
import {
  Heart,
  Droplets,
  Thermometer,
  Activity,
  Volume2,
  CheckCircle,
  Clock,
  ChevronRight,
  ShieldAlert,
  Smartphone,
  Plus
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

export default function Overview({
  latestMeasurement,
  historicalData = [],
  timeFilter = 'day',
  onChangeTimeFilter,
  deviceStatus,
  permissions = [],
  onPlayVoice,
  onNavigateDevice,
  onNavigateSharing,
  onOpenManualBp
}) {
  // Format measurement time helper (e.g. "23:50")
  const formatTime = (isoStr) => {
    if (!isoStr) return '23:50';
    const d = new Date(isoStr);
    return isNaN(d.getTime()) ? '23:50' : d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  const hr = latestMeasurement?.heart_rate ?? 72;
  const spo2 = latestMeasurement?.spo2 ?? 98;
  const temp = latestMeasurement?.temperature ?? 36.4;
  const bpSys = latestMeasurement?.systolic_bp ?? 120;
  const bpDia = latestMeasurement?.diastolic_bp ?? 80;
  const lastTimeStr = formatTime(latestMeasurement?.measured_at);

  // Prepare chart data for Recharts
  const chartData = historicalData.map((d) => ({
    time: formatTime(d.measured_at),
    nabiz: d.heart_rate,
    spo2: d.spo2,
    temp: d.temperature
  })).reverse();

  // If few or no points, provide fallback default curve matching page 3
  const displayChartData = chartData.length >= 3 ? chartData : [
    { time: '00:00', nabiz: 68 },
    { time: '04:00', nabiz: 64 },
    { time: '08:00', nabiz: 74 },
    { time: '12:00', nabiz: 71 },
    { time: '16:00', nabiz: 78 },
    { time: '20:00', nabiz: 69 },
    { time: '24:00', nabiz: 72 }
  ];

  const familyPerm = permissions.find((p) => p.role === 'family');
  const doctorPerm = permissions.find((p) => p.role === 'doctor');

  return (
    <div className="page-container">
      {/* Disclaimer Banner */}
      <div className="disclaimer-banner">
        <div className="disclaimer-content">
          <ShieldAlert size={18} />
          <span>
            <strong>Mühendislik Prototipi Bildirimi:</strong> Bu sistem üniversite projesi kapsamında geliştirilmiştir.
            Ürün teşhis veya tedavi kararı vermez; ölçüm takibini ve hekimle iletişimi destekler.
          </span>
        </div>
      </div>

      {/* 4 Metric Cards Row (Matching Page 3) */}
      <section className="metrics-grid-four">
        {/* 1. Nabız */}
        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble red">
              <Heart size={20} />
            </div>
            <h4>Nabız</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">{hr}</span>
            <span className="card-unit">bpm</span>
          </div>
          <div className="card-bottom-info">
            <span className="sub-label">Rutin nabız</span>
            <span className="time-stamp">Son ölçüm: {lastTimeStr}</span>
          </div>
        </div>

        {/* 2. Oksijen */}
        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble cyan">
              <Droplets size={20} />
            </div>
            <h4>Oksijen</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">%{spo2}</span>
          </div>
          <div className="card-bottom-info">
            <span className="sub-label">Sensör tahmini</span>
            <span className="time-stamp">Son ölçüm: {lastTimeStr}</span>
          </div>
        </div>

        {/* 3. Yüzey Sıcaklığı */}
        <div className="metric-card">
          <div className="card-top">
            <div className="metric-icon-bubble orange">
              <Thermometer size={20} />
            </div>
            <h4>Yüzey Sıcaklığı</h4>
          </div>
          <div className="card-value-display">
            <span className="card-main-val">{temp.toString().replace('.', ',')}</span>
            <span className="card-unit">°C</span>
          </div>
          <div className="card-bottom-info">
            <span className="sub-label">Aynı ölçüm</span>
            <span className="time-stamp">Son ölçüm: {lastTimeStr}</span>
          </div>
        </div>

        {/* 4. Tansiyon (Explicitly Labeled Manual Entry Demo) */}
        <div className="metric-card" style={{ cursor: 'pointer' }} onClick={onOpenManualBp} title="Tansiyon manuel giriş penceresini aç">
          <div className="card-top">
            <div className="metric-icon-bubble green">
              <Activity size={20} />
            </div>
            <h4>Tansiyon</h4>
            <Plus size={14} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
          </div>
          <div className="card-value-display">
            <span className="card-main-val">{bpSys} / {bpDia}</span>
          </div>
          <div className="card-bottom-info">
            <span className="sub-label">mmHg • Manuel giriş</span>
            <span className="time-stamp">Son ölçüm: {lastTimeStr}</span>
          </div>
        </div>
      </section>

      {/* Middle Grid: Measurement History Line Chart & Voice Guide */}
      <section className="overview-middle-grid">
        {/* Line Chart Card */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title-group">
              <h3>Ölçüm Geçmişi</h3>
              <p>Günlük nabız eğilimi ve dalgalanma grafiği</p>
            </div>
            <div className="time-filter-pills">
              <button
                className={`filter-btn ${timeFilter === 'day' ? 'active' : ''}`}
                onClick={() => onChangeTimeFilter('day')}
              >
                Gün
              </button>
              <button
                className={`filter-btn ${timeFilter === 'week' ? 'active' : ''}`}
                onClick={() => onChangeTimeFilter('week')}
              >
                Hafta
              </button>
              <button
                className={`filter-btn ${timeFilter === 'month' ? 'active' : ''}`}
                onClick={() => onChangeTimeFilter('month')}
              >
                Ay
              </button>
            </div>
          </div>

          <div className="chart-canvas-area">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis domain={[40, 100]} stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px'
                  }}
                  formatter={(val) => [`${val} bpm`, 'Nabız']}
                />
                <Line
                  type="monotone"
                  dataKey="nabiz"
                  stroke="#0284c7"
                  strokeWidth={2.8}
                  dot={{ r: 4, fill: '#0284c7', strokeWidth: 2, stroke: '#ffffff' }}
                  activeDot={{ r: 6, fill: '#0369a1' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Voice Guide Card */}
        <div className="voice-guide-card">
          <div className="voice-card-top">
            <div className="speaker-bubble">
              <Volume2 size={28} />
            </div>
            <h3>Sesli Rehber</h3>
            <p className="voice-message-text">
              Ölçümünü kaydettim. İstersen sonucu sesli olarak dinleyebilirsin.
            </p>
          </div>

          <button className="voice-action-btn" onClick={onPlayVoice}>
            <Volume2 size={18} /> Sonucu Dinle
          </button>

          <div className="audio-waveform-bars">
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
            <div className="wave-bar"></div>
          </div>
        </div>
      </section>

      {/* Bottom Grid: H-bird Pocket & Paylaşım Durumu */}
      <section className="overview-bottom-grid">
        {/* Device Status Card */}
        <div className="status-summary-card">
          <div>
            <div className="status-card-header">
              <div className="status-header-icon">
                <Smartphone size={24} />
              </div>
              <div className="status-title-group">
                <h4>H-bird Pocket</h4>
                <span className={`conn-indicator ${deviceStatus?.connection_status === 'connected' ? '' : 'offline'}`}>
                  ● {deviceStatus?.connection_status === 'connected' ? 'Bağlı' : 'Bağlantı Kesildi'}
                </span>
              </div>
            </div>
            <p className="status-card-body">
              Cihazın bağlantısı aktif. Ölçümler sen başlattıkça kaydedilir.
              Pil seviyesi: %{deviceStatus?.battery_level ?? 87}.
            </p>
          </div>
          <button
            className="action-btn btn-outline"
            onClick={onNavigateDevice}
            style={{ width: 'fit-content' }}
          >
            3D Cihazı İncele & Test Et <ChevronRight size={14} />
          </button>
        </div>

        {/* Sharing Status Card */}
        <div className="status-summary-card">
          <div>
            <div className="status-card-header">
              <div className="status-header-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                <CheckCircle size={24} />
              </div>
              <div className="status-title-group">
                <h4>Paylaşım Durumu</h4>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Açık rızaya dayalı hasta erişim izinleri
                </span>
              </div>
            </div>

            <div className="sharing-rows-list">
              <div className="sharing-row-item" onClick={onNavigateSharing}>
                <div className="row-user-left">
                  <span>Aile gözlemcisi</span>
                </div>
                <div className={`share-status-tag ${familyPerm?.status === 'granted' ? 'granted' : 'revoked'}`}>
                  {familyPerm?.status === 'granted' ? (
                    <>
                      <CheckCircle size={14} /> Paylaşıldı
                    </>
                  ) : (
                    <>
                      ✕ İzin Kaldırıldı
                    </>
                  )}
                  <ChevronRight size={14} />
                </div>
              </div>

              <div className="sharing-row-item" onClick={onNavigateSharing}>
                <div className="row-user-left">
                  <span>Doktor</span>
                </div>
                <div className={`share-status-tag ${doctorPerm?.status === 'granted' ? 'granted' : 'revoked'}`}>
                  {doctorPerm?.status === 'granted' ? (
                    <>
                      <Clock size={14} /> Yetkili (İzin Aktif)
                    </>
                  ) : (
                    <>
                      ✕ İzin Kaldırıldı
                    </>
                  )}
                  <ChevronRight size={14} />
                </div>
              </div>
            </div>
          </div>
          <button
            className="action-btn btn-outline"
            onClick={onNavigateSharing}
            style={{ width: 'fit-content', marginTop: '12px' }}
          >
            İzinleri Yönet <ChevronRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
