/**
 * Web Speech API Voice Guidance & Accessibility Helper
 */

export const PHRASES = {
  WELCOME: 'H-bird cihazına hoş geldiniz.',
  READY_PROMPT: 'Ölçümü başlatmak için düğmeye basınız.',
  MEASUREMENT_STARTED: 'Ölçüm başlatıldı. Lütfen parmağınızı sabit tutunuz.',
  MEASUREMENT_COMPLETED: (hr, spo2, temp) => 
    `Ölçüm tamamlandı. Nabız ${hr} atım, oksijen yüzde ${spo2}, sıcaklık ${temp} derece.`,
  ATTENTION_ALERT: 'Dikkat: Ölçüm değerleriniz hekiminizin belirlediği takip eşiklerinin üzerindedir.',
  CRITICAL_ALERT: 'Kritik uyarı! Ölçülen oksijen veya nabız düzeyi riskli aralıkta. Lütfen doktorunuza veya acil servise danışınız.',
  SENSOR_ERROR: 'Parmak algılanamadı. Lütfen ölçümü tekrar deneyiniz.',
  DISCONNECTED: 'Cihaz bağlantısı kesildi.',
  PERMISSION_REVOKED: 'Paylaşım izni kaldırıldı.',
  PERMISSION_GRANTED: 'Paylaşım izni onaylandı.'
};

let currentUtterance = null;

export function speakPhrase(text, enabled = true, options = {}) {
  if (!enabled || !window.speechSynthesis) {
    console.log('[VoiceGuide (Muted/Disabled)]:', text);
    return;
  }

  try {
    window.speechSynthesis.cancel(); // Stop prior speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = options.lang || 'tr-TR';
    utterance.rate = options.rate || 0.95; // Slightly slower for elderly accessibility
    utterance.pitch = options.pitch || 1.0;
    utterance.volume = options.volume !== undefined ? options.volume : 1.0;

    // Try to find a Turkish voice
    const voices = window.speechSynthesis.getVoices();
    const trVoice = voices.find(v => v.lang.startsWith('tr') || v.lang.includes('TR'));
    if (trVoice) {
      utterance.voice = trVoice;
    }

    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('[VoiceGuide] Speech synthesis failed:', err);
  }
}

export function stopSpeaking() {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
