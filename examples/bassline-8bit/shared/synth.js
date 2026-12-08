// The stand-in plugin's sound: a small mono bass synth in the browser (Web Audio).
// oscillator -> drive -> low-pass filter -> envelope -> volume -> meter -> speakers.
// Every version of the skin uses this unchanged, so only the look differs between them.
(function () {
  class Synth {
    constructor() {
      this.ac = null;
      this.held = [];
      this.p = {};
    }

    ensure() {
      if (this.ac) {
        if (this.ac.state === "suspended") this.ac.resume();
        return;
      }
      const ac = (this.ac = new AudioContext());
      this.osc = ac.createOscillator();
      this.shaper = ac.createWaveShaper();
      this.filter = ac.createBiquadFilter();
      this.filter.type = "lowpass";
      this.env = ac.createGain();
      this.env.gain.value = 0;
      this.vol = ac.createGain();
      this.meter = ac.createAnalyser();
      this.meter.fftSize = 1024;
      this.buf = new Float32Array(this.meter.fftSize);
      this.osc.connect(this.shaper).connect(this.filter).connect(this.env).connect(this.vol).connect(this.meter).connect(ac.destination);
      this.osc.start();
      this.apply(this.p);
    }

    pulse(duty) {
      const n = 64, real = new Float32Array(n), imag = new Float32Array(n);
      for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
      return this.ac.createPeriodicWave(real, imag);
    }

    // p: { wave 0-3, glide, cutoff, reso, drive, attack, decay, volume } (all 0..1 but wave)
    apply(p) {
      this.p = { ...p };
      if (!this.ac) return;
      const t = this.ac.currentTime;
      if (this.wave !== p.wave) {
        this.wave = p.wave;
        if (p.wave === 0) this.osc.type = "square";
        else if (p.wave === 1) this.osc.setPeriodicWave(this.pulse(0.25));
        else if (p.wave === 2) this.osc.setPeriodicWave(this.pulse(0.125));
        else this.osc.type = "triangle";
      }
      this.filter.frequency.setTargetAtTime(Synth.cutoffHz(p.cutoff), t, 0.01);
      this.filter.Q.setTargetAtTime(0.7 + p.reso * 14, t, 0.01);
      const k = 1 + p.drive * 30, curve = new Float32Array(1024);
      for (let i = 0; i < curve.length; i++) {
        const x = (i / (curve.length - 1)) * 2 - 1;
        curve[i] = Math.tanh(k * x) / Math.tanh(k);
      }
      this.shaper.curve = curve;
      this.vol.gain.setTargetAtTime(p.volume * p.volume * 0.4, t, 0.01);
    }

    noteOn(midi) {
      this.ensure();
      const ac = this.ac, t = ac.currentTime, p = this.p;
      const f = 440 * Math.pow(2, (midi - 69) / 12);
      const legato = this.held.length > 0;
      this.held = this.held.filter((m) => m !== midi).concat(midi);
      if (legato && p.glide > 0) this.osc.frequency.setTargetAtTime(f, t, (p.glide * 0.5) / 3 + 0.001);
      else this.osc.frequency.setValueAtTime(f, t);
      if (!legato) {
        const g = this.env.gain;
        g.cancelScheduledValues(t);
        g.setValueAtTime(g.value, t);
        g.linearRampToValueAtTime(1, t + Synth.attackS(p.attack));
        g.setTargetAtTime(0.45, t + Synth.attackS(p.attack), Synth.decayS(p.decay) / 3);
      }
    }

    noteOff(midi) {
      if (!this.ac) return;
      this.held = this.held.filter((m) => m !== midi);
      const t = this.ac.currentTime;
      if (this.held.length) {   // back to the note still held
        const f = 440 * Math.pow(2, (this.held[this.held.length - 1] - 69) / 12);
        this.osc.frequency.setTargetAtTime(f, t, (this.p.glide * 0.5) / 3 + 0.001);
        return;
      }
      const g = this.env.gain;
      g.cancelScheduledValues(t);
      g.setValueAtTime(g.value, t);
      g.setTargetAtTime(0, t, 0.03);
    }

    allOff() { for (const m of [...this.held]) this.noteOff(m); }

    // Output level 0..1, for the meter.
    level() {
      if (!this.ac) return 0;
      this.meter.getFloatTimeDomainData(this.buf);
      let s = 0;
      for (const v of this.buf) s += v * v;
      return Math.min(1, Math.sqrt(s / this.buf.length) * 4);
    }

    static cutoffHz(v) { return 40 * Math.pow(2, v * 8.2); }
    static attackS(v) { return 0.001 + v * v * 0.999; }
    static decayS(v) { return 0.03 + v * v * 1.97; }
  }
  window.Synth = Synth;
})();
