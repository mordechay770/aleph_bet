// ===== מנהל הצלילים =====
class SoundManager {
  constructor() {
    this.audioCtx = null;
    this.enabled = true;
    this._initAudio();
  }

  _initAudio() {
    try {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API לא זמין');
    }
  }

  // הפעל AudioContext לאחר אינטראקציה של המשתמש
  resume() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  _playTone(frequency, duration, type = 'sine', volume = 0.25) {
    if (!this.audioCtx || !this.enabled) return;
    try {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, this.audioCtx.currentTime);
      gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

      osc.start(this.audioCtx.currentTime);
      osc.stop(this.audioCtx.currentTime + duration);
    } catch (e) {}
  }

  // פגיעה נכונה — צליל עולה שמח
  playSuccess() {
    this.resume();
    this._playTone(440, 0.1);
    setTimeout(() => this._playTone(554, 0.1), 80);
    setTimeout(() => this._playTone(659, 0.15), 160);
    setTimeout(() => this._playTone(880, 0.25), 240);
  }

  // טעות — צליל יורד
  playError() {
    this.resume();
    this._playTone(330, 0.1, 'sawtooth', 0.2);
    setTimeout(() => this._playTone(220, 0.25, 'sawtooth', 0.2), 100);
  }

  // עלייה לשלב
  playLevelUp() {
    this.resume();
    const notes = [523, 659, 784, 880, 1047];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.2), i * 120);
    });
  }

  // סיום משחק
  playGameOver() {
    this.resume();
    const notes = [440, 370, 330, 220];
    notes.forEach((freq, i) => {
      setTimeout(() => this._playTone(freq, 0.35, 'triangle', 0.3), i * 220);
    });
  }

  // אמירת שם האות בעברית
  speakLetter(letterName) {
    if (!this.enabled) return;
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utt = new SpeechSynthesisUtterance(letterName);
    utt.lang = 'he-IL';
    utt.rate = 0.75;
    utt.pitch = 1.3;
    utt.volume = 0.9;
    synth.speak(utt);
  }
}
