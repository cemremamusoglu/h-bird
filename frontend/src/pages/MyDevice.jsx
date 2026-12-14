import React from 'react';
import HbirdPocket3DCanvas from '../device/HbirdPocket3D';
import DeviceControls from '../device/DeviceControls';
import { Cpu, ShieldCheck, Radio, BatteryCharging } from 'lucide-react';

export default function MyDevice({
  isPoweredOn,
  onTogglePower,
  isMeasuring,
  measurementProgress,
  latestMeasurement,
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
  onToggleDeterministic,
  deviceStatus
}) {
  return (
    <div className="page-container">
      <div className="device-page-layout">
        {/* Left Side: Interactive 3D Canvas */}
        <div className="canvas-wrapper-card">
          <div className="canvas-badge-overlay">
            H-bird Pocket • 3D İnteraktif Simülatör
          </div>

          <div className="canvas-hint-overlay">
            🖱️ Sol tık ile döndür • Sağ tık ile kaydır • Tekerlek ile yakınlaştır
          </div>

          <HbirdPocket3DCanvas
            isPoweredOn={isPoweredOn}
            isMeasuring={isMeasuring}
            measurementProgress={measurementProgress}
            latestMeasurement={latestMeasurement}
            simulationMode={simulationMode}
            batteryLevel={batteryLevel}
            isConnected={isConnected}
            isClipOpen={isClipOpen}
            isFingerInserted={isFingerInserted}
            viewPreset={viewPreset}
            onButtonClick={() => {
              if (isMeasuring) onStopMeasurement();
              else onStartMeasurement();
            }}
          />

          {/* Device Telemetry Ribbon */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            padding: '12px 18px',
            background: 'var(--bg-card)',
            borderTop: '1px solid var(--border-color)',
            fontSize: '11px',
            color: 'var(--text-muted)'
          }}>
            <div>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>Seri No:</span>
              <span style={{ fontFamily: 'var(--font-mono)' }}>{deviceStatus?.device_serial || 'HBP-2026-TR'}</span>
            </div>
            <div>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>Yazılım Sürümü:</span>
              <span>{deviceStatus?.firmware_version || 'v1.0.4-edu'}</span>
            </div>
            <div>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>Optik Modül:</span>
              <span style={{ color: '#10b981' }}>PPG Çift Dalga Boyu (660/905nm)</span>
            </div>
            <div>
              <span style={{ fontWeight: 700, color: 'var(--text-main)', display: 'block' }}>Termal Sensör:</span>
              <span style={{ color: '#f59e0b' }}>Yüzey NTC Prob (Kalibre)</span>
            </div>
          </div>
        </div>

        {/* Right Side: Device Interaction Deck */}
        <DeviceControls
          isPoweredOn={isPoweredOn}
          onTogglePower={onTogglePower}
          isMeasuring={isMeasuring}
          onStartMeasurement={onStartMeasurement}
          onStopMeasurement={onStopMeasurement}
          isClipOpen={isClipOpen}
          onToggleClip={onToggleClip}
          isFingerInserted={isFingerInserted}
          onToggleFinger={onToggleFinger}
          viewPreset={viewPreset}
          onChangeViewPreset={onChangeViewPreset}
          simulationMode={simulationMode}
          onChangeSimulationMode={onChangeSimulationMode}
          batteryLevel={batteryLevel}
          onChangeBattery={onChangeBattery}
          isConnected={isConnected}
          onToggleConnection={onToggleConnection}
          deterministic={deterministic}
          onToggleDeterministic={onToggleDeterministic}
        />
      </div>
    </div>
  );
}
