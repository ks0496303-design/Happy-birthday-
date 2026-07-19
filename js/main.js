/* =========================================================================
   OUR LOVE STORY — script.js
   Pure vanilla JS. No dependencies. Organized by feature, top to bottom.
   ========================================================================= */

/* ---------------------------------------------------------------------
   ⭐ EASY CUSTOMIZATION ZONE — edit these values for your own story
   --------------------------------------------------------------------- */

// Set this to the exact date & time your relationship began.
// Format: new Date(YEAR, MONTH_INDEX(0-11), DAY, HOUR, MINUTE)
const START_DATE = new Date(2023, 0, 14, 18, 30); // <-- change me!

// Romantic quotes rotated with a typewriter effect
const QUOTES = [
  "You are my today and all of my tomorrows.",
  "In a sea of people, my eyes will always search for you.",
  "Every love story is beautiful, but ours is my favorite.",
  "I fall for you a little more, every single day.",
  "Home isn't a place. It's you.",
  "You are the poem I never knew how to write.",
  "With you, even silence feels like a love song."
];

// Memory carousel captions (pair these with real photos later)
const MEMORIES = [
  { icon: "🌸", caption: "The afternoon we lost track of time talking under the cherry trees." },
  { icon: "🌅", caption: "That sunrise we almost slept through, but I'm so glad we didn't." },
  { icon: "🎂", caption: "Your birthday — your smile that day is my favorite memory." },
  { icon: "🌧️", caption: "Dancing in the rain because neither of us wanted to run for cover." },
  { icon: "✈️", caption: "Our first trip together — new places, but home was wherever you were." },
  { icon: "🕯️", caption: "A quiet dinner, soft candlelight, and a conversation I never wanted to end." }
];

/* ---------------------------------------------------------------------
   UTILITIES
   --------------------------------------------------------------------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const rand = (min, max) => Math.random() * (max - min) + min;
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------------------------------------------
   Note: the old standalone loading screen has been retired — the
   cinematic landing intro (js/landing.js) is now the site's single
   entry screen, and js/transition.js reveals this content underneath
   it once the visitor clicks "Enter Our World ❤️".
   --------------------------------------------------------------------- */

/* ---------------------------------------------------------------------
   THEME TOGGLE — soft daylight <-> romantic evening mode
   --------------------------------------------------------------------- */
const themeToggle = $('#theme-toggle');
const savedTheme = localStorage.getItem('love-site-theme');
if (savedTheme === 'evening') document.body.classList.add('evening');

themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('evening');
  localStorage.setItem('love-site-theme', document.body.classList.contains('evening') ? 'evening' : 'day');
});

/* ---------------------------------------------------------------------
   SCROLL PROGRESS BAR
   --------------------------------------------------------------------- */
const progressBar = $('#scroll-progress-bar');
function updateScrollProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}
window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

/* ---------------------------------------------------------------------
   NAV DOTS — highlight active section + smooth jump
   --------------------------------------------------------------------- */
const navLinks = $$('#nav-dots a').filter(a => {
  const target = document.querySelector(a.getAttribute('href'));
  return target && getComputedStyle(target).display !== 'none';
});
const navSections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

function updateActiveNavDot() {
  const scrollPos = window.scrollY + window.innerHeight / 2.2;
  let activeIndex = 0;
  navSections.forEach((sec, i) => {
    if (sec.offsetTop <= scrollPos) activeIndex = i;
  });
  navLinks.forEach((a, i) => a.classList.toggle('active', i === activeIndex));
}
window.addEventListener('scroll', updateActiveNavDot, { passive: true });
updateActiveNavDot();

/* ---------------------------------------------------------------------
   FALLING SAKURA PETALS — canvas animation
   --------------------------------------------------------------------- */
(function petalsAnimation(){
  const canvas = $('#petals-canvas');
  const ctx = canvas.getContext('2d');
  let petals = [];
  let w, h;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function createPetal(){
    return {
      x: rand(0, w),
      y: rand(-20, h),
      size: rand(8, 16),
      speedY: rand(0.4, 1.3),
      speedX: rand(-0.6, 0.6),
      rotation: rand(0, 360),
      rotationSpeed: rand(-1.5, 1.5),
      sway: rand(0, Math.PI * 2),
      swaySpeed: rand(0.01, 0.03),
      opacity: rand(0.55, 0.9),
      hue: rand(330, 345) // pink range
    };
  }

  const PETAL_COUNT = window.innerWidth < 700 ? 22 : 42;
  for (let i = 0; i < PETAL_COUNT; i++) petals.push(createPetal());

  function drawPetal(p){
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.globalAlpha = p.opacity;
    ctx.fillStyle = `hsl(${p.hue}, 80%, 85%)`;
    ctx.beginPath();
    // simple petal shape: an asymmetric leaf/teardrop
    ctx.moveTo(0, -p.size / 2);
    ctx.bezierCurveTo(p.size / 2, -p.size / 2, p.size / 2, p.size / 2, 0, p.size / 2);
    ctx.bezierCurveTo(-p.size / 2, p.size / 2, -p.size / 2, -p.size / 2, 0, -p.size / 2);
    ctx.fill();
    ctx.restore();
  }

  let mouseInfluenceX = 0, mouseInfluenceY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseInfluenceX = (e.clientX / window.innerWidth - 0.5) * 0.6;
    mouseInfluenceY = (e.clientY / window.innerHeight - 0.5) * 0.3;
  });

  function animate(){
    ctx.clearRect(0, 0, w, h);
    petals.forEach(p => {
      p.sway += p.swaySpeed;
      p.y += p.speedY + mouseInfluenceY;
      p.x += p.speedX + Math.sin(p.sway) * 0.5 + mouseInfluenceX;
      p.rotation += p.rotationSpeed;

      if (p.y > h + 20) { p.y = -20; p.x = rand(0, w); }
      if (p.x > w + 20) p.x = -20;
      if (p.x < -20) p.x = w + 20;

      drawPetal(p);
    });
    requestAnimationFrame(animate);
  }
  if (!prefersReducedMotion) animate();
})();

/* ---------------------------------------------------------------------
   FLOATING HEARTS — gentle rising hearts in background
   --------------------------------------------------------------------- */
(function floatingHearts(){
  const container = $('#hearts-bg');
  const heartChars = ['❤️','💕','💗','💖'];

  function spawnHeart(){
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = heartChars[Math.floor(rand(0, heartChars.length))];
    heart.style.left = rand(0, 100) + 'vw';
    heart.style.fontSize = rand(0.9, 1.8) + 'rem';
    heart.style.setProperty('--drift', rand(-60, 60) + 'px');
    const duration = rand(9, 16);
    heart.style.animationDuration = duration + 's';
    container.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000 + 200);
  }

  if (!prefersReducedMotion) {
    setInterval(spawnHeart, 1400);
    for (let i = 0; i < 4; i++) setTimeout(spawnHeart, i * 400);
  }
})();

/* ---------------------------------------------------------------------
   MAGICAL SPARKLES — twinkling glow particles
   --------------------------------------------------------------------- */
(function sparkles(){
  const container = $('#sparkles-bg');
  function spawnSparkle(){
    const s = document.createElement('span');
    s.className = 'sparkle';
    s.style.left = rand(0, 100) + 'vw';
    s.style.top = rand(0, 100) + 'vh';
    s.style.animationDelay = rand(0, 1.5) + 's';
    container.appendChild(s);
    setTimeout(() => s.remove(), 4000);
  }
  if (!prefersReducedMotion) {
    setInterval(spawnSparkle, 500);
  }
})();

/* ---------------------------------------------------------------------
   FLOATING GLOWING BUTTERFLIES
   --------------------------------------------------------------------- */
(function butterflies(){
  const container = $('#butterflies-bg');
  const emojis = ['🦋'];
  function spawnButterfly(){
    const b = document.createElement('span');
    b.className = 'butterfly';
    b.textContent = emojis[0];
    b.style.left = rand(5, 95) + 'vw';
    b.style.top = rand(40, 95) + 'vh';
    b.style.animationDuration = rand(12, 18) + 's';
    b.style.opacity = rand(0.5, 0.85);
    container.appendChild(b);
    setTimeout(() => b.remove(), 18500);
  }
  if (!prefersReducedMotion) {
    setInterval(spawnButterfly, 5000);
    spawnButterfly();
  }
})();

/* ---------------------------------------------------------------------
   CURSOR TRAIL — tiny hearts following the mouse (desktop only)
   --------------------------------------------------------------------- */
(function cursorTrail(){
  if (prefersReducedMotion) return;
  if (window.matchMedia('(pointer: coarse)').matches) return; // skip on touch devices

  let lastSpawn = 0;
  window.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSpawn < 60) return; // throttle
    lastSpawn = now;
    const heart = document.createElement('span');
    heart.className = 'cursor-heart';
    heart.textContent = '💗';
    heart.style.left = e.clientX + 'px';
    heart.style.top = e.clientY + 'px';
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 950);
  });
})();

/* ---------------------------------------------------------------------
   SCROLL REVEAL — generic IntersectionObserver for fade-in elements
   --------------------------------------------------------------------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

$$('.t-item').forEach(el => revealObserver.observe(el));
$$('.reason-card').forEach(el => revealObserver.observe(el));

/* ---------------------------------------------------------------------
   PHOTO GALLERY — generate 20 placeholder tiles (masonry-ish grid),
   every 5th gets a heart-shaped frame, with lightbox viewer
   --------------------------------------------------------------------- */
const galleryGrid = $('#gallery-grid');
const GALLERY_COUNT = 20;
const galleryCaptions = [
  "Our first photo together", "That golden hour walk", "Silly faces, big laughs",
  "The trip we still talk about", "Coffee date doodles", "Dancing in the kitchen",
  "Movie night blanket fort", "Surprise flowers", "Beach day, salty hair",
  "Festival lights and your smile", "Rainy day, warm hands", "Picnic under the trees",
  "Our favorite café corner", "Late night drive, good music", "Birthday candles & wishes",
  "Holding hands, no reason needed", "The view we stopped for", "Lazy Sunday morning",
  "Dressed up, nowhere to be", "Just us, just like this"
];

// Random row-span heights to create a masonry feel
const spanPattern = [22, 18, 26, 16, 20, 24, 18, 22, 16, 26, 20, 18, 24, 16, 22, 20, 18, 26, 16, 22];

for (let i = 0; i < GALLERY_COUNT; i++) {
  const item = document.createElement('div');
  item.className = 'gallery-item';
  if ((i + 1) % 5 === 0) item.classList.add('heart-frame');
  item.style.gridRowEnd = `span ${spanPattern[i]}`;
  item.dataset.index = i;

  const inner = document.createElement('div');
  inner.className = 'ph-inner';
  inner.innerHTML = `<span class="num">${i + 1}</span><span>${galleryCaptions[i]}</span>`;
  item.appendChild(inner);

  // Drop a file named photos/1.jpg ... photos/20.jpg (matching the tile
  // number) into a "photos" folder next to index.html and it will show
  // up here automatically — no code changes needed. Until a file exists,
  // this quietly falls back to the placeholder tile above.
  const photo = document.createElement('img');
  photo.className = 'ph-photo';
  photo.loading = 'lazy';
  photo.alt = galleryCaptions[i];
  photo.src = `photos/${i + 1}.jpg`;
  photo.addEventListener('error', () => photo.remove());
  item.appendChild(photo);

  galleryGrid.appendChild(item);
  revealObserver.observe(item);
}

// Lightbox logic
const lightbox = $('#lightbox');
const lightboxContent = $('#lightbox-content');
let currentPhotoIndex = 0;

function openLightbox(index){
  currentPhotoIndex = index;
  renderLightbox();
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}
function renderLightbox(){
  lightboxContent.innerHTML = '';
  const img = document.createElement('img');
  img.className = 'lb-photo';
  img.alt = galleryCaptions[currentPhotoIndex];
  img.src = `photos/${currentPhotoIndex + 1}.jpg`;
  img.addEventListener('error', () => {
    lightboxContent.innerHTML = `
      <span style="font-size:2.4rem;">📷</span>
      <span>${galleryCaptions[currentPhotoIndex]}</span>
      <small style="font-size:.8rem; opacity:.8;">Photo ${currentPhotoIndex + 1} of ${GALLERY_COUNT} — add photos/${currentPhotoIndex + 1}.jpg to show this photo</small>`;
  });
  lightboxContent.appendChild(img);
}
function closeLightbox(){
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
}
galleryGrid.addEventListener('click', (e) => {
  const item = e.target.closest('.gallery-item');
  if (item) openLightbox(parseInt(item.dataset.index, 10));
});
$('#lightbox-close').addEventListener('click', closeLightbox);
$('#lightbox-prev').addEventListener('click', () => {
  currentPhotoIndex = (currentPhotoIndex - 1 + GALLERY_COUNT) % GALLERY_COUNT;
  renderLightbox();
});
$('#lightbox-next').addEventListener('click', () => {
  currentPhotoIndex = (currentPhotoIndex + 1) % GALLERY_COUNT;
  renderLightbox();
});
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') $('#lightbox-prev').click();
  if (e.key === 'ArrowRight') $('#lightbox-next').click();
});

/* ---------------------------------------------------------------------
   LOVE COUNTER — live days/hours/minutes/seconds since START_DATE
   --------------------------------------------------------------------- */
function updateLoveCounter(){
  const now = new Date();
  let diff = now - START_DATE;
  if (diff < 0) diff = 0;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  $('#count-days').textContent = String(days).padStart(4, '0');
  $('#count-hours').textContent = String(hours).padStart(2, '0');
  $('#count-minutes').textContent = String(minutes).padStart(2, '0');
  $('#count-seconds').textContent = String(seconds).padStart(2, '0');
}
updateLoveCounter();
setInterval(updateLoveCounter, 1000);

/* ---------------------------------------------------------------------
   MEMORY CAROUSEL — slides, autoplay, prev/next, dots
   --------------------------------------------------------------------- */
const carouselTrack = $('#carousel-track');
const carouselDotsWrap = $('#carousel-dots');
let carouselIndex = 0;
let carouselTimer = null;

MEMORIES.forEach((m, i) => {
  const slide = document.createElement('div');
  slide.className = 'carousel-slide';
  slide.innerHTML = `
    <span class="cs-icon">${m.icon}</span>
    <p class="cs-caption">${m.caption}</p>`;
  carouselTrack.appendChild(slide);

  const dot = document.createElement('button');
  dot.setAttribute('aria-label', `Go to memory ${i + 1}`);
  if (i === 0) dot.classList.add('active');
  dot.addEventListener('click', () => goToSlide(i));
  carouselDotsWrap.appendChild(dot);
});

function goToSlide(index){
  carouselIndex = (index + MEMORIES.length) % MEMORIES.length;
  carouselTrack.style.transform = `translateX(-${carouselIndex * 100}%)`;
  $$('#carousel-dots button').forEach((d, i) => d.classList.toggle('active', i === carouselIndex));
}
function nextSlide(){ goToSlide(carouselIndex + 1); }
function prevSlide(){ goToSlide(carouselIndex - 1); }

$('#carousel-next').addEventListener('click', () => { nextSlide(); restartAutoplay(); });
$('#carousel-prev').addEventListener('click', () => { prevSlide(); restartAutoplay(); });

function startAutoplay(){
  if (prefersReducedMotion) return;
  carouselTimer = setInterval(nextSlide, 4500);
}
function restartAutoplay(){
  clearInterval(carouselTimer);
  startAutoplay();
}
startAutoplay();

// Pause autoplay while hovering the carousel, resume on leave
const carouselWrap = $('.carousel-wrap');
carouselWrap.addEventListener('mouseenter', () => clearInterval(carouselTimer));
carouselWrap.addEventListener('mouseleave', startAutoplay);

// Basic swipe support for touch devices
let touchStartX = 0;
carouselWrap.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
carouselWrap.addEventListener('touchend', (e) => {
  const delta = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) > 40) { delta > 0 ? prevSlide() : nextSlide(); restartAutoplay(); }
}, { passive: true });

/* ---------------------------------------------------------------------
   ROMANTIC QUOTES — typewriter + fade rotation
   --------------------------------------------------------------------- */
(function typewriterQuotes(){
  const quoteEl = $('#quote-text');
  let quoteIndex = 0;
  let charIndex = 0;
  let typing = true;

  function tick(){
    const current = QUOTES[quoteIndex];

    if (typing) {
      charIndex++;
      quoteEl.textContent = current.slice(0, charIndex);
      if (charIndex >= current.length) {
        typing = false;
        setTimeout(tick, 2600); // pause before erasing
        return;
      }
      setTimeout(tick, 45);
    } else {
      charIndex--;
      quoteEl.textContent = current.slice(0, charIndex);
      if (charIndex <= 0) {
        typing = true;
        quoteIndex = (quoteIndex + 1) % QUOTES.length;
        setTimeout(tick, 400);
        return;
      }
      setTimeout(tick, 22);
    }
  }
  tick();
})();

/* ---------------------------------------------------------------------
   SPECIAL SURPRISE — heart burst + confetti + message popup
   --------------------------------------------------------------------- */
const surpriseBtn = $('#surprise-btn');
const surpriseOverlay = $('#surprise-overlay');
const confettiCanvas = $('#confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');

function resizeConfettiCanvas(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfettiCanvas);
resizeConfettiCanvas();

function burstHearts(){
  const heartEmojis = ['❤️','💕','💖','💗','💞'];
  for (let i = 0; i < 28; i++) {
    const heart = document.createElement('span');
    heart.className = 'burst-heart';
    heart.textContent = heartEmojis[Math.floor(rand(0, heartEmojis.length))];
    heart.style.left = rand(20, 80) + 'vw';
    heart.style.top = '70vh';
    heart.style.setProperty('--bx', rand(-200, 200) + 'px');
    heart.style.setProperty('--by', rand(-500, -250) + 'px');
    heart.style.setProperty('--br', rand(-120, 120) + 'deg');
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 1700);
  }
}

let confettiPieces = [];
function spawnConfetti(){
  const colors = ['#FFC0CB', '#FFB6C1', '#E6E6FA', '#FFD700', '#FFFFFF'];
  confettiPieces = [];
  for (let i = 0; i < 140; i++) {
    confettiPieces.push({
      x: rand(0, confettiCanvas.width),
      y: rand(-confettiCanvas.height, 0),
      size: rand(5, 11),
      speedY: rand(2, 5),
      speedX: rand(-1.5, 1.5),
      color: colors[Math.floor(rand(0, colors.length))],
      rotation: rand(0, 360),
      rotationSpeed: rand(-6, 6)
    });
  }
}
let confettiRAF = null;
function animateConfetti(){
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  let stillActive = false;
  confettiPieces.forEach(p => {
    p.y += p.speedY;
    p.x += p.speedX;
    p.rotation += p.rotationSpeed;
    if (p.y < confettiCanvas.height + 20) stillActive = true;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rotation * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.5);
    confettiCtx.restore();
  });
  if (stillActive) {
    confettiRAF = requestAnimationFrame(animateConfetti);
  } else {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

surpriseBtn.addEventListener('click', () => {
  surpriseOverlay.classList.add('open');
  surpriseOverlay.setAttribute('aria-hidden', 'false');
  burstHearts();
  if (!prefersReducedMotion) {
    spawnConfetti();
    cancelAnimationFrame(confettiRAF);
    animateConfetti();
  }
});

function closeSurprise(){
  surpriseOverlay.classList.remove('open');
  surpriseOverlay.setAttribute('aria-hidden', 'true');
  cancelAnimationFrame(confettiRAF);
}
$('#surprise-close').addEventListener('click', closeSurprise);
surpriseOverlay.addEventListener('click', (e) => { if (e.target === surpriseOverlay) closeSurprise(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSurprise(); });

/* ---------------------------------------------------------------------
   FLOATING MUSIC PLAYER — play/pause, progress, volume, collapse
   --------------------------------------------------------------------- */
(function musicPlayer(){
  const player = $('#music-player');
  const audio = $('#bg-audio');
  const playBtn = $('#player-play');
  const seek = $('#player-seek');
  const volume = $('#player-volume');
  const currentEl = $('#player-current');
  const durationEl = $('#player-duration');
  const collapseBtn = $('#music-toggle-collapse');

  audio.volume = 0.6;

  function formatTime(sec){
    if (!isFinite(sec) || isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function startPlayback(){
    if (audio.paused) {
      audio.play().then(() => {
        playBtn.textContent = '❚❚';
        player.classList.add('playing');
      }).catch(() => {
        // Browser blocked autoplay, or no audio file provided yet.
        playBtn.title = 'Add an mp3 file named "our-song.mp3" in this folder, then press play';
      });
    }
  }
  window.playBackgroundMusic = startPlayback;

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      startPlayback();
    } else {
      audio.pause();
      playBtn.textContent = '▶';
      player.classList.remove('playing');
    }
  });

  audio.addEventListener('loadedmetadata', () => {
    seek.max = audio.duration;
    durationEl.textContent = formatTime(audio.duration);
  });
  audio.addEventListener('timeupdate', () => {
    seek.value = audio.currentTime;
    currentEl.textContent = formatTime(audio.currentTime);
  });
  seek.addEventListener('input', () => { audio.currentTime = seek.value; });
  volume.addEventListener('input', () => { audio.volume = volume.value / 100; });
  audio.addEventListener('ended', () => {
    playBtn.textContent = '▶';
    player.classList.remove('playing');
  });

  collapseBtn.addEventListener('click', (e) => {
    // Only collapse/expand when player is already collapsed, or when clicking the dedicated toggle
    if (player.classList.contains('collapsed')) {
      player.classList.remove('collapsed');
    } else {
      player.classList.add('collapsed');
    }
  });
})();

/* ---------------------------------------------------------------------
   INIT LOG (for developer reference — safe to remove)
   --------------------------------------------------------------------- */
console.log('%c🌸 Our Love Story — loaded with love 🌸', 'color:#FFB6C1; font-size:14px; font-weight:bold;');
