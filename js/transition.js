/* ==========================================================================
   transition.js — bridges js/landing.js into js/main.js
   Listens for the "enterWorld" event dispatched by the landing intro's
   "Enter Our World ❤️" button and plays a short cinematic hand-off
   (petals + soft blur/fade) before revealing the main site underneath.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  document.body.classList.add('intro-active');
});

window.addEventListener('enterWorld', () => {
  const landingIntro = document.getElementById('landing-intro');
  const siteContent = document.getElementById('site-content');
  const veil = document.getElementById('transition-veil');
  const scene = document.getElementById('scene');

  if (!landingIntro || !siteContent || !veil) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined';

  function revealSite() {
    document.body.classList.remove('intro-active');
    window.scrollTo(0, 0);
    siteContent.classList.add('revealed');
    landingIntro.style.display = 'none';
    if (typeof window.playBackgroundMusic === 'function') {
      window.playBackgroundMusic();
    }
    // Let the main site's own scroll-driven bits (progress bar, nav dots)
    // catch up now that the page is actually visible/scrollable.
    window.dispatchEvent(new Event('scroll'));
  }

  if (reduceMotion || !hasGsap) {
    // Minimal, instant-ish hand-off for reduced-motion visitors.
    veil.style.opacity = '1';
    setTimeout(() => {
      revealSite();
      veil.style.opacity = '0';
    }, 50);
    return;
  }

  // A last flurry of petals + hearts as the scene lets go.
  if (typeof fx !== 'undefined') {
    fx.addPetalGust(50);
    fx.setWindGust(1.4);
    const r = scene ? scene.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 'heart', 24);
    fx.spawnBurst(r.left + r.width / 2, r.top + r.height / 2, 'sparkle', 30);
  }

  const tl = gsap.timeline();

  // Cinematic camera push-in + soft blur as the intro lets go.
  tl.to(scene, { scale: 1.16, filter: 'blur(0px)', duration: 1.1, ease: 'power2.in' }, 0)
    .to(scene, { filter: 'blur(14px)', duration: 0.6, ease: 'power1.in' }, 0.5)
    .to(veil, { opacity: 1, duration: 0.7, ease: 'sine.inOut' }, 0.35)
    .call(revealSite, null, 0.95)
    .to(landingIntro, { opacity: 0, duration: 0.4 }, 0.95)
    .to(veil, { opacity: 0, duration: 0.9, ease: 'sine.out' }, 1.05);
});
