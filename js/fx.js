/* Звук (WebAudio) и конфети */
(function (G) {
  const PM = G.PM;
  let ctx = null;
  PM.soundOn = true;
  const ac = () => { if (!ctx) { try { ctx = new (G.AudioContext || G.webkitAudioContext)(); } catch (e) { } } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
  const tone = (f, t0, d, type = 'sine', vol = 0.15) => {
    const c = ac(); if (!c || !PM.soundOn) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, c.currentTime + t0);
    g.gain.setValueAtTime(0.0001, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(vol, c.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + d);
    o.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + d + 0.05);
  };
  PM.sfx = {
    tap: () => tone(520, 0, 0.07, 'triangle', 0.08),
    good: () => { tone(660, 0, 0.12, 'triangle'); tone(880, 0.1, 0.18, 'triangle'); },
    bad: () => { tone(220, 0, 0.18, 'sawtooth', 0.1); tone(160, 0.14, 0.25, 'sawtooth', 0.1); },
    pair: () => tone(740, 0, 0.12, 'sine', 0.12),
    win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2, 'triangle', 0.14)),
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.3, 'sawtooth', 0.09)),
  };

  PM.confetti = (n = 90) => {
    let cv = document.getElementById('confetti');
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'confetti'; document.body.appendChild(cv); }
    const c = cv.getContext('2d'); cv.width = innerWidth; cv.height = innerHeight;
    const cols = ['#58cc02', '#1cb0f6', '#ffc800', '#ff4b4b', '#ce82ff', '#ff9600', '#ff86d0'];
    const ps = Array.from({ length: n }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * 0.45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, s: Math.random() * 8 + 5, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[(Math.random() * cols.length) | 0] }));
    let f = 0;
    (function loop() {
      c.clearRect(0, 0, cv.width, cv.height);
      ps.forEach(p => { p.vy += 0.38; p.x += p.vx; p.y += p.vy; p.r += p.vr; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); });
      if (++f < 150) requestAnimationFrame(loop); else c.clearRect(0, 0, cv.width, cv.height);
    })();
  };
  PM.vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { } };
})(globalThis);
