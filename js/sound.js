// ============== SOUND ==============
// Web Audio API oscillator-based sound effects. No dependencies.

export const SoundFX = {
  _ctx: null,
  _muted: false,

  init() {
    if (this._ctx) return;
    try { this._ctx = new (window.AudioContext||window.webkitAudioContext)(); } catch(e) {}
  },

  mute(val) { this._muted = val; },

  play(name) {
    if (!this._ctx || this._muted) return;
    const ac = this._ctx, now = ac.currentTime;
    const osc = (type, freq, gain, dur, freqEnd) => {
      const o=ac.createOscillator(), g=ac.createGain();
      o.type=type; o.frequency.setValueAtTime(freq,now);
      if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, now+dur);
      g.gain.setValueAtTime(gain,now); g.gain.exponentialRampToValueAtTime(0.001,now+dur);
      o.connect(g); g.connect(ac.destination); o.start(now); o.stop(now+dur);
    };
    switch(name) {
      case 'unitAttack':   osc('square',220,0.18,0.08,60); break;
      case 'unitSpawn':    osc('sine',350,0.08,0.18,750); break;
      case 'waveStart':    osc('sawtooth',220,0.14,0.6,350); break;
      case 'gold':         osc('sine',1600,0.06,0.14,1100); break;
      case 'baseHit':      osc('sine',65,0.25,0.18,22); break;
      case 'counterHit':
        osc('triangle',880,0.12,0.1,440);
        osc('sine',1200,0.08,0.06,600);
        break;
      case 'supportAbility':
        osc('sine',660,0.06,0.2,880);
        osc('sine',880,0.04,0.15,1100);
        break;
      case 'ageAdvance':
        [262,330,392,523].forEach((f,i)=>{
          const t=now+i*0.12,o2=ac.createOscillator(),g2=ac.createGain();
          o2.type='sine'; o2.frequency.value=f; g2.gain.setValueAtTime(0,t);
          g2.gain.linearRampToValueAtTime(0.14,t+0.02); g2.gain.exponentialRampToValueAtTime(0.001,t+0.2);
          o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t+0.2);
        }); break;
      case 'victory':
        [523,659,784,1047].forEach((f,i)=>{
          const t=now+i*0.18,o2=ac.createOscillator(),g2=ac.createGain();
          o2.type='sine'; o2.frequency.value=f; g2.gain.setValueAtTime(0,t);
          g2.gain.linearRampToValueAtTime(0.18,t+0.03); g2.gain.exponentialRampToValueAtTime(0.001,t+0.5);
          o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t+0.5);
        }); break;
      case 'defeat':
        [380,300,240,180].forEach((f,i)=>{
          const t=now+i*0.22,o2=ac.createOscillator(),g2=ac.createGain();
          o2.type='sawtooth'; o2.frequency.value=f; g2.gain.setValueAtTime(0,t);
          g2.gain.linearRampToValueAtTime(0.11,t+0.03); g2.gain.exponentialRampToValueAtTime(0.001,t+0.38);
          o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t+0.38);
        }); break;
      case 'heroSpawn':
        [440,550,660,880].forEach((f,i)=>{
          const t=now+i*0.1,o2=ac.createOscillator(),g2=ac.createGain();
          o2.type='triangle'; o2.frequency.value=f; g2.gain.setValueAtTime(0,t);
          g2.gain.linearRampToValueAtTime(0.1,t+0.02); g2.gain.exponentialRampToValueAtTime(0.001,t+0.25);
          o2.connect(g2); g2.connect(ac.destination); o2.start(t); o2.stop(t+0.25);
        }); break;
      case 'achievement':
        osc('sine',880,0.08,0.15,1320);
        setTimeout(() => { if(this._ctx) osc('sine',1100,0.06,0.2,1760); }, 120);
        break;
      case 'waveClear':
        osc('sine',440,0.1,0.12,660);
        setTimeout(() => { if(this._ctx) osc('sine',660,0.08,0.15,880); }, 80);
        break;
    }
  }
};
