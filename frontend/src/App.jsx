import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import InstructorDemoBar, { DEMO_STEPS } from './components/InstructorDemoBar';
import ManualBloodPressureModal from './components/ManualBloodPressureModal';

import Overview from './pages/Overview';
import MyDevice from './pages/MyDevice';
import MeasurementHistory from './pages/MeasurementHistory';
import AccessControl from './pages/AccessControl';
import DoctorPanel from './pages/DoctorPanel';
import FamilyPanel from './pages/FamilyPanel';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import Documentation from './pages/Documentation';

import { generateMeasurement, SIMULATION_MODES } from './simulation/sensorEngine';
import { speakPhrase, stopSpeaking, PHRASES } from './simulation/voicePhrases';

export default function App() {
  // App Navigation & User State
  const [activePage, setActivePage] = useState('overview');
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Data State from SQLite Backend
  const [latestMeasurement, setLatestMeasurement] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [timeFilter, setTimeFilter] = useState('day');
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [monitoringRules, setMonitoringRules] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [reminders, setReminders] = useState([]);

  // 3D Device Simulation State
  const [isPoweredOn, setIsPoweredOn] = useState(true);
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [measurementProgress, setMeasurementProgress] = useState(0);
  const [simulationMode, setSimulationMode] = useState('normal');
  const [batteryLevel, setBatteryLevel] = useState(87);
  const [isConnected, setIsConnected] = useState(true);
  const [isClipOpen, setIsClipOpen] = useState(false);
  const [isFingerInserted, setIsFingerInserted] = useState(true);
  const [viewPreset, setViewPreset] = useState('isometric');
  const [deterministic, setDeterministic] = useState(true);

  // Accessibility State
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceRate, setVoiceRate] = useState(0.95);
  const [highContrast, setHighContrast] = useState(false);
  const [largeText, setLargeText] = useState(false);

  // Instructor Demo Tour State
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  // Modals
  const [isManualBpOpen, setIsManualBpOpen] = useState(false);

  const measureIntervalRef = useRef(null);

  // Apply high contrast / large text classes to body
  useEffect(() => {
    if (highContrast) document.body.classList.add('high-contrast');
    else document.body.classList.remove('high-contrast');

    if (largeText) document.body.classList.add('large-text');
    else document.body.classList.remove('large-text');
  }, [highContrast, largeText]);

  // Initial Data Fetching from Backend
  const refreshAllData = async () => {
    try {
      const [uRes, mRes, lRes, dRes, pRes, rRes, nRes, aRes, remRes] = await Promise.all([
        fetch('/api/auth/users').then((r) => r.json()),
        fetch(`/api/measurements?range=${timeFilter}`).then((r) => r.json()),
        fetch('/api/measurements/latest').then((r) => r.json()),
        fetch('/api/device/status').then((r) => r.json()),
        fetch('/api/permissions').then((r) => r.json()),
        fetch('/api/rules').then((r) => r.json()),
        fetch('/api/notifications').then((r) => r.json()),
        fetch('/api/demo/audit').then((r) => r.json()),
        fetch('/api/reminders').then((r) => r.json())
      ]);

      if (uRes.success) {
        setUsers(uRes.users);
      }
      setHistoricalData(mRes.success ? mRes.measurements : []);
      setLatestMeasurement(lRes.success ? lRes.latest : null);
      if (dRes.success) {
        setDeviceStatus(dRes.device);
        setBatteryLevel(dRes.device.battery_level);
        setIsConnected(dRes.device.connection_status === 'connected');
      }
      if (pRes.success) setPermissions(pRes.permissions);
      setMonitoringRules(rRes.success ? rRes.rules : []);
      setNotifications(nRes.success ? nRes.notifications : []);
      if (aRes.success) setAuditLogs(aRes.logs);
      if (remRes.success) setReminders(remRes.reminders);
    } catch (err) {
      console.error('[App] Failed to fetch initial state:', err);
    }
  };

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.success) setCurrentUser(data.user); })
      .catch(() => setLoginError('Sunucuya bağlanılamadı.'))
      .finally(() => setSessionLoading(false));
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    refreshAllData();
    const timer = setInterval(refreshAllData, 5000);
    return () => clearInterval(timer);
  }, [timeFilter, currentUser]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoginError('');
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password }) });
      const data = await response.json();
      if (!response.ok) return setLoginError(data.message || 'Giriş yapılamadı.');
      setPassword('');
      setCurrentUser(data.user);
    } catch { setLoginError('Sunucuya bağlanılamadı.'); }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setCurrentUser(null);
    setUsers([]); setHistoricalData([]); setLatestMeasurement(null); setPermissions([]);
    setMonitoringRules([]); setNotifications([]); setAuditLogs([]); setReminders([]);
    setActivePage('overview'); setIsTourActive(false);
  };

  // Handle Measurement Cycle (Synchronized Device to Web)
  const handleStartMeasurement = () => {
    if (!isPoweredOn) {
      speakPhrase('Lütfen önce cihazı açınız.', voiceEnabled, { rate: voiceRate });
      return;
    }

    if (!isConnected) {
      speakPhrase(PHRASES.DISCONNECTED, voiceEnabled, { rate: voiceRate });
      return;
    }

    if (!isFingerInserted || simulationMode === SIMULATION_MODES.SENSOR_ERROR) {
      speakPhrase(PHRASES.SENSOR_ERROR, voiceEnabled, { rate: voiceRate });
      setSimulationMode('sensor_error');
      setTimeout(() => setSimulationMode('normal'), 4000);
      return;
    }

    speakPhrase(PHRASES.MEASUREMENT_STARTED, voiceEnabled, { rate: voiceRate });
    setIsMeasuring(true);
    setMeasurementProgress(0);

    const startTime = Date.now();
    const duration = 3800; // 3.8s realistic measurement cycle

    if (measureIntervalRef.current) clearInterval(measureIntervalRef.current);

    measureIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setMeasurementProgress(pct);

      if (pct >= 100) {
        clearInterval(measureIntervalRef.current);
        finishMeasurement();
      }
    }, 60);
  };

  const finishMeasurement = async () => {
    setIsMeasuring(false);
    setMeasurementProgress(100);

    // Generate simulated vital reading from engine
    const simResult = generateMeasurement(simulationMode, deterministic);

    if (!simResult.isValid) {
      speakPhrase(simResult.error, voiceEnabled, { rate: voiceRate });
      return;
    }

    try {
      // POST to backend SQLite API
      const res = await fetch('/api/measurements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: 1,
          device_id: 1,
          heart_rate: simResult.heartRate,
          spo2: simResult.spo2,
          temperature: simResult.temperature,
          systolic_bp: simResult.systolicBp,
          diastolic_bp: simResult.diastolicBp,
          source_type: 'hbird_pocket',
          simulation_mode: simResult.mode,
          is_valid: 1,
          note: simResult.clinicalNote
        })
      });

      const data = await res.json();
      if (data.success) {
        setLatestMeasurement(data.measurement);
        setHistoricalData((prev) => [data.measurement, ...prev]);

        // Voice output announcement
        const phrase = PHRASES.MEASUREMENT_COMPLETED(
          simResult.heartRate,
          simResult.spo2,
          simResult.temperature
        );
        speakPhrase(phrase, voiceEnabled, { rate: voiceRate });

        // If rules triggered alerts, sound extra voice alert
        if (data.triggeredAlerts && data.triggeredAlerts.length > 0) {
          setTimeout(() => {
            speakPhrase(PHRASES.ATTENTION_ALERT, voiceEnabled, { rate: voiceRate });
          }, 4500);
        } else if (simResult.mode === 'normal') {
          // Play celebration confetti for successful normal checkup
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.8 } });
        }

        // Refresh notifications & device status
        fetch('/api/notifications')
          .then((r) => r.json())
          .then((nd) => { if (nd.success) setNotifications(nd.notifications); });

        fetch('/api/device/status')
          .then((r) => r.json())
          .then((dd) => { if (dd.success) setDeviceStatus(dd.device); });
      }
    } catch (err) {
      console.error('[Measurement] API Post failed:', err);
    }
  };

  const handleStopMeasurement = () => {
    if (measureIntervalRef.current) clearInterval(measureIntervalRef.current);
    setIsMeasuring(false);
    setMeasurementProgress(0);
    stopSpeaking();
  };

  // Manual Blood Pressure Submission Handler
  const handleManualBpSubmit = async (bpData) => {
    try {
      const res = await fetch('/api/measurements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: 1,
          systolic_bp: bpData.systolic_bp,
          diastolic_bp: bpData.diastolic_bp,
          source_type: 'manual_entry',
          simulation_mode: 'manual',
          note: bpData.note
        })
      });
      const data = await res.json();
      if (data.success) {
        refreshAllData();
        speakPhrase(`Tansiyon kaydı eklendi. ${bpData.systolic_bp} e ${bpData.diastolic_bp} milimetre cıva.`, voiceEnabled, { rate: voiceRate });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Permission Toggle Handler
  const handleTogglePermission = async (granteeUserId, newStatus) => {
    try {
      const res = await fetch('/api/permissions/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: 1,
          granteeUserId,
          newStatus
        })
      });
      const data = await res.json();
      if (data.success) {
        setPermissions((prev) =>
          prev.map((p) => (p.grantee_user_id === granteeUserId ? { ...p, status: newStatus } : p))
        );
        speakPhrase(
          newStatus === 'granted' ? PHRASES.PERMISSION_GRANTED : PHRASES.PERMISSION_REVOKED,
          voiceEnabled,
          { rate: voiceRate }
        );
        // Refresh audit logs
        fetch('/api/demo/audit')
          .then((r) => r.json())
          .then((a) => { if (a.success) setAuditLogs(a.logs); });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Doctor Rule CRUD
  const handleAddRule = async (ruleData) => {
    try {
      const res = await fetch('/api/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ruleData)
      });
      const data = await res.json();
      if (data.success) {
        fetch('/api/rules')
          .then((r) => r.json())
          .then((rd) => { if (rd.success) setMonitoringRules(rd.rules); });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleRule = async (ruleId, isActive) => {
    try {
      await fetch(`/api/rules/${ruleId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: isActive })
      });
      setMonitoringRules((prev) =>
        prev.map((r) => (r.id === ruleId ? { ...r, is_active: isActive } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      await fetch(`/api/rules/${ruleId}`, { method: 'DELETE' });
      setMonitoringRules((prev) => prev.filter((r) => r.id !== ruleId));
    } catch (err) {
      console.error(err);
    }
  };

  // Notifications read
  const handleMarkAsRead = async (id) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?.id || 1 })
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error(err);
    }
  };

  // Reminders Toggle / Add
  const handleToggleReminder = async (id, isActive) => {
    try {
      await fetch(`/api/reminders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: isActive })
      });
      setReminders((prev) =>
        prev.map((r) => (r.id === id ? { ...r, is_active: isActive } : r))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddReminder = async (remData) => {
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(remData)
      });
      const data = await res.json();
      if (data.success) {
        fetch('/api/reminders')
          .then((r) => r.json())
          .then((rd) => { if (rd.success) setReminders(rd.reminders); });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reset Demo to Initial State
  const handleResetDemo = async () => {
    try {
      const res = await fetch('/api/demo/reset', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        refreshAllData();
        setSimulationMode('normal');
        setIsClipOpen(false);
        setIsFingerInserted(true);
        setViewPreset('isometric');
        setTourStepIndex(0);
        speakPhrase('Demo verileri ve izinler başarıyla başlangıç durumuna sıfırlandı.', voiceEnabled, { rate: voiceRate });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Instructor Walkthrough Step Handler
  const handleNextTourStep = () => {
    const nextIdx = Math.min(DEMO_STEPS.length - 1, tourStepIndex + 1);
    setTourStepIndex(nextIdx);
    executeTourStep(nextIdx);
  };

  const handlePrevTourStep = () => {
    const prevIdx = Math.max(0, tourStepIndex - 1);
    setTourStepIndex(prevIdx);
    executeTourStep(prevIdx);
  };

  const executeTourStep = (stepIdx) => {
    const target = DEMO_STEPS[stepIdx];
    if (!target) return;

    if (target.targetPage) setActivePage(target.targetPage);

    if (target.action === 'view_preset') {
      setViewPreset('side');
    } else if (target.action === 'open_clip') {
      setIsClipOpen(true);
    } else if (target.action === 'insert_finger') {
      setIsClipOpen(false);
      setIsFingerInserted(true);
    } else if (target.action === 'power_on') {
      setIsPoweredOn(true);
    } else if (target.action === 'start_measurement') {
      handleStartMeasurement();
    } else if (target.action === 'set_attention') {
      setSimulationMode('attention');
      handleStartMeasurement();
    } else if (target.action === 'switch_doctor') {
      speakPhrase('Hekim görünümü için çıkış yapıp hekim hesabıyla giriş yapınız.', voiceEnabled, { rate: voiceRate });
    } else if (target.action === 'revoke_demo') {
      const docPerm = permissions.find((p) => p.role === 'doctor');
      if (currentUser?.role === 'patient' && docPerm) handleTogglePermission(docPerm.grantee_user_id, 'revoked');
    }
  };

  // Active Role Determinations
  const isDoctorRole = currentUser?.role === 'doctor';
  const isFamilyRole = currentUser?.role === 'family';

  const doctorPerm = permissions.find((p) => p.role === 'doctor');
  const familyPerm = permissions.find((p) => p.role === 'family');

  const unreadNotifsCount = notifications.filter((n) => !n.is_read).length;

  if (sessionLoading) return <div className="page-container">Oturum kontrol ediliyor...</div>;
  if (!currentUser) return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#eef7fa', padding: 20 }}>
      <form onSubmit={handleLogin} style={{ width: '100%', maxWidth: 400, background: 'white', padding: 32, borderRadius: 18, boxShadow: '0 8px 28px #12304a1a' }}>
        <h1 style={{ color: '#12304a', marginBottom: 8 }}>H-bird</h1>
        <p style={{ marginBottom: 20 }}>Demo hesabınızla giriş yapın</p>
        <label htmlFor="username">Kullanıcı adı</label>
        <input id="username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} required style={{ display: 'block', width: '100%', padding: 10, margin: '6px 0 14px' }} />
        <label htmlFor="password">Şifre</label>
        <input id="password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required style={{ display: 'block', width: '100%', padding: 10, margin: '6px 0 14px' }} />
        {loginError && <p role="alert" style={{ color: '#b91c1c', marginBottom: 12 }}>{loginError}</p>}
        <button className="action-btn btn-primary" type="submit">Giriş Yap</button>
        <p style={{ marginTop: 18, color: '#64748b', fontSize: 12 }}>Demo hesapları: fatih, dr_demir, ayse_aile. Demo şifresi: demo123.</p>
      </form>
    </main>
  );

  return (
    <div className="app-container">
      {/* Left Navigation Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        unreadCount={unreadNotifsCount}
        onStartDemoTour={() => {
          setIsTourActive(true);
          setTourStepIndex(0);
          executeTourStep(0);
        }}
      />

      <div className="main-wrapper">
        {/* Top Header */}
        <Header
          currentUser={currentUser}
          users={users}
          onSwitchUser={handleLogout}
          unreadCount={unreadNotifsCount}
          onNavigateNotifications={() => setActivePage('notifications')}
          voiceEnabled={voiceEnabled}
          onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
          highContrast={highContrast}
          onToggleHighContrast={() => setHighContrast(!highContrast)}
        />

        {/* Instructor Guided Walkthrough Banner */}
        {isTourActive && (
          <div style={{ padding: '16px 32px 0 32px' }}>
            <InstructorDemoBar
              currentStepIndex={tourStepIndex}
              onNextStep={handleNextTourStep}
              onPrevStep={handlePrevTourStep}
              onResetDemo={handleResetDemo}
              onCloseTour={() => setIsTourActive(false)}
            />
          </div>
        )}

        {/* Page Content Rendering based on Role & Active Navigation */}
        <main>
          {/* If logged in as Doctor and navigating to sharing/monitoring */}
          {isDoctorRole ? (
            <DoctorPanel
              patient={users.find((u) => u.role === 'patient')}
              measurements={historicalData}
              rules={monitoringRules}
              onAddRule={handleAddRule}
              onToggleRule={handleToggleRule}
              onDeleteRule={handleDeleteRule}
              isPermissionGranted={doctorPerm?.status === 'granted'}
              onSwitchBackToPatient={handleLogout}
            />
          ) : isFamilyRole ? (
            <FamilyPanel
              latestMeasurement={latestMeasurement}
              deviceStatus={deviceStatus}
              isPermissionGranted={familyPerm?.status === 'granted'}
              onSwitchBackToPatient={handleLogout}
            />
          ) : (
            /* Normal Patient Views */
            <>
              {activePage === 'overview' && (
                <Overview
                  latestMeasurement={latestMeasurement}
                  historicalData={historicalData}
                  timeFilter={timeFilter}
                  onChangeTimeFilter={setTimeFilter}
                  deviceStatus={deviceStatus}
                  permissions={permissions}
                  onPlayVoice={() => {
                    const phrase = latestMeasurement
                      ? PHRASES.MEASUREMENT_COMPLETED(latestMeasurement.heart_rate, latestMeasurement.spo2, latestMeasurement.temperature)
                      : 'Henüz ölçüm sonucu bulunamadı.';
                    speakPhrase(phrase, voiceEnabled, { rate: voiceRate });
                  }}
                  onNavigateDevice={() => setActivePage('device')}
                  onNavigateSharing={() => setActivePage('sharing')}
                  onOpenManualBp={() => setIsManualBpOpen(true)}
                />
              )}

              {activePage === 'device' && (
                <MyDevice
                  isPoweredOn={isPoweredOn}
                  onTogglePower={() => setIsPoweredOn(!isPoweredOn)}
                  isMeasuring={isMeasuring}
                  measurementProgress={measurementProgress}
                  latestMeasurement={latestMeasurement}
                  onStartMeasurement={handleStartMeasurement}
                  onStopMeasurement={handleStopMeasurement}
                  isClipOpen={isClipOpen}
                  onToggleClip={() => setIsClipOpen(!isClipOpen)}
                  isFingerInserted={isFingerInserted}
                  onToggleFinger={() => setIsFingerInserted(!isFingerInserted)}
                  viewPreset={viewPreset}
                  onChangeViewPreset={setViewPreset}
                  simulationMode={simulationMode}
                  onChangeSimulationMode={setSimulationMode}
                  batteryLevel={batteryLevel}
                  onChangeBattery={setBatteryLevel}
                  isConnected={isConnected}
                  onToggleConnection={() => setIsConnected(!isConnected)}
                  deterministic={deterministic}
                  onToggleDeterministic={() => setDeterministic(!deterministic)}
                  deviceStatus={deviceStatus}
                />
              )}

              {activePage === 'history' && (
                <MeasurementHistory
                  measurements={historicalData}
                  range={timeFilter}
                  onChangeRange={setTimeFilter}
                  onOpenManualBp={() => setIsManualBpOpen(true)}
                />
              )}

              {activePage === 'sharing' && (
                <AccessControl
                  permissions={permissions}
                  onTogglePermission={handleTogglePermission}
                  onSwitchUser={handleLogout}
                  users={users}
                  auditLogs={auditLogs}
                />
              )}

              {activePage === 'notifications' && (
                <Notifications
                  notifications={notifications}
                  onMarkAsRead={handleMarkAsRead}
                  onMarkAllAsRead={handleMarkAllAsRead}
                />
              )}

              {activePage === 'settings' && (
                <Settings
                  currentUser={currentUser}
                  voiceEnabled={voiceEnabled}
                  onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
                  voiceRate={voiceRate}
                  onChangeVoiceRate={setVoiceRate}
                  highContrast={highContrast}
                  onToggleHighContrast={() => setHighContrast(!highContrast)}
                  largeText={largeText}
                  onToggleLargeText={() => setLargeText(!largeText)}
                  reminders={reminders}
                  onToggleReminder={handleToggleReminder}
                  onAddReminder={handleAddReminder}
                  onResetDemo={handleResetDemo}
                />
              )}

              {activePage === 'docs' && <Documentation />}
            </>
          )}
        </main>
      </div>

      {/* Manual Blood Pressure Modal */}
      <ManualBloodPressureModal
        isOpen={isManualBpOpen}
        onClose={() => setIsManualBpOpen(false)}
        onSubmit={handleManualBpSubmit}
      />
    </div>
  );
}
