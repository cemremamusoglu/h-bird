import React from 'react';
import { Play, Square, Eye, Power, Hand, Battery, Wifi, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';

export default function DeviceControls({
  isPoweredOn,
  onTogglePower,
  isMeasuring,
  onStartMeasurement,
  onStopMeasurement,
  isClipOpen,
  onToggleClip,
  isFingerInserted,
  onToggleFinger,
  viewPreset,
  onChangeViewPreset,
  simulationMode,
  onChangeSimulationMode,
  batteryLevel,
  onChangeBattery,
  isConnected,
  onToggleConnection,
  deterministic,
  onToggleDeterministic
}) {
  return (
    <div className="device-controls-card">
      <div className="controls-header">
        <div className="title-with-pill">
          <h3>H-bird Pocket Etkileşim & Kontrol Paneli</h3>
          <span className={`status-pill ${isConnected ? 'online' : 'offline'}`}>
            {isConnected ? '● BLE Aktif' : '○ Bağlantı Yok'}
          </span>
        </div>
        <p className="controls-subtitle">
          3D cihazı fare ile 360° döndürebilir, yakınlaştırabilir veya aşağıdaki kontrollerle mekanik ve sensör senaryolarını test edebilirsiniz.
        </p>
      </div>

      <div className="controls-grid">
        {/* 1. Camera Angle Presets */}
        <div className="control-section">
          <label className="section-label">
            <Eye size={16} /> 3D İnceleme Açıları
          </label>
          <div className="button-group-pills">
            <button
              className={`pill-btn ${viewPreset === 'isometric' ? 'active' : ''}`}
              onClick={() => onChangeViewPreset('isometric')}
            >
              İzometrik
            </button>
            <button
              className={`pill-btn ${viewPreset === 'front' ? 'active' : ''}`}
              onClick={() => onChangeViewPreset('front')}
            >
              Ön Bakış
            </button>
            <button
              className={`pill-btn ${viewPreset === 'side' ? 'active' : ''}`}
              onClick={() => onChangeViewPreset('side')}
            >
              Yan Profil
            </button>
            <button
              className={`pill-btn ${viewPreset === 'top' ? 'active' : ''}`}
              onClick={() => onChangeViewPreset('top')}
            >
              Üst Ekran
            </button>
          </div>
        </div>

        {/* 2. Device Mechanics */}
        <div className="control-section">
          <label className="section-label">
            <Hand size={16} /> Mekanik & Donanım Eylemleri
          </label>
          <div className="action-buttons-row">
            <button
              className={`action-btn ${isClipOpen ? 'btn-warning' : 'btn-outline'}`}
              onClick={onToggleClip}
            >
              {isClipOpen ? '🤏 Mandalı Kapat' : '🤏 Mandalı Aç'}
            </button>

            <button
              className={`action-btn ${isFingerInserted ? 'btn-success' : 'btn-outline'}`}
              onClick={onToggleFinger}
            >
              {isFingerInserted ? '👆 Parmağı Çıkar' : '👆 Parmak Yerleştir'}
            </button>

            <button
              className={`action-btn ${isPoweredOn ? 'btn-danger-outline' : 'btn-primary'}`}
              onClick={onTogglePower}
            >
              <Power size={15} />
              {isPoweredOn ? 'Cihazı Kapat' : 'Cihazı Aç'}
            </button>
          </div>
        </div>

        {/* 3. Measurement Trigger */}
        <div className="control-section highlight-box">
          <label className="section-label">
            <Play size={16} /> Ölçüm Döngüsü (Fiziksel Buton Eşdeğeri)
          </label>
          <div className="measurement-trigger-row">
            {isMeasuring ? (
              <button className="primary-action-btn measuring" onClick={onStopMeasurement}>
                <Square size={18} /> Ölçümü İptal Et
              </button>
            ) : (
              <button
                className="primary-action-btn"
                onClick={onStartMeasurement}
                disabled={!isPoweredOn}
              >
                <Play size={18} /> Mavi Butona Bas (Ölçümü Başlat)
              </button>
            )}
            <span className="trigger-hint">
              {isMeasuring
                ? 'Optik sensör ve sıcaklık döngüsü çalışıyor...'
                : '3D model üzerindeki mavi butona da doğrudan tıklayabilirsiniz.'}
            </span>
          </div>
        </div>

        {/* 4. Simulation Scenario Selector */}
        <div className="control-section">
          <label className="section-label">
            <AlertTriangle size={16} /> Simülasyon Senaryosu (Rapor ve Eğitmen Gösterimi)
          </label>
          <div className="scenario-selector-grid">
            <button
              className={`scenario-card ${simulationMode === 'normal' ? 'selected normal' : ''}`}
              onClick={() => onChangeSimulationMode('normal')}
            >
              <div className="sc-header">
                <span className="sc-badge normal">Normal</span>
                <span className="sc-val">72 bpm • %98</span>
              </div>
              <div className="sc-desc">Rutin fizyolojik aralıkta yavaşça dalgalanan stabil ölçüm.</div>
            </button>

            <button
              className={`scenario-card ${simulationMode === 'attention' ? 'selected attention' : ''}`}
              onClick={() => onChangeSimulationMode('attention')}
            >
              <div className="sc-header">
                <span className="sc-badge attention">Dikkat</span>
                <span className="sc-val">104 bpm • %94</span>
              </div>
              <div className="sc-desc">Takip kuralını tetikleyen sınır değerler ve hekim uyarısı.</div>
            </button>

            <button
              className={`scenario-card ${simulationMode === 'critical' ? 'selected critical' : ''}`}
              onClick={() => onChangeSimulationMode('critical')}
            >
              <div className="sc-header">
                <span className="sc-badge critical">Kritik</span>
                <span className="sc-val">138 bpm • %89</span>
              </div>
              <div className="sc-desc">Ciddi hipoksi ve taşikardi acil alarm senaryosu.</div>
            </button>

            <button
              className={`scenario-card ${simulationMode === 'sensor_error' ? 'selected error' : ''}`}
              onClick={() => onChangeSimulationMode('sensor_error')}
            >
              <div className="sc-header">
                <span className="sc-badge error">Sensör Hatası</span>
                <span className="sc-val">Temas Yok</span>
              </div>
              <div className="sc-desc">Parmak çıkması veya hareket gürültüsü hata simülasyonu.</div>
            </button>

            <button
              className={`scenario-card ${simulationMode === 'disconnected' ? 'selected disconnected' : ''}`}
              onClick={() => onChangeSimulationMode('disconnected')}
            >
              <div className="sc-header">
                <span className="sc-badge disconnected">Kopma</span>
                <span className="sc-val">Bağlantı Yok</span>
              </div>
              <div className="sc-desc">Cihaz-web haberleşme kopması ve yeniden bağlanma testi.</div>
            </button>
          </div>
        </div>

        {/* 5. Telemetry & Presentation Deterministic Toggle */}
        <div className="control-section footer-controls">
          <div className="telemetry-item">
            <span className="tel-label"><Battery size={15} /> Pil Seviyesi:</span>
            <input
              type="range"
              min="5"
              max="100"
              value={batteryLevel}
              onChange={(e) => onChangeBattery(Number(e.target.value))}
              className="battery-slider"
            />
            <span className="tel-val">%{batteryLevel}</span>
          </div>

          <div className="telemetry-item">
            <span className="tel-label"><Wifi size={15} /> BLE Durumu:</span>
            <button
              className={`toggle-link ${isConnected ? 'connected' : 'disconnected'}`}
              onClick={onToggleConnection}
            >
              {isConnected ? 'Bağlantıyı Kes' : 'Yeniden Bağlan'}
            </button>
          </div>

          <div className="telemetry-item">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={deterministic}
                onChange={onToggleDeterministic}
              />
              <span>Eğitmen Sunum Modu (Tekrarlanabilir Sabit Değerler)</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
