/**
 * H-bird Virtual Medical Sensor Engine
 * 
 * Generates physiologically plausible simulated vital signs for pulse oximeter simulation.
 * DISCLAIMER: Bu veriler simülasyon ve üniversite mühendislik prototipi amaçlıdır.
 * Gerçek klinik teşhis veya tıbbi doğruluk iddiası taşımaz.
 */

export const SIMULATION_MODES = {
  NORMAL: 'normal',
  ATTENTION: 'attention',
  CRITICAL: 'critical',
  SENSOR_ERROR: 'sensor_error',
  DISCONNECTED: 'disconnected'
};

export const DETERMINISTIC_PRESETS = {
  normal: {
    heartRate: 72,
    spo2: 98.0,
    temperature: 36.4,
    systolicBp: 120,
    diastolicBp: 80,
    status: 'NORMAL',
    message: 'Ölçüm değerleri normal fizyolojik aralıktadır.'
  },
  attention: {
    heartRate: 104,
    spo2: 94.0,
    temperature: 37.9,
    systolicBp: 135,
    diastolicBp: 88,
    status: 'ATTENTION',
    message: 'Hafif taşikardi ve subfebril sıcaklık tespit edildi. Takip önerilir.'
  },
  critical: {
    heartRate: 138,
    spo2: 89.0,
    temperature: 39.1,
    systolicBp: 155,
    diastolicBp: 98,
    status: 'CRITICAL',
    message: 'Ciddi hipoksi ve yüksek ateş uyarısı! Acil doktor bildirimi tetiklendi.'
  },
  sensor_error: {
    heartRate: 0,
    spo2: 0,
    temperature: 0,
    systolicBp: null,
    diastolicBp: null,
    status: 'SENSOR_ERROR',
    message: 'Parmak sensör temas hatası veya hareket paraziti tespit edildi.'
  },
  disconnected: {
    heartRate: null,
    spo2: null,
    temperature: null,
    systolicBp: null,
    diastolicBp: null,
    status: 'DISCONNECTED',
    message: 'Cihaz ile sunucu arasındaki BLE/Wi-Fi veri akışı koptu.'
  }
};

/**
 * Generate simulated measurement
 * @param {string} mode - Simulation mode ('normal', 'attention', 'critical', 'sensor_error', 'disconnected')
 * @param {boolean} deterministic - Whether to use deterministic values for repeatable presentation
 */
export function generateMeasurement(mode = 'normal', deterministic = true) {
  if (mode === SIMULATION_MODES.DISCONNECTED) {
    return {
      isValid: false,
      mode: 'disconnected',
      error: 'Cihaz bağlantısı koptu. Sunucuya veri aktarılamıyor.',
      timestamp: new Date().toISOString()
    };
  }

  if (mode === SIMULATION_MODES.SENSOR_ERROR) {
    return {
      isValid: false,
      mode: 'sensor_error',
      error: 'PARMAK BULUNAMADI: Lütfen parmağınızı cihaza tam yerleştirip sabit tutunuz.',
      timestamp: new Date().toISOString()
    };
  }

  if (deterministic) {
    const preset = DETERMINISTIC_PRESETS[mode] || DETERMINISTIC_PRESETS.normal;
    return {
      isValid: true,
      mode,
      heartRate: preset.heartRate,
      spo2: preset.spo2,
      temperature: preset.temperature,
      systolicBp: preset.systolicBp,
      diastolicBp: preset.diastolicBp,
      status: preset.status,
      clinicalNote: preset.message,
      isDeterministic: true,
      timestamp: new Date().toISOString()
    };
  }

  // Plausible randomized variations around physiologic bounds
  let hr, spo2, temp;
  if (mode === SIMULATION_MODES.ATTENTION) {
    hr = Math.round(98 + Math.random() * 12);
    spo2 = +(93.0 + Math.random() * 1.5).toFixed(1);
    temp = +(37.7 + Math.random() * 0.6).toFixed(1);
  } else if (mode === SIMULATION_MODES.CRITICAL) {
    hr = Math.round(132 + Math.random() * 14);
    spo2 = +(87.0 + Math.random() * 3.5).toFixed(1);
    temp = +(38.7 + Math.random() * 0.8).toFixed(1);
  } else {
    // Normal
    hr = Math.round(68 + Math.random() * 8);
    spo2 = +(97.2 + Math.random() * 1.8).toFixed(1);
    temp = +(36.2 + Math.random() * 0.4).toFixed(1);
  }

  return {
    isValid: true,
    mode,
    heartRate: hr,
    spo2: spo2,
    temperature: temp,
    systolicBp: 120,
    diastolicBp: 80,
    status: mode.toUpperCase(),
    clinicalNote: 'Otomatik sensör simülasyonu üretimi.',
    isDeterministic: false,
    timestamp: new Date().toISOString()
  };
}

/**
 * Generate synthetic Photoplethysmogram (PPG) pulse curve for real-time OLED & graph rendering
 * @param {number} t - Time in seconds
 * @param {number} bpm - Heart rate beats per minute
 */
export function calculatePPGPoint(t, bpm = 72) {
  const period = 60 / bpm;
  const phase = (t % period) / period; // 0 to 1

  // PPG model: Systolic peak followed by dicrotic notch
  if (phase < 0.25) {
    // Sharp upstroke (anacrotic limb)
    return Math.sin((phase / 0.25) * (Math.PI / 2));
  } else if (phase < 0.4) {
    // Systolic decline to dicrotic notch
    const p = (phase - 0.25) / 0.15;
    return 1.0 - 0.55 * Math.sin(p * Math.PI);
  } else if (phase < 0.55) {
    // Dicrotic wave peak
    const p = (phase - 0.4) / 0.15;
    return 0.45 + 0.2 * Math.sin(p * Math.PI);
  } else {
    // Diastolic runoff exponential decay
    const p = (phase - 0.55) / 0.45;
    return 0.45 * Math.exp(-3.5 * p);
  }
}
