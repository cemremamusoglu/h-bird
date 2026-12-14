import React, { useEffect, useRef } from 'react';
import { calculatePPGPoint } from '../simulation/sensorEngine';

/**
 * OLED Digital Display on H-bird Pocket Device
 * Styled to look like a crisp monochrome/bi-color medical OLED display.
 */
export default function OledScreen3D({
  isPoweredOn = true,
  isMeasuring = false,
  progress = 0,
  measurement = null,
  mode = 'normal',
  batteryLevel = 87,
  isConnected = true,
}) {
  const measuringCanvasRef = useRef(null);
  const resultsCanvasRef = useRef(null);

  // Normalize measurement keys — API returns snake_case, sensorEngine returns camelCase
  const hr = measurement
    ? (measurement.heart_rate ?? measurement.heartRate ?? 72)
    : 72;
  const spo2 = measurement
    ? (measurement.spo2 ?? 98)
    : 98;
  const temp = measurement
    ? (measurement.temperature ?? 36.4)
    : 36.4;

  // Draw PPG wave into a given canvas ref
  const drawPPG = (canvasRef, elapsed) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(14, 165, 233, 0.12)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 20) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 0; y < h; y += 12) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    if (mode === 'sensor_error') {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      for (let x = 0; x < w; x += 5) {
        ctx.lineTo(x, h / 2 + (Math.random() - 0.5) * 6);
      }
      ctx.stroke();
      return;
    }

    if (!isConnected) {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      return;
    }

    // Flowing PPG wave
    const bpm = isMeasuring ? 76 : hr;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#0284c7';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const t = elapsed - ((w - x) / w) * 2.5;
      const val = calculatePPGPoint(t, bpm);
      const y = h - 6 - val * (h - 14);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  // Animation loop — only runs when powered on
  useEffect(() => {
    if (!isPoweredOn) return;
    const startTime = Date.now();
    const animId = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (isMeasuring) {
        drawPPG(measuringCanvasRef, elapsed);
      } else {
        drawPPG(resultsCanvasRef, elapsed);
      }
    }, 40);
    return () => clearInterval(animId);
  }, [isPoweredOn, isMeasuring, measurement, mode, isConnected]);

  if (!isPoweredOn) {
    return (
      <div className="oled-container power-off">
        <div className="oled-glass-reflection"></div>
      </div>
    );
  }

  return (
    <div className={`oled-container power-on mode-${mode}`}>
      <div className="oled-glass-reflection"></div>

      {/* Top Status Bar */}
      <div className="oled-status-bar">
        <div className="status-left">
          <span className={`status-dot ${isConnected ? 'connected' : 'disconnected'}`}></span>
          <span className="device-brand-mini">H-bird</span>
        </div>
        <div className="status-right">
          <span className="battery-pct">{batteryLevel}%</span>
          <div className="battery-icon-mini">
            <div className="battery-fill" style={{ width: `${Math.max(10, batteryLevel)}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Display Body */}
      {mode === 'sensor_error' ? (
        <div className="oled-error-view">
          <div className="error-icon">⚠️</div>
          <div className="error-text">PARMAK TEMASI YOK</div>
          <div className="error-sub">Lütfen Tekrar Deneyin</div>
        </div>
      ) : mode === 'disconnected' || !isConnected ? (
        <div className="oled-error-view">
          <div className="error-icon">📡</div>
          <div className="error-text">BAĞLANTI KESİLDİ</div>
          <div className="error-sub">Tekrar Bağlanıyor...</div>
        </div>
      ) : isMeasuring ? (
        <div className="oled-measuring-view">
          <div className="measuring-header">
            <span className="pulse-heart-icon animated">❤️</span>
            <span className="measuring-text">ÖLÇÜLÜYOR...</span>
            <span className="measuring-pct">%{Math.round(progress)}</span>
          </div>

          <div className="oled-progress-track">
            <div className="oled-progress-bar" style={{ width: `${progress}%` }}></div>
          </div>

          <canvas ref={measuringCanvasRef} width={220} height={42} className="oled-ppg-canvas" />

          <div className="measuring-footer">Parmağınızı sabit tutun</div>
        </div>
      ) : (
        /* Results or Ready View */
        <div className="oled-results-view">
          <div className="metrics-row">
            {/* Heart Rate */}
            <div className="metric-box hr-box">
              <div className="metric-icon-label">
                <span className="heart-dot">❤️</span>
                <span className="metric-lbl">NABIZ</span>
              </div>
              <div className="metric-val-unit">
                <span className="metric-val">{hr}</span>
                <span className="metric-unit">bpm</span>
              </div>
            </div>

            {/* SpO2 */}
            <div className="metric-box spo2-box">
              <div className="metric-icon-label">
                <span className="o2-dot">💧</span>
                <span className="metric-lbl">SpO₂</span>
              </div>
              <div className="metric-val-unit">
                <span className="metric-val">%{spo2}</span>
              </div>
            </div>
          </div>

          {/* Real-time PPG wave */}
          <canvas ref={resultsCanvasRef} width={220} height={36} className="oled-ppg-canvas" />

          {/* Bottom row */}
          <div className="oled-bottom-row">
            <span className="temp-badge">Sıcaklık: {typeof temp === 'number' ? temp.toFixed(1) : temp} °C</span>
            <span className="mode-badge">
              {mode === 'attention' ? 'DİKKAT' : mode === 'critical' ? 'KRİTİK' : 'NORMAL'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
