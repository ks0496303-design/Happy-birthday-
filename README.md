# 🌸 Our Forever Story — Romantic Website

A single-page, premium romantic website built with HTML, CSS, and JavaScript
(plus GSAP for the intro's animation timeline). The site opens with a
**cinematic landing intro** — a hand-animated cherry-blossom scene with two
puppet characters, a bouquet reveal, and a "Happy Birthday" moment — then
hands off into the **existing love-story site**: a timeline, photo gallery
with lightbox, a live "together for" counter, love notes, flip-card reasons,
a memory carousel, typewriter quotes, a surprise button, and a floating
music player.

## 📁 Files in this folder

```
index.html          → page structure — landing intro + main site, in one file
css/
  main.css           → all styling for the main site (sections below the intro)
  landing.css         → all styling for the cinematic landing intro
  transition.css      → the hand-off between intro and main site
js/
  landing.js          → the intro's particle system, parallax, and GSAP scene
  main.js             → all main-site interactivity (counter, gallery, carousel, etc.)
  transition.js        → listens for the intro's "Enter Our World ❤️" click and
                         plays the petal/blur transition into the main site
README.md            → this file
```

Everything is self-contained — no build tools, no `npm install`. The one
external dependency is the GSAP animation library, loaded from a public CDN
in `index.html`:
```html
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
```
That means an internet connection is required for the intro's animations —
this is normal for GitHub Pages (visitors' browsers fetch it automatically)
but keep it in mind if you ever test the site fully offline.

## 🎬 How the flow works

```
Site opens
  → cinematic landing intro plays automatically (skip button available)
  → visitor clicks "Enter Our World ❤️"
  → petals fly, the scene blurs and fades
  → the main site fades in underneath, starting at the hero section
```

The hand-off is wired through a single custom event: `landing.js` dispatches
`enterWorld` when the button is clicked, and `transition.js` listens for it
and reveals `#site-content`. If you ever want to change what happens on
click, that event is the hook to build on.

---

## 🚀 How to publish it on GitHub Pages (free hosting)

1. **Create a new repository** on GitHub (e.g. `our-love-story`). Keep it **Public** (GitHub Pages on a free account needs a public repo).
2. **Upload this whole folder's contents** into the root of that repository — `index.html`, the `css/` folder, and the `js/` folder, keeping the same structure.
   Easiest way: on the repo page, click **"Add file" → "Upload files"**, drag in this whole folder's contents, then **Commit changes**.
3. Go to **Settings → Pages** (left sidebar).
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Under **Branch**, choose `main` (or `master`) and folder `/ (root)`. Click **Save**.
6. Wait 1–2 minutes, then refresh that Settings → Pages screen. GitHub will show you a live URL like:
   ```
   https://yourusername.github.io/our-love-story/
   ```
7. Open that link — your site is live! Share it with her. 💌

That's it — no other setup needed.

---

## 💝 How to personalize it (do this before sharing!)

### 1. Change the "together since" date
Open `js/main.js`, near the very top:
```js
const START_DATE = new Date(2023, 0, 14, 18, 30); // <-- change me!
```
Format is `new Date(YEAR, MONTH_INDEX, DAY, HOUR, MINUTE)`.
⚠️ Month is **zero-indexed**: January = `0`, December = `11`.
Example — March 5, 2024 at 7:00 PM → `new Date(2024, 2, 5, 19, 0)`.

### 2. Add your real photos

**Gallery (set up and ready — just drop files in):** create a `photos/` folder next to `index.html`, then add image files named `1.jpg`, `2.jpg`, `3.jpg` ... up to `20.jpg` (matching the Gallery grid's 20 tiles). Each tile automatically shows its matching photo the moment the file exists — no code editing needed. Tiles without a matching file just keep showing the placeholder design, so you can add photos gradually. The lightbox (the enlarged view when you click a tile) does the same thing automatically.
To change a tile's caption, edit the `galleryCaptions` array near the top of the gallery section in `js/main.js`.

**Timeline photos:** these are currently turned off (see the "Hidden" note in `css/main.css`) since the Timeline section works fine as text-only. If you want photos in the Timeline too, find a placeholder like:
```html
<div class="t-image-placeholder">
  <span>📷 photo of the day we met</span>
</div>
```
Replace it with:
```html
<img src="photos/1.jpg" alt="The day we met" style="width:100%; border-radius:18px;">
```
Just ask and I'll wire it up directly if you tell me which photo goes with which timeline entry.

### 3. Background song
Already set up — `our-song.mp3` sits in this same folder, next to `index.html`, and the player is titled "Dooron Dooron (Unplugged)" by Paresh Pahuja. It starts automatically the moment she clicks "Enter Our World ❤️" in the intro. Want to swap it for a different song later? Just replace `our-song.mp3` with a new file of the same name (and tell me the new title/artist so I can update the player label to match).

### 4. Edit the words
Most text is plain content inside `index.html` — headline, subheadline, timeline captions, love notes, reasons, footer message — search for the text you want to change and type your own. The intro's on-screen captions live inside the timeline calls in `js/landing.js` (search for `showCaption`). The romantic quotes and memory-carousel captions live in the `QUOTES` and `MEMORIES` arrays at the top of `js/main.js`.

### 5. Colors / fonts
Main-site colors are defined once at the top of `css/main.css` under `:root { ... }` — change `--rose-pink`, `--gold`, etc. and the whole main site updates everywhere. The landing intro has its own palette at the top of `css/landing.css` under `:root { ... }`, using `--land-` prefixed variables so the two don't collide.

---

## 🛠 Notes

- Fully responsive — works on phones, tablets, and desktops.
- Includes a dark "evening mode" toggle (top-right moon/sun icon) on the main site.
- Respects users' reduced-motion accessibility settings, including a simplified, near-instant version of the intro-to-site hand-off.
- One shared external dependency (GSAP, via CDN) — everything else is hand-written vanilla JS, with no duplicate libraries.

Made with ❤️ — good luck, and congratulations on your love story.
