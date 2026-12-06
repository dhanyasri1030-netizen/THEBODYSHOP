/* =====================================================================
   DON'T BIN IT. BRING IT BACK.  |  The Body Shop Malaysia (educational prototype)
   script.js  (vanilla JavaScript, no libraries)

   CONTENTS
   0. CONFIG  <-- the only part you normally need to edit
   1. Small helpers
   2. Navigation (hamburger, active link, back to top)
   3. Scroll-reveal animations
   4. Interactive branching video player
   5. Instagram Stories viewer
   6. Start everything
   ===================================================================== */

/* =====================================================================
   0. CONFIG  -  EDIT THIS SECTION
   ===================================================================== */
const CONFIG = {

  // Replace with a VERIFIED official The Body Shop Malaysia store-locator link.
  // Every "Find Your Nearest Store" button on the page uses this one value.
  STORE_LOCATOR_URL: "https://www.thebodyshop.com.my/",

  // Folder that contains your images
  IMAGE_PATH: "assets/images/",

  // OPTIONAL supporting footage for Scene 2B (shown softly behind the photos).
  // The film never depends on it: if the file is missing it is simply skipped.
  // Set to "" to turn it off.
  OPTIONAL_VIDEO: "assets/videos/recycle.mp4",

  // ---- Audio (all optional; nothing plays until the viewer presses Start) ----
  SYNTH_MUSIC: true,   // soft original background music made with the Web Audio API
  SFX: true,           // original synthesized sound effects
  MUSIC_FILE: "",      // OPTIONAL: your own properly licensed track, e.g. "assets/audio/music.mp3".
                       // When set, it replaces the synthesized music. Do not use copyrighted music without permission.

  // true = draw red boxes over the Instagram Story hotspots so you can line them up
  SHOW_HOTSPOTS: false
};

/* ---- Instagram Story hotspots -------------------------------------------
   Hotspots are invisible buttons placed over the buttons that are already
   drawn in your Canva PNGs. Positions are PERCENTAGES of the image, so they
   stay aligned at any size:
     x = distance from the left edge   y = distance from the top
     w = width                         h = height
   action: "next"  -> go to the next story
           "poll"  -> poll answer (needs "answer")
           "store" -> open CONFIG.STORE_LOCATOR_URL in a new tab
   Tip: set CONFIG.SHOW_HOTSPOTS = true to see them as red boxes.
--------------------------------------------------------------------------- */
const STORIES = [
  { name: "Campaign introduction", hotspots: [
    { label: "Tap to discover", action: "next", x: 24, y: 90.5, w: 52, h: 7 }
  ]},
  { name: "Audience poll", hotspots: [
    { label: "Throw them away",          action: "poll", answer: "throw", x: 16.5, y: 68.6, w: 67, h: 8.2 },
    { label: "Keep them for recycling",  action: "poll", answer: "keep",  x: 16.5, y: 78.3, w: 67, h: 8.2 }
  ]},
  { name: "Programme introduction", hotspots: [
    { label: "See how it works", action: "next", x: 18.5, y: 89.6, w: 63, h: 6.2 }
  ]},
  { name: "Recycling instructions", hotspots: [
    { label: "Ready to recycle?", action: "next", x: 19.5, y: 92, w: 61.5, h: 6 }
  ]},
  { name: "Final call to action", hotspots: [
    { label: "Find your nearest store", action: "store", x: 19.5, y: 88.5, w: 61.5, h: 6.2 }
  ]}
];

// Short replies shown after the simulated poll
const POLL_REPLIES = {
  throw: "Thanks for being honest. There's another option for your next empty. Keep going to see it.",
  keep:  "Great start. Keeping your empties is step one. Now see where they can go next."
};

/* =====================================================================
   1. SMALL HELPERS
   ===================================================================== */
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Formats seconds as m:ss
function formatTime(seconds) {
  if (!isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return m + ":" + String(s).padStart(2, "0");
}

// Fills the coloured part of a range slider
function setRangeFill(input, fraction) {
  input.style.setProperty("--fill", Math.max(0, Math.min(1, fraction)) * 100 + "%");
}

// Point every "Find your nearest store" link at the configured URL
function applyStoreLinks() {
  $$("[data-store-link]").forEach(link => { link.href = CONFIG.STORE_LOCATOR_URL; });
}

/* =====================================================================
   2. NAVIGATION
   ===================================================================== */
function initNavigation() {
  const toggle = $(".nav-toggle");
  const nav = $("#primaryNav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));

  // Close the mobile menu after choosing a link, or with the Escape key
  $$("a", nav).forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });
  window.addEventListener("resize", () => { if (window.innerWidth > 1000) setMenu(false); });

  // Highlight the nav link of the section currently on screen
  const links = $$("a", nav);
  const sections = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(a => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
  }

  // Back to top (footer)
  $("#backToTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
}

/* =====================================================================
   3. SCROLL-REVEAL ANIMATIONS (Intersection Observer)
   ===================================================================== */
function initReveal() {
  // Give children of [data-stagger] groups a small delay one after another
  $$("[data-stagger]").forEach(group => {
    $$(".reveal", group).forEach((child, i) => child.style.setProperty("--delay", i * 140 + "ms"));
  });

  const items = $$(".reveal");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    items.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  items.forEach(el => observer.observe(el));
}

/* =====================================================================
   4. ANIMATED ADVERTISEMENT ENGINE  (replaces the old MP4 player)

   HOW IT WORKS
   - Each scene is built live from HTML + CSS animation + SVG (see the build...() functions).
   - A master clock (S.t = seconds into the current scene) drives everything.
   - Timed items carry data-in / data-out attributes (seconds). When the clock passes
     them, the engine adds the classes "on" / "off", which start the CSS animations.
   - Pausing stops the clock, freezes every CSS animation, and suspends the audio.
   - Scene 1 ends on the decision screen; the film waits there until a choice is made.

   Flow: intro (15s) -> [decision] -> wrong OR right (20s) -> steps (30s) -> final (25s)
   ===================================================================== */

/* ---------- Sound: original synthesized audio (Web Audio API) ---------- */
const Sound = (function () {
  let ctx = null, master = null, noiseBuf = null, pads = [], music = null;
  let volume = 0.8, muted = false;

  // Pad chords per mood (frequencies in Hz)
  const CHORDS = {
    warm:   [130.81, 196.00, 329.63, 493.88],
    dark:   [110.00, 164.81, 261.63, 311.13],
    bright: [146.83, 220.00, 369.99, 440.00],
    gentle: [196.00, 293.66, 392.00, 493.88],
    finale: [130.81, 196.00, 261.63, 392.00, 523.25]
  };

  function applyVolume() {
    if (!ctx) return;
    master.gain.setTargetAtTime(muted ? 0 : volume * 0.8, ctx.currentTime, 0.03);
    if (music) music.volume = muted ? 0 : volume * 0.6;
  }

  // Must be called from a click, so the browser allows sound
  function init() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Optional: your own licensed music file (set CONFIG.MUSIC_FILE)
    if (CONFIG.MUSIC_FILE) {
      music = new Audio(CONFIG.MUSIC_FILE);
      music.loop = true;
      music.addEventListener("error", () => { music = null; });
    }
    applyVolume();
  }

  function pad(name) {
    if (!ctx || !CONFIG.SYNTH_MUSIC || music) return;
    const now = ctx.currentTime;
    pads.forEach(n => { n.g.gain.cancelScheduledValues(now); n.g.gain.setTargetAtTime(0, now, 0.7); n.o.stop(now + 4); });
    pads = [];
    if (!name) return;
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = name === "dark" ? 380 : 1100;
    f.connect(master);
    CHORDS[name].forEach((hz, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = i % 2 ? "sine" : "triangle";
      o.frequency.value = hz;
      o.detune.value = (i - 2) * 4;
      g.gain.value = 0;
      g.gain.setTargetAtTime(0.05, now, 1.2);
      o.connect(g); g.connect(f); o.start(now);
      pads.push({ o, g });
    });
  }

  function duck(on) {
    if (!ctx) return;
    pads.forEach(n => n.g.gain.setTargetAtTime(on ? 0.022 : 0.05, ctx.currentTime, 0.5));
  }

  function tone(freq, dur, type, gain, when, slideTo) {
    const t = ctx.currentTime + (when || 0);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  function noise(dur, f0, f1, gain, type) {
    const t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type || "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.05);
  }

  // Sound effects used by the scenes
  const FX = {
    whoosh:  () => noise(0.9, 300, 2400, 0.16),
    swell:   () => noise(2.4, 200, 3000, 0.12),
    thud:    () => { tone(120, 0.35, "sine", 0.45, 0, 45); noise(0.15, 900, 200, 0.1, "lowpass"); },
    chime:   () => { tone(880, 1.6, "sine", 0.1); tone(1318.5, 1.8, "sine", 0.07, 0.08); },
    drip:    () => tone(1100, 0.18, "sine", 0.1, 0, 420),
    sparkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, 0.5, "sine", 0.045, i * 0.07)),
    pluck:   n => tone(n || 392, 0.7, "triangle", 0.09),
    click:   () => tone(660, 0.08, "sine", 0.07)
  };
  function sfx(name, arg) { if (ctx && CONFIG.SFX && FX[name]) FX[name](arg); }

  return {
    init, pad, duck, sfx,
    setVolume(v) { volume = v; applyVolume(); },
    setMuted(m) { muted = m; applyVolume(); },
    isMuted: () => muted,
    getVolume: () => volume,
    playMusic() { if (music) music.play().catch(() => {}); },
    pause() { if (ctx) ctx.suspend(); if (music) music.pause(); },
    resume() { if (ctx) ctx.resume(); if (music && music.paused) music.play().catch(() => {}); }
  };
})();

/* ---------- Player ---------- */
function initAdPlayer() {
  const IMG = CONFIG.IMAGE_PATH;
  const TOTAL = 90;   // story seconds on screen: 15 + 20 + 30 + 25 (decision time not counted)

  const player = $("#player"), ad = $("#ad"), box = $("#adScenes"), cv = $("#adCanvas");
  const startScreen = $("#startScreen"), decisionScreen = $("#decisionScreen");
  const loader = $("#loader"), bigPlay = $("#bigPlay");
  const playBtn = $("#playBtn"), restartBtn = $("#restartBtn"), muteBtn = $("#muteBtn"), fsBtn = $("#fsBtn");
  const bar = $("#adBar"), barWrap = $("#adProgress"), volume = $("#volume"), timeLabel = $("#timeLabel");
  const statusEl = $("#videoStatus"), stageItems = $$("#stageList li");

  // mode: idle | playing | decision | end
  const S = { mode: "idle", id: null, t: 0, done: 0, paused: false, last: 0, timed: [], cues: [], el: null, vid: null, loaded: false };
  const announce = text => { statusEl.textContent = text; };

  /* ---------- Small drawing helpers used by the scenes ---------- */
  // Floating leaf: x,y in %, size in cqw, rotation, parallax depth, colour, float time, delay
  const leaf = (x, y, s, r, d, c, t, dl) =>
    `<div class="layer" style="--d:${d}"><svg class="lf" style="--x:${x}%;--y:${y}%;--s:${s}cqw;--r:${r}deg;--c:${c};--t:${t}s;--dl:${dl}s" aria-hidden="true"><use href="#leaf"/></svg></div>`;

  // Pump bottle drawing. withLiquid=true adds the amber product that drains away.
  const BODY = "M30 70a14 14 0 0 1 14-14h32a14 14 0 0 1 14 14v100a14 14 0 0 1-14 14H44a14 14 0 0 1-14-14z";
  const bottle = (id, withLiquid) => `<svg class="bt" viewBox="0 0 120 200" aria-hidden="true">
    <defs><clipPath id="bc-${id}"><path d="${BODY}"/></clipPath></defs>
    ${withLiquid ? `<g clip-path="url(#bc-${id})"><rect class="liq" x="30" y="56" width="60" height="130" fill="#d9a441"/></g>` : ""}
    <g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
      <path d="${BODY}"/><rect x="50" y="40" width="20" height="16" rx="3"/><path d="M60 40V22M44 22h34l6 6"/><path d="M30 140h60"/>
    </g></svg>`;

  const recIcon = cls => `<svg class="rec ${cls || ""}" viewBox="0 0 64 64" aria-hidden="true"><use href="#icon-recycle"/></svg>`;
  const link = (cls, label, extra) => `<a class="btn ${cls}" ${extra}>${label}</a>`;

  // Predictable "random" so the pile of waste looks the same on every replay
  function seeded(seed) { let a = seed; return () => (a = (a * 16807) % 2147483647) / 2147483647; }

  /* =================================================================
     SCENE BUILDERS: each returns { html, cues }
     data-in / data-out = seconds. data-sfx = sound played when the item appears.
     cues = [[seconds, "soundName", optionalArgument], ...]
     ================================================================= */

  const buildIntro = Cinema.intro, buildWrong = Cinema.wrong, buildRight = Cinema.right, buildSteps = Cinema.steps, buildFinal = Cinema.final;
  const speech = window.speechSynthesis;
  function stopVoice(){ if(speech) speech.cancel(); }
  function speak(text){ if(!speech || Sound.isMuted() || !Sound.getVolume()) return; stopVoice(); const u=new SpeechSynthesisUtterance(text); u.lang="en-GB"; u.rate=.92; u.volume=Sound.getVolume(); speech.speak(u); }
  $("#cineStartArt").innerHTML= Cinema.svg(`<rect width="960" height="540" fill="#00564b"/>${Cinema.bottle(750,170,1.5)}`);
  const drag=$("#cineDrag"); drag.innerHTML=Cinema.svg(`<g transform="translate(480 70) scale(2.4)">${Cinema.bottle(0,0)}</g>`);
  let dragging=false, dragId;
  drag.addEventListener("pointerdown",e=>{if(S.mode!=="decision")return; dragging=true;dragId=e.pointerId;drag.setPointerCapture(dragId);drag.classList.add("dragging");moveDrag(e);});
  function moveDrag(e){if(!dragging)return;drag.style.left=(e.clientX-drag.offsetWidth/2)+"px";drag.style.top=(e.clientY-drag.offsetHeight/2)+"px";}
  drag.addEventListener("pointermove",moveDrag);
  function resetDrag(){dragging=false;drag.classList.remove("dragging");drag.style.left="";drag.style.top="";}
  drag.addEventListener("pointercancel",resetDrag);
  drag.addEventListener("pointerup",e=>{if(!dragging)return;resetDrag();const target=document.elementFromPoint(e.clientX,e.clientY)?.closest(".choice");if(target)target.click();});
  // Scene table. pad = background music mood, mode = particle style
  const SCENES = {
    intro: { dur: 15, stage: 1, pad: "warm",   mode: "motes",  next: "decision", build: buildIntro, title: "Scene 1: The empty ending" },
    wrong: { dur: 20, stage: 3, pad: "dark",   mode: "ash",    next: "steps",    build: buildWrong, title: "Scene 2A: The wrong choice" },
    right: { dur: 20, stage: 3, pad: "bright", mode: "motes",  next: "steps",    build: buildRight, title: "Scene 2B: The responsible choice" },
    steps: { dur: 30, stage: 4, pad: "gentle", mode: "pollen", next: "final",    build: buildSteps, title: "Scene 3: Three simple steps" },
    final: { dur: 25, stage: 5, pad: "finale", mode: "pollen", next: "end",      build: buildFinal, title: "Scene 4: The final message" }
  };

  /* ---------- Particle canvas: floating light motes / ash / pollen ---------- */
  const P = {
    ctx: cv.getContext("2d"), parts: [], mode: "motes", w: 0, h: 0, time: 0,
    resize() {
      const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.w = r.width; this.h = r.height;
    },
    setMode(m) {
      this.mode = m;
      const rnd = seeded(7);
      this.parts = Array.from({ length: 46 }, () => ({
        x: rnd(), y: rnd(), r: .6 + rnd() * 2.4, ph: rnd() * 6.28,
        vy: (m === "ash" ? 1 : -1) * (.012 + rnd() * .035), vx: (rnd() - .5) * .01
      }));
    },
    step(dt) {
      const c = this.ctx; c.clearRect(0, 0, this.w, this.h);
      if (prefersReducedMotion) return;
      this.time += dt;
      const col = this.mode === "ash" ? "170,180,175" : this.mode === "pollen" ? "168,185,155" : "255,230,199";
      this.parts.forEach(p => {
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(this.time * .6 + p.ph) * .004) * dt;
        if (p.y < -.05) p.y = 1.05; if (p.y > 1.05) p.y = -.05;
        if (p.x < -.05) p.x = 1.05; if (p.x > 1.05) p.x = -.05;
        const a = (.25 + .35 * Math.sin(this.time * .9 + p.ph)) * (this.mode === "ash" ? .6 : 1);
        c.fillStyle = `rgba(${col},${Math.max(a, .05) * .25})`;
        c.beginPath(); c.arc(p.x * this.w, p.y * this.h, p.r * 3.2, 0, 6.283); c.fill();
        c.fillStyle = `rgba(${col},${Math.max(a, .08)})`;
        c.beginPath(); c.arc(p.x * this.w, p.y * this.h, p.r, 0, 6.283); c.fill();
      });
    }
  };
  if ("ResizeObserver" in window) new ResizeObserver(() => P.resize()).observe(cv);
  P.resize(); P.setMode("motes");

  // Mouse / touch parallax: moves layers slightly against the pointer
  ad.addEventListener("pointermove", e => {
    const r = ad.getBoundingClientRect();
    ad.style.setProperty("--px", ((e.clientX - r.left) / r.width - .5) * 2);
    ad.style.setProperty("--py", ((e.clientY - r.top) / r.height - .5) * 2);
  });

  /* ---------- Mounting a scene ---------- */
  function splitWords(el) {
    const text = el.textContent;
    el.setAttribute("aria-label", text.replace(/\n/g, " "));
    let i = 0;
    el.innerHTML = text.split("\n").map(line =>
      line.split(" ").map(w => `<span class="w" aria-hidden="true"><span style="--i:${i++}">${w}</span></span>`).join(" ")
    ).join("<br>");
  }

  function mount(id) {
    stopVoice();
    const sc = SCENES[id], built = sc.build();
    const tmp = document.createElement("div");
    tmp.innerHTML = built.html.trim();
    const el = tmp.firstElementChild;
    el.classList.add("enter");
    $$(".tx", el).forEach(splitWords);

    // Fade out the previous scene (crossfade)
    if (S.el) { const old = S.el; old.classList.add("leave"); setTimeout(() => old.remove(), 1100); }
    box.appendChild(el);

    S.id = id; S.t = 0; S.el = el;
    S.timed = $$("[data-in]", el).map(n => ({
      el: n, in: parseFloat(n.dataset.in), out: n.dataset.out ? parseFloat(n.dataset.out) : Infinity,
      sfx: n.dataset.sfx, on: false, off: false
    }));
    S.cues = built.cues.map(c => ({ t: c[0], name: c[1], arg: c[2], done: false }));
    S.vid = $("video", el);
    if (S.vid) {   // optional supporting footage: never required
      S.vid.addEventListener("error", () => { S.vid && S.vid.remove(); S.vid = null; });
      S.vid.play().catch(() => {});
    }
    $$("[data-store-link]", el).forEach(a => { a.href = CONFIG.STORE_LOCATOR_URL; });

    P.setMode(sc.mode);
    Sound.pad(sc.pad);
    setStage(sc.stage);
    announce(sc.title);
    updateUI();
  }

  /* ---------- Clock: runs every frame ---------- */
  function tick() {
    const sc = SCENES[S.id];
    S.timed.forEach(o => {
      if (!o.on && S.t >= o.in) {
        o.on = true; o.el.classList.add("on"); o.el.removeAttribute("inert");
        if (o.sfx) Sound.sfx(o.sfx);
        if(o.el.classList.contains("cine-sub")) speak(o.el.textContent);
        if (o.el.classList.contains("tx")) announce(o.el.getAttribute("aria-label"));
      }
      if (o.on && !o.off && S.t >= o.out) { o.off = true; o.el.classList.add("off"); }
    });
    S.cues.forEach(c => { if (!c.done && S.t >= c.t) { c.done = true; Sound.sfx(c.name, c.arg); } });
    if (S.t >= sc.dur) finishScene();
  }

  function loop(ts) {
    const dt = Math.min((ts - S.last) / 1000, 0.1);
    S.last = ts;
    if (S.mode === "playing" && !S.paused) { S.t += dt; tick(); updateUI(); }
    if (S.mode !== "idle" && !S.paused) P.step(dt);
    requestAnimationFrame(loop);
  }

  function finishScene() {
    const sc = SCENES[S.id];
    S.done += sc.dur; S.t = 0;
    if (sc.next === "decision") enterDecision();
    else if (sc.next === "end") enterEnd();
    else mount(sc.next);
  }

  /* ---------- Decision + ending ---------- */
  function enterDecision() {
    stopVoice();
    S.mode = "decision";
    ad.classList.add("is-frozen");             // storyline waits here
    decisionScreen.hidden = false;
    Sound.duck(true);
    speak("My future is in your hands. What will you choose?");
    setStage(2); updateUI();
    announce("Your beauty product is finished. What will you do next? Choose throw it away, or return it for recycling.");
    $("#choiceThrow").focus({ preventScroll: true });
  }
  function choose(branch) {
    if(S.mode !== "decision") return;
    stopVoice(); resetDrag(); Sound.sfx("click"); Sound.duck(false);
    decisionScreen.hidden = true;
    ad.classList.remove("is-frozen");
    S.mode = "playing";
    mount(branch === "throw" ? "wrong" : "right");
    updateUI();
  }
  $("#choiceThrow").addEventListener("click", () => choose("throw"));
  $("#choiceRecycle").addEventListener("click", () => choose("recycle"));

  function enterEnd() {
    stopVoice(); Sound.pause(); S.mode = "end"; S.done = TOTAL;
    setStage(5, true); updateUI();
    announce("Don't bin it. Bring it back. Give your empties a second life.");
  }

  /* ---------- Stage indicator ---------- */
  function setStage(current, allDone) {
    stageItems.forEach(li => {
      const n = Number(li.dataset.stage);
      li.classList.toggle("is-done", !!allDone || n < current);
      li.classList.toggle("is-current", !allDone && n === current);
      if (!allDone && n === current) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
    });
  }

  /* ---------- Controls ---------- */
  function updateUI() {
    const playing = S.mode === "playing";
    const elapsed = S.mode === "end" ? TOTAL : Math.min(TOTAL, S.done + (S.id && playing ? Math.min(S.t, SCENES[S.id].dur) : 0));
    bar.style.transform = `scaleX(${elapsed / TOTAL})`;
    barWrap.setAttribute("aria-valuenow", Math.round(elapsed));
    timeLabel.textContent = formatTime(elapsed) + " / " + formatTime(TOTAL);
    playBtn.classList.toggle("is-playing", playing && !S.paused);
    playBtn.setAttribute("aria-label", playing && !S.paused ? "Pause" : "Play");
    playBtn.disabled = S.mode === "decision";
    restartBtn.disabled = S.mode === "idle";
    bigPlay.hidden = !(playing && S.paused);
  }

  function setPaused(p) {
    if (S.mode !== "playing") return;
    S.paused = p;
    ad.classList.toggle("is-paused", p);       // freezes all CSS animations
    if (S.vid) { if (p) S.vid.pause(); else S.vid.play().catch(() => {}); }
    if (p) { Sound.pause(); if(speech) speech.pause(); } else { Sound.resume(); if(speech) speech.resume(); }   // audio stops and resumes with the timeline
    updateUI();
  }
  function togglePlay() {
    if (S.mode === "idle" || S.mode === "end") begin(); else setPaused(!S.paused);
  }

  const IMAGES = ["hero-products.png", "product-gift-basket.jpg", "recycling-station.jpg", "customer-recycling.jpg", "logo.png"];
  function preload() {
    if (S.loaded) return Promise.resolve();
    return Promise.all(IMAGES.map(f => new Promise(res => { const i = new Image(); i.onload = i.onerror = res; i.src = IMG + f; })))
      .then(() => { S.loaded = true; });
  }

  // Start (or restart) the whole experience. Always runs from a click, so sound is allowed.
  async function begin() {
    stopVoice(); resetDrag(); Sound.duck(false); Sound.init(); Sound.resume(); Sound.playMusic();
    startScreen.hidden = true; decisionScreen.hidden = true;
    loader.hidden = false;
    await preload();
    loader.hidden = true;
    box.innerHTML = ""; S.el = null; S.vid = null;
    ad.classList.remove("is-paused", "is-frozen");
    S.paused = false; S.done = 0; S.mode = "playing";
    mount("intro");
    updateUI();
  }

  $("#startBtn").addEventListener("click", begin);
  restartBtn.addEventListener("click", begin);
  playBtn.addEventListener("click", togglePlay);
  bigPlay.addEventListener("click", togglePlay);
  $("#playerMedia").addEventListener("click", e => { if (S.mode === "playing" && !e.target.closest("a,button")) setPaused(!S.paused); });
  box.addEventListener("click", e => { if (e.target.closest("[data-ad=replay]")) begin(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) setPaused(true); });   // never run while the tab is hidden

  // Volume / mute
  function syncVolumeUI() {
    const m = Sound.isMuted() || Sound.getVolume() === 0;
    muteBtn.classList.toggle("is-muted", m);
    muteBtn.setAttribute("aria-label", m ? "Unmute" : "Mute");
    volume.value = Sound.isMuted() ? 0 : Sound.getVolume();
    setRangeFill(volume, Number(volume.value));
  }
  muteBtn.addEventListener("click", () => {
    if (Sound.isMuted() || Sound.getVolume() === 0) { Sound.setMuted(false); if (Sound.getVolume() === 0) Sound.setVolume(.6); }
    else Sound.setMuted(true);
    if(Sound.isMuted()) stopVoice();
    syncVolumeUI();
  });
  volume.addEventListener("input", () => { Sound.setVolume(Number(volume.value)); Sound.setMuted(Number(volume.value) === 0); if(Sound.isMuted()) stopVoice(); syncVolumeUI(); });
  syncVolumeUI();

  // Fullscreen
  const canFs = !!(player.requestFullscreen || player.webkitRequestFullscreen);
  if (!canFs) fsBtn.hidden = true;
  function toggleFullscreen() {
    if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else if (canFs) (player.requestFullscreen || player.webkitRequestFullscreen).call(player);
  }
  fsBtn.addEventListener("click", toggleFullscreen);

  // Keyboard shortcuts (focus must be inside the player)
  player.addEventListener("keydown", e => {
    const tag = e.target.tagName, key = e.key.toLowerCase();
    if (key === "m") { muteBtn.click(); e.preventDefault(); }
    else if (key === "f") { toggleFullscreen(); e.preventDefault(); }
    else if ((e.key === " " || key === "k") && tag !== "BUTTON" && tag !== "INPUT" && tag !== "A") { togglePlay(); e.preventDefault(); }
  });

  // Ready
  setStage(0); updateUI();
  requestAnimationFrame(ts => { S.last = ts; requestAnimationFrame(loop); });
  window.__adDebug = { S, SCENES };    // handy for testing in the browser console
}

/* =====================================================================
   5. INSTAGRAM STORIES VIEWER
   ===================================================================== */
function initStories() {
  const screen = $("#storyScreen");
  const slides = $$(".story", screen);
  const hotspotLayer = $("#hotspots");
  const segments = $$("#storyProgress span");
  const countEl = $("#storyCount"), statusEl = $("#storyStatus");
  const feedback = $("#pollFeedback"), feedbackText = $("#pollText");
  const total = slides.length;
  let index = 0;
  let pollAnswer = null;

  if (CONFIG.SHOW_HOTSPOTS) hotspotLayer.classList.add("is-debug");

  // Show a helpful message if a PNG is missing
  slides.forEach(slide => {
    const img = $("img", slide);
    img.addEventListener("error", () => { img.style.visibility = "hidden"; $(".story__missing", slide).hidden = false; });
  });

  // ---- Build hotspots from the STORIES config ----
  STORIES.forEach((story, storyIndex) => {
    story.hotspots.forEach(spot => {
      // The last story's hotspot is a real link (opens in a new tab); the others are buttons
      const el = document.createElement(spot.action === "store" ? "a" : "button");
      el.className = "hotspot";
      el.dataset.story = String(storyIndex);
      el.setAttribute("aria-label", spot.label);
      el.style.left = spot.x + "%";
      el.style.top = spot.y + "%";
      el.style.width = spot.w + "%";
      el.style.height = spot.h + "%";
      el.hidden = storyIndex !== 0;

      if (spot.action === "store") {
        el.href = CONFIG.STORE_LOCATOR_URL;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        el.type = "button";
        el.addEventListener("click", () => {
          if (spot.action === "next") goTo(index + 1);
          if (spot.action === "poll") choosePoll(spot.answer, el);
        });
      }
      hotspotLayer.appendChild(el);
    });
  });
  const hotspotEls = $$(".hotspot", hotspotLayer);

  // ---- Show story number n ----
  function goTo(n) {
    n = Math.max(0, Math.min(total - 1, n));
    index = n;

    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === n);
      slide.classList.toggle("is-before", i < n);
      slide.setAttribute("aria-hidden", String(i !== n));
    });
    segments.forEach((seg, i) => {
      seg.classList.toggle("is-done", i < n);
      seg.classList.toggle("is-current", i === n);
    });
    hotspotEls.forEach(h => { h.hidden = Number(h.dataset.story) !== n; });

    countEl.textContent = "Story " + (n + 1) + " of " + total;
    statusEl.textContent = "Story " + (n + 1) + " of " + total + ": " + STORIES[n].name;
    $("#storyPrev").disabled = n === 0;
    $("#storyNext").disabled = n === total - 1;

    // The poll reply panel belongs to story 2 only
    if (n !== 1) feedback.hidden = true;
    else if (pollAnswer) feedback.hidden = false;
  }

  // ---- Simulated individual poll (nothing is stored or counted) ----
  function choosePoll(answer, button) {
    pollAnswer = answer;
    $$(".hotspot", hotspotLayer).forEach(h => h.classList.remove("is-selected"));
    button.classList.add("is-selected");
    feedbackText.textContent = POLL_REPLIES[answer];
    feedback.hidden = false;
    feedback.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion ? "auto" : "smooth" });
  }
  $("#pollContinue").addEventListener("click", () => goTo(2));

  // ---- Buttons ----
  $("#storyPrev").addEventListener("click", () => goTo(index - 1));
  $("#storyNext").addEventListener("click", () => goTo(index + 1));
  $("#tapPrev").addEventListener("click", () => goTo(index - 1));
  $("#tapNext").addEventListener("click", () => goTo(index + 1));
  $("#storyReplay").addEventListener("click", () => {
    pollAnswer = null;
    feedback.hidden = true;
    hotspotEls.forEach(h => h.classList.remove("is-selected"));
    goTo(0);
  });

  // ---- Keyboard: arrow keys when the phone has focus ----
  $("#storyViewer").addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { goTo(index + 1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { goTo(index - 1); e.preventDefault(); }
  });

  // ---- Touch: swipe left / right ----
  let touchStartX = null;
  screen.addEventListener("touchstart", e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  screen.addEventListener("touchend", e => {
    if (touchStartX === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 50) goTo(dx < 0 ? index + 1 : index - 1);
  }, { passive: true });

  goTo(0);
}

/* =====================================================================
   6. START EVERYTHING
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  applyStoreLinks();
  initNavigation();
  initReveal();
  initAdPlayer();
  initStories();
});
