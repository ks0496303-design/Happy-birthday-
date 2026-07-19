/* ==========================================================================
   Our Forever Story ❤️ — script.js
   Canvas particle engine + mouse parallax + GSAP timeline-driven SVG puppet scene
   ========================================================================== */

/* ---------------------------------------------------------------
   0. Loader (GSAP-driven, no CSS keyframes)
--------------------------------------------------------------- */
const loaderBlossom = document.querySelector('.loader-blossom');
const loaderSpin = gsap.to(loaderBlossom, {
  rotation: 8, scale: 1.15, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: -1, transformOrigin: '50% 50%',
});

window.addEventListener('load', () => {
  loaderSpin.kill();
  gsap.to('#landing-loader', {
    opacity: 0, duration: 0.6, onComplete: () => document.getElementById('landing-loader').classList.add('hidden'),
  });
  setTimeout(initCinematicScene, 250);
});

/* ---------------------------------------------------------------
   1. PARTICLE SYSTEM (Canvas) — sakura petals, hearts, sparkles, wind
   Reacts to cursor movement (gentle repulsion / drift bias).
--------------------------------------------------------------- */
class ParticleSystem {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.petals = [];
    this.bursts = []; // hearts / sparkles
    this.mouse = { x: -9999, y: -9999 };
    this.wind = 0;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    this.seedPetals(window.innerWidth < 768 ? 24 : 46);
    this.tick = this.tick.bind(this);
    requestAnimationFrame(this.tick);
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.W = this.canvas.width;
    this.H = this.canvas.height;
  }

  seedPetals(count) {
    for (let i = 0; i < count; i++) this.petals.push(this.makePetal(true));
  }

  makePetal(randomY = false) {
    return {
      x: Math.random() * this.W,
      y: randomY ? Math.random() * this.H : -20,
      size: 7 + Math.random() * 9,
      speedY: 0.5 + Math.random() * 0.9,
      swing: Math.random() * Math.PI * 2,
      swingSpeed: 0.008 + Math.random() * 0.018,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 1.6,
      color: ['#FFC0CB', '#FFB6C1', '#FFD1DC'][Math.floor(Math.random() * 3)],
      opacity: 0.5 + Math.random() * 0.4,
    };
  }

  spawnBurst(x, y, type = 'heart', count = 16) {
    for (let i = 0; i < count; i++) {
      this.bursts.push({
        type,
        x, y,
        vx: (Math.random() - 0.5) * 3.4,
        vy: -1.6 - Math.random() * 2.4,
        size: type === 'heart' ? 12 + Math.random() * 16 : 1.5 + Math.random() * 2.5,
        life: 80 + Math.random() * 30,
        maxLife: 100,
        rot: Math.random() * 360,
      });
    }
  }

  setWindGust(intensity) { this.wind = intensity; }

  drawPetal(p) {
    const c = this.ctx;
    c.save();
    c.translate(p.x, p.y);
    c.rotate((p.rotation * Math.PI) / 180);
    c.globalAlpha = p.opacity;
    c.fillStyle = p.color;
    c.beginPath();
    c.ellipse(0, 0, p.size / 2, p.size / 3.2, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  drawBurst(p) {
    const c = this.ctx;
    c.save();
    c.globalAlpha = Math.max(0, p.life / p.maxLife);
    if (p.type === 'heart') {
      c.font = `${p.size}px serif`;
      c.fillStyle = '#ff8fa3';
      c.fillText('❤', p.x, p.y);
    } else {
      c.fillStyle = '#FFD700';
      c.beginPath();
      c.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  tick() {
    const c = this.ctx;
    c.clearRect(0, 0, this.W, this.H);

    // petals
    this.petals.forEach((p) => {
      p.swing += p.swingSpeed;
      p.y += p.speedY;
      let driftX = Math.sin(p.swing) * 0.6 + this.wind;

      // gentle cursor repulsion
      const dx = p.x - this.mouse.x;
      const dy = p.y - this.mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 14000) {
        const dist = Math.sqrt(distSq) || 1;
        driftX += (dx / dist) * 1.4;
        p.y += (dy / dist) * 0.6;
      }

      p.x += driftX;
      p.rotation += p.rotSpeed;
      if (p.y > this.H + 20) { p.y = -20; p.x = Math.random() * this.W; }
      if (p.x > this.W + 20) p.x = -20;
      if (p.x < -20) p.x = this.W + 20;
      this.drawPetal(p);
    });

    // bursts (hearts/sparkles)
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i];
      p.life -= 1;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.01;
      this.drawBurst(p);
      if (p.life <= 0) this.bursts.splice(i, 1);
    }

    // decay wind gust
    this.wind *= 0.97;

    requestAnimationFrame(this.tick);
  }

  addPetalGust(count) {
    for (let i = 0; i < count; i++) this.petals.push(this.makePetal(false));
  }
}

const fx = new ParticleSystem(document.getElementById('fx-canvas'));

/* ---------------------------------------------------------------
   2. PARALLAX — layered mouse-move depth movement
--------------------------------------------------------------- */
function initParallax() {
  const layers = document.querySelectorAll('.parallax-layer');
  const setters = Array.from(layers).map((layer) => ({
    el: layer,
    depth: parseFloat(layer.dataset.depth || 0),
    x: gsap.quickTo(layer, 'x', { duration: 0.9, ease: 'power3.out' }),
    y: gsap.quickTo(layer, 'y', { duration: 0.9, ease: 'power3.out' }),
  }));

  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2; // -1 .. 1
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setters.forEach((s) => {
      s.x(nx * s.depth * 60);
      s.y(ny * s.depth * 30);
    });
  });
}
initParallax();

/* ---------------------------------------------------------------
   3. CINEMATIC MASTER TIMELINE
--------------------------------------------------------------- */
function initCinematicScene() {
  const caption = document.getElementById('caption');
  const outro = document.getElementById('outro');
  const scene = document.getElementById('scene');
  const kissFx = document.getElementById('kissFx');

  const boyTargetX = () => window.innerWidth * 0.24 + 160;
  const girlTargetX = () => -(window.innerWidth * 0.24) - 160;

  function showCaption(text, holdTime = 1.8) {
    return gsap.timeline()
      .set(caption, { text })
      .fromTo(caption, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.7 })
      .to(caption, { opacity: 0, y: -12, duration: 0.6, delay: holdTime });
  }

  // Walk cycle — animates LegLeft / LegRight / ArmLeft / Head as independent puppet parts
  function walkCycle(prefix, cycles = 6, dur = 0.26) {
    const tl = gsap.timeline({ repeat: cycles, yoyo: true, defaults: { duration: dur, ease: 'sine.inOut' } });
    tl.to(`#${prefix}LegLeft`, { svgOrigin: '56 150', rotation: 20 }, 0)
      .to(`#${prefix}LegRight`, { svgOrigin: '84 150', rotation: -20 }, 0)
      .to(`#${prefix}ArmLeft`, { svgOrigin: '46 96', rotation: -18 }, 0)
      .to(`#${prefix}Head`, { svgOrigin: '70 64', y: -3 }, 0)
      .to(`#${prefix}Body`, { y: -2 }, 0)
      .to(`#${prefix}`, { y: -3 }, 0);
    return tl;
  }

  // Master frame-by-frame GSAP timeline — plays automatically, this IS the animation.
  const master = gsap.timeline({ defaults: { ease: 'power2.out' } });

  /* ---------- Scene 1 — background loads, camera slowly zooms in ---------- */
  master
    .set(scene, { scale: 1 })
    .add(showCaption('Hey My Love Dikshita ❤️', 1.6), 0.3)
    .to(scene, { scale: 1.07, duration: 6, ease: 'sine.inOut' }, 0)
    .call(() => fx.addPetalGust(14), null, 0.3);

  /* ---------- Scene 2-3 — boy walks in from left: legs alternate, arm swings ---------- */
  const boyWalk = walkCycle('boy', 7, 0.26);
  master
    .add(boyWalk, 'boyEnter+=0.6')
    .to('#boy', { x: boyTargetX, duration: 2.2, ease: 'power1.inOut' }, 'boyEnter+=0.6')
    .to(['#boyLegLeft', '#boyLegRight', '#boyArmLeft', '#boyHead', '#boyBody'], { rotation: 0, y: 0, duration: 0.35, svgOrigin: '70 130' }, 'boyEnter+=2.7')
    .to('#boy', { y: 0, duration: 0.35 }, 'boyEnter+=2.7');

  /* ---------- Scene 4 — girl walks in from right, hair sway ---------- */
  const girlWalk = walkCycle('girl', 7, 0.26);
  const girlHairSway = gsap.timeline({ repeat: 7, yoyo: true, defaults: { duration: 0.26, ease: 'sine.inOut' } })
    .to('#girlHairL', { svgOrigin: '42 60', rotation: 10 }, 0)
    .to('#girlHairR', { svgOrigin: '98 60', rotation: -10 }, 0);

  master
    .add(girlWalk, 'girlEnter')
    .add(girlHairSway, 'girlEnter')
    .to('#girl', { x: girlTargetX, duration: 2.2, ease: 'power1.inOut' }, 'girlEnter')
    .to(['#girlLegLeft', '#girlLegRight', '#girlArmLeft', '#girlHead', '#girlBody', '#girlHairL', '#girlHairR'], { rotation: 0, y: 0, duration: 0.35 }, 'girlEnter+=2.2')
    .to('#girl', { y: 0, duration: 0.35 }, 'girlEnter+=2.2');

  /* ---------- Scene 5 — boy hides flowers (right arm behind back), girl curious head tilt ---------- */
  master
    .addLabel('hide')
    .to('#boyArmRight', { svgOrigin: '94 96', rotation: 28, duration: 0.7 }, 'hide')
    .to('#girlHead', { svgOrigin: '70 64', rotation: 10, duration: 0.6, yoyo: true, repeat: 1 }, 'hide+=0.2')
    .add(showCaption('He hides the flowers behind his back…', 1.2), 'hide');

  /* ---------- Scene 6 — right arm reveals bouquet, sparkles, heart burst, text ---------- */
  master
    .addLabel('reveal')
    .to('#boyArmRight', { svgOrigin: '94 96', rotation: -22, duration: 0.6, ease: 'back.out(1.6)' }, 'reveal')
    .to('#boyBouquet', { opacity: 1, duration: 0.4 }, 'reveal')
    .call(() => {
      const r = document.getElementById('boy').getBoundingClientRect();
      fx.spawnBurst(r.left + r.width * 0.7, r.top + r.height * 0.55, 'sparkle', 26);
      fx.spawnBurst(r.left + r.width * 0.7, r.top + r.height * 0.55, 'heart', 10);
    }, null, 'reveal')
    .add(showCaption('Happy Birthday Dikshita ❤️', 2), 'reveal+=0.2');

  /* ---------- Scene 7 — girl head tilt + blush + eyes widen + smile ---------- */
  master
    .addLabel('react')
    .to('#girlHead', { svgOrigin: '70 64', rotation: -8, duration: 0.5, yoyo: true, repeat: 1 }, 'react')
    .to('#girlCheekL, #girlCheekR', { opacity: 1, duration: 0.4 }, 'react+=0.2')
    .to('#girlEyes', { svgOrigin: '70 60', scaleY: 1.3, duration: 0.3, yoyo: true, repeat: 1 }, 'react+=0.2')
    .to('#girlMouth', { attr: { d: 'M59,80 q11,9 22,0' }, duration: 0.4 }, 'react+=0.2')
    .call(() => fx.addPetalGust(16), null, 'react');

  /* ---------- Scene 8 — girl moves toward boy, right arm reaches for the bouquet ---------- */
  master
    .addLabel('approach')
    .to('#girl', { x: () => girlTargetX() - 46, duration: 0.9, ease: 'power2.inOut' }, 'approach')
    .to('#girlArmRight', { svgOrigin: '94 96', rotation: -20, duration: 0.6, ease: 'power2.out' }, 'approach+=0.2')
    .to('.sun-glow', { opacity: 1.4, scale: 1.15, duration: 1, yoyo: true, repeat: 1 }, 'approach+=0.2')
    .to('#girlArmRight', { rotation: 0, duration: 0.5 }, 'approach+=1');

  /* ---------- Scene 9 — girl kisses boy's cheek ---------- */
  master
    .addLabel('kiss')
    .to('#girlHead', { svgOrigin: '70 64', x: 22, rotation: -6, duration: 0.6, ease: 'power2.out' }, 'kiss')
    .call(() => { kissFx.textContent = '💋'; }, null, 'kiss+=0.3')
    .to(kissFx, { opacity: 1, scale: 1.3, duration: 0.3 }, 'kiss+=0.3')
    .to(kissFx, { opacity: 0, duration: 0.4 }, 'kiss+=0.9')
    .call(() => {
      const r = document.getElementById('boy').getBoundingClientRect();
      fx.spawnBurst(r.left + r.width * 0.5, r.top + r.height * 0.4, 'heart', 20);
    }, null, 'kiss+=0.3')
    .to('#girlHead', { x: 0, rotation: 0, duration: 0.5 }, 'kiss+=1.1');

  /* ---------- Scene 10 — boy blushes, shy smile, hearts float up ---------- */
  master
    .addLabel('blush')
    .to('#boyCheekL, #boyCheekR', { opacity: 1, duration: 0.4 }, 'blush')
    .to('#boyMouth', { attr: { d: 'M61,83 q9,7 18,0' }, duration: 0.4 }, 'blush')
    .call(() => {
      const r = document.getElementById('boy').getBoundingClientRect();
      fx.spawnBurst(r.left + r.width * 0.5, r.top + r.height * 0.3, 'heart', 14);
    }, null, 'blush+=0.1');

  /* ---------- Scene 11-12 — both move together, arms rotate into a hug ---------- */
  master
    .addLabel('hug')
    .to('#boy', { x: () => boyTargetX() + 34, duration: 0.8, ease: 'power2.inOut' }, 'hug')
    .to('#girl', { x: () => girlTargetX() - 34, duration: 0.8, ease: 'power2.inOut' }, 'hug')
    .to('#boyArmRight', { svgOrigin: '94 96', rotation: -34, duration: 0.7 }, 'hug+=0.3')
    .to('#girlArmRight', { svgOrigin: '94 96', rotation: -34, duration: 0.7 }, 'hug+=0.3')
    .to('#boyArmLeft', { svgOrigin: '46 96', rotation: 14, duration: 0.7 }, 'hug+=0.3')
    .to('#girlArmLeft', { svgOrigin: '46 96', rotation: 14, duration: 0.7 }, 'hug+=0.3')
    /* ---------- Scene 13 — cherry blossom particles intensify, magical lighting ---------- */
    .to('.sun-glow', { opacity: 1.6, scale: 1.25, duration: 1.4 }, 'hug+=0.3')
    .call(() => { fx.addPetalGust(40); fx.setWindGust(1.2); }, null, 'hug+=0.3');

  /* ---------- Scene 14 — hold + closing text fades in + CTA ---------- */
  master
    .addLabel('close')
    .add(showCaption('', 0.1), 'close') // clear
    .to(outro, { opacity: 1, duration: 1.4, pointerEvents: 'auto' }, 'close+=0.6')
    .call(() => outro.classList.add('show'), null, 'close+=0.6');

  /* ---------- Skip button — jump the timeline straight to the end ---------- */
  document.getElementById('skipBtn').addEventListener('click', () => {
    master.progress(1);
  });

  /* ---------- CTA pulse + hover, GSAP-driven (no CSS keyframes) ---------- */
  gsap.to(outro.querySelector('.cta-button'), {
    boxShadow: '0 10px 44px rgba(255,120,150,.75), 0 0 0 8px rgba(255,192,203,.18)',
    duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: -1,
  });

  const ctaBtn = document.getElementById('enterBtn');
  ctaBtn.addEventListener('mouseenter', () => gsap.to(ctaBtn, { y: -4, scale: 1.04, duration: 0.3, ease: 'power2.out' }));
  ctaBtn.addEventListener('mouseleave', () => gsap.to(ctaBtn, { y: 0, scale: 1, duration: 0.3, ease: 'power2.out' }));

  ctaBtn.addEventListener('click', () => {
    // Hook point: integrate with the rest of the site here.
    window.dispatchEvent(new CustomEvent('enterWorld'));
  });
}
