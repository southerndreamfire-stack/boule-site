(() => {
  'use strict';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 1. MOBILE NAV & SCROLL REVEAL ==================== */
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      navLinks.classList.remove('is-open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }));
  }

  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ==================== 2. HERO 16-BIT ANIMATED WORLD CANVAS + VISUAL QUESTIONS ==================== */
  const worldStage = document.getElementById('world-stage');
  const stageViewport = document.getElementById('stage-viewport');
  const subjectPill = document.getElementById('hq-subject-pill');
  const masteryLabel = document.getElementById('hq-mastery-label');
  const masteryFill = document.getElementById('hq-mastery-fill');
  const speechEl = document.getElementById('stage-speech-text');

  let currentHeroMode = 'story';
  let currentSubject = 'biology';
  let activeHeroComp = 'fern';
  let masteryPct = 62;

  const SUBJECT_META = {
    biology: { pill: 'Biology · Cell Structure', comp: 'fern', quote: '“Tap the green organelle catching sunlight!”' },
    maths: { pill: 'Maths · Linear Equations', comp: 'ember', quote: '“Pick x to bring both pans level!”' },
    physics: { pill: 'Physics · Electric Circuits', comp: 'luna', quote: '“Divide voltage by resistance: 12 ÷ 4.”' }
  };

  // Preload 16-bit companion sprites for live canvas walk/hop animation
  const compSprites = {};
  ['fern', 'ember', 'luna'].forEach(name => {
    const im = new Image();
    im.src = '/assets/img/companion-' + name + '-16bit.webp';
    compSprites[name] = im;
  });

  // Confetti / celebration particles triggered on correct answers
  const confetti = [];
  let compCelebrateTimer = 0;

  function triggerWorldCelebration() {
    compCelebrateTimer = 1.6;
    const colors = ['#D9F5BB', '#F4C76B', '#70E088', '#8ED8FF', '#FFFFFF'];
    for (let i = 0; i < 34; i++) {
      const ang = (Math.PI * 2 * i) / 34 + (Math.random() - 0.5) * 0.3;
      const spd = 1.4 + Math.random() * 3.2;
      confetti.push({
        x: 0.5 + (Math.random() - 0.5) * 0.12,
        y: 0.84,
        vx: Math.cos(ang) * spd * 0.004,
        vy: Math.sin(ang) * spd * 0.004 - 0.006,
        size: 4 + Math.floor(Math.random() * 4),
        color: colors[i % colors.length],
        life: 1.0
      });
    }
  }

  function setHeroCompanion(name, quote, celebrate) {
    activeHeroComp = name;
    if (speechEl && quote) speechEl.textContent = quote;
    if (celebrate) triggerWorldCelebration();
  }

  function bumpMastery(target) {
    masteryPct = Math.max(masteryPct, target);
    if (masteryLabel) masteryLabel.textContent = 'Mastery ' + masteryPct + '%';
    if (masteryFill) masteryFill.style.width = masteryPct + '%';
  }

  function setHeroMode(mode) {
    currentHeroMode = mode === 'focus' ? 'focus' : 'story';
    if (worldStage) worldStage.setAttribute('data-mode', currentHeroMode);
    document.querySelectorAll('[data-hero-mode]').forEach(b => {
      const active = b.getAttribute('data-hero-mode') === currentHeroMode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  }

  document.querySelectorAll('[data-hero-mode]').forEach(btn => {
    btn.addEventListener('click', () => setHeroMode(btn.getAttribute('data-hero-mode')));
  });
  document.querySelectorAll('[data-jump-mode]').forEach(link => {
    link.addEventListener('click', () => setHeroMode(link.getAttribute('data-jump-mode')));
  });

  document.querySelectorAll('.subject-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentSubject = btn.getAttribute('data-subject') || 'biology';
      if (worldStage) worldStage.setAttribute('data-subject', currentSubject);
      document.querySelectorAll('.subject-tab').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.hq-panel').forEach(p => {
        p.classList.toggle('is-active', p.getAttribute('data-panel') === currentSubject);
      });
      const meta = SUBJECT_META[currentSubject];
      if (subjectPill && meta) subjectPill.textContent = meta.pill;
      if (meta) setHeroCompanion(meta.comp, meta.quote, false);
    });
  });

  // Biology Interactive Plant Cell
  const bioFeedback = document.getElementById('bio-feedback');
  const bioSparkle = document.getElementById('bio-sparkle');
  const BIO_RESPONSES = {
    chloroplast: { ok: true, msg: '✓ Spot on! Chloroplasts absorb sunlight to produce glucose and O₂.', quote: '“Clean solve! Photosynthesis unlocked.”' },
    nucleus: { ok: false, msg: 'Close — the nucleus stores DNA and directs cell activity. Try the green organelle!', quote: '“Hint: look for the chlorophyll stacks.”' },
    mitochondrion: { ok: false, msg: 'Mitochondria release energy via respiration. Which organelle captures sunlight?', quote: '“Almost — respiration vs photosynthesis!”' },
    vacuole: { ok: false, msg: 'The central vacuole stores water and keeps the cell firm. Try another!', quote: '“Look where the sunbeam lands!”' }
  };

  function handleBioChoice(org) {
    const info = BIO_RESPONSES[org];
    if (!info) return;
    document.querySelectorAll('[data-org-choice]').forEach(b => {
      const hit = b.getAttribute('data-org-choice') === org;
      b.classList.toggle('is-selected', hit);
      b.classList.toggle('is-ok', hit && info.ok);
      b.classList.toggle('is-hint', hit && !info.ok);
    });
    if (bioFeedback) {
      bioFeedback.textContent = info.msg;
      bioFeedback.className = 'hq-feedback ' + (info.ok ? 'is-ok' : 'is-hint');
    }
    if (bioSparkle) bioSparkle.setAttribute('opacity', info.ok ? '1' : '0');
    setHeroCompanion('fern', info.quote, info.ok);
    if (info.ok) bumpMastery(78);
  }

  document.querySelectorAll('.organelle-hotspot').forEach(el => {
    const org = el.getAttribute('data-org');
    el.addEventListener('click', () => handleBioChoice(org));
    el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleBioChoice(org); } });
  });
  document.querySelectorAll('[data-org-choice]').forEach(btn => {
    btn.addEventListener('click', () => handleBioChoice(btn.getAttribute('data-org-choice')));
  });

  // Maths Interactive Balance Scale with Real Spring-Damped Physics
  const scaleBeam = document.getElementById('scale-beam-group');
  const scaleLhsText = document.getElementById('scale-lhs-text');
  const scaleX1 = document.getElementById('scale-x1');
  const scaleX2 = document.getElementById('scale-x2');
  const mathsFeedback = document.getElementById('maths-feedback');

  let beamAngle = -10;
  let beamTarget = -10;
  let beamVel = 0;

  if (scaleBeam) {
    scaleBeam.style.transition = 'none';
    if (!prefersReduced) {
      (function animateScale() {
        const force = (beamTarget - beamAngle) * 0.14;
        beamVel = (beamVel + force) * 0.80;
        beamAngle += beamVel;
        scaleBeam.style.transform = 'rotate(' + beamAngle.toFixed(2) + 'deg)';
        requestAnimationFrame(animateScale);
      })();
    }
  }

  document.querySelectorAll('[data-x-val]').forEach(btn => {
    btn.addEventListener('click', () => {
      const x = Number(btn.getAttribute('data-x-val'));
      const lhs = 2 * x + 3;
      const diff = lhs - 11;
      beamTarget = Math.max(-12, Math.min(12, diff * -2.6));
      beamVel += (beamTarget > beamAngle ? 1.8 : -1.8);
      if (prefersReduced && scaleBeam) scaleBeam.style.transform = 'rotate(' + beamTarget.toFixed(1) + 'deg)';
      if (scaleX1) scaleX1.textContent = String(x);
      if (scaleX2) scaleX2.textContent = String(x);
      if (scaleLhsText) scaleLhsText.textContent = 'Left: 2(' + x + ')+3 = ' + lhs;

      const ok = lhs === 11;
      document.querySelectorAll('[data-x-val]').forEach(b => {
        const hit = b === btn;
        b.classList.toggle('is-selected', hit);
        b.classList.toggle('is-ok', hit && ok);
        b.classList.toggle('is-hint', hit && !ok);
      });
      if (mathsFeedback) {
        mathsFeedback.textContent = ok
          ? '✓ Balanced! 2(4) + 3 = 11 — equilibrium achieved.'
          : (lhs < 11 ? 'Left pan is too light (' + lhs + ' < 11). Try a larger x.' : 'Left pan is too heavy (' + lhs + ' > 11). Try a smaller x.');
        mathsFeedback.className = 'hq-feedback ' + (ok ? 'is-ok' : 'is-hint');
      }
      setHeroCompanion('ember', ok ? '“Boom! Perfectly level at x = 4.”' : '“Watch the beam swing — adjust x!”', ok);
      if (ok) bumpMastery(86);
    });
  });

  // Physics Interactive Simple Circuit (12V / 4Ω = 3A)
  const circuitFlow = document.getElementById('circuit-flow');
  const circuitBulb = document.getElementById('circuit-bulb');
  const circuitRays = document.getElementById('circuit-rays');
  const circuitAmmeter = document.getElementById('circuit-ammeter');
  const physicsFeedback = document.getElementById('physics-feedback');

  document.querySelectorAll('[data-i-val]').forEach(btn => {
    btn.addEventListener('click', () => {
      const iVal = Number(btn.getAttribute('data-i-val'));
      const ok = iVal === 3;
      if (circuitAmmeter) circuitAmmeter.textContent = iVal + ' A';
      if (circuitFlow) {
        circuitFlow.setAttribute('opacity', ok ? '1' : '0.3');
        circuitFlow.classList.toggle('is-flowing', ok);
      }
      if (circuitBulb) circuitBulb.setAttribute('fill', ok ? '#F4C76B' : '#F8F7F2');
      if (circuitRays) circuitRays.setAttribute('opacity', ok ? '1' : '0');
      document.querySelectorAll('[data-i-val]').forEach(b => {
        const hit = b === btn;
        b.classList.toggle('is-selected', hit);
        b.classList.toggle('is-ok', hit && ok);
        b.classList.toggle('is-hint', hit && !ok);
      });
      if (physicsFeedback) {
        physicsFeedback.textContent = ok
          ? '✓ Circuit live! I = 12 V ÷ 4 Ω = 3 A.'
          : 'Check Ohm’s Law: I = V ÷ R = 12 ÷ 4.';
        physicsFeedback.className = 'hq-feedback ' + (ok ? 'is-ok' : 'is-hint');
      }
      setHeroCompanion('luna', ok ? '“Steady current. Clean precision.”' : '“Divide 12 volts by 4 ohms.”', ok);
      if (ok) bumpMastery(92);
    });
  });

  // 60fps Multi-Layered 16-Bit World Canvas (sunbeams/stars, pond sparkles, drifting leaves/fireflies, walking/hopping pixel companion!)
  const canvas = document.getElementById('hero-world-canvas');
  if (canvas && stageViewport) {
    const ctx = canvas.getContext('2d');
    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00045 + 0.00018,
      vy: (i % 2 === 0 ? -1 : 1) * (0.00018 + Math.random() * 0.00028),
      size: i % 3 === 0 ? 4 : 3,
      phase: Math.random() * Math.PI * 2,
      kind: i % 4 === 0 ? 'leaf' : 'mote'
    }));
    const waterGlints = Array.from({ length: 10 }, () => ({
      x: 0.74 + Math.random() * 0.22,
      y: 0.44 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2
    }));
    const stars = Array.from({ length: 24 }, () => ({
      x: Math.random(),
      y: 0.03 + Math.random() * 0.22,
      phase: Math.random() * Math.PI * 2
    }));

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = stageViewport.clientWidth * dpr;
      canvas.height = stageViewport.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastTs = performance.now();
    function renderWorld(now) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const w = stageViewport.clientWidth;
      const h = stageViewport.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (currentHeroMode === 'focus') {
        if (!prefersReduced) requestAnimationFrame(renderWorld);
        return;
      }
      if (currentHeroMode === 'story') {
        // Sweeping dappled sunbeams
        const beamShift = Math.sin(now * 0.0005) * 24;
        const grad = ctx.createLinearGradient(0, 0, w * 0.6, h * 0.8);
        grad.addColorStop(0, 'rgba(244, 199, 107, 0.16)');
        grad.addColorStop(1, 'rgba(244, 199, 107, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(w * 0.05 + beamShift, 0);
        ctx.lineTo(w * 0.28 + beamShift, 0);
        ctx.lineTo(w * 0.62 + beamShift, h);
        ctx.lineTo(w * 0.34 + beamShift, h);
        ctx.closePath();
        ctx.fill();

        // Pulsing golden aura on the beacon shrine
        const pulse = 0.5 + 0.5 * Math.sin(now * 0.003);
        const bx = w * 0.67, by = h * 0.38;
        const bg = ctx.createRadialGradient(bx, by, 2, bx, by, 34 + pulse * 14);
        bg.addColorStop(0, 'rgba(244, 199, 107, 0.42)');
        bg.addColorStop(1, 'rgba(244, 199, 107, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(bx, by, 48, 0, Math.PI * 2);
        ctx.fill();
      } else if (false) {
        // Twinkling pixel stars
        for (const s of stars) {
          const a = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(now * 0.0035 + s.phase));
          ctx.fillStyle = 'rgba(217, 245, 187, ' + a.toFixed(2) + ')';
          ctx.fillRect(Math.round(s.x * w), Math.round(s.y * h), 3, 3);
        }
      }

      // Pond water sparkles (Cozy & Odyssey)
      if (currentHeroMode === 'story') {
        for (const g of waterGlints) {
          const a = Math.max(0, Math.sin(now * 0.004 + g.phase));
          if (a > 0.35) {
            ctx.fillStyle = false
              ? 'rgba(142, 216, 255, ' + (a * 0.85).toFixed(2) + ')'
              : 'rgba(255, 255, 255, ' + (a * 0.85).toFixed(2) + ')';
            ctx.fillRect(Math.round(g.x * w), Math.round(g.y * h), 5, 2);
          }
        }
      }

      // Drifting pixel leaves / fireflies
      for (const m of motes) {
        if (!prefersReduced) {
          m.x += m.vx;
          m.y += m.vy + Math.sin(now * 0.002 + m.phase) * 0.00018;
          if (m.x > 1.04) m.x = -0.04;
          if (m.x < -0.04) m.x = 1.04;
          if (m.y > 1.04) m.y = -0.04;
          if (m.y < -0.04) m.y = 1.04;
        }
        const alpha = 0.35 + 0.6 * (0.5 + 0.5 * Math.sin(now * 0.003 + m.phase));
        const px = Math.round(m.x * w);
        const py = Math.round(m.y * h);
        if (false) {
          ctx.fillStyle = m.kind === 'leaf'
            ? 'rgba(244, 199, 107, ' + alpha.toFixed(2) + ')'
            : 'rgba(217, 245, 187, ' + alpha.toFixed(2) + ')';
          ctx.fillRect(px, py, m.size, m.size);
        } else {
          ctx.fillStyle = m.kind === 'leaf'
            ? 'rgba(112, 224, 136, ' + alpha.toFixed(2) + ')'
            : 'rgba(244, 199, 107, ' + alpha.toFixed(2) + ')';
          ctx.fillRect(px, py, m.size, m.size);
        }
      }

      // LIVE ANIMATED 16-BIT PIXEL COMPANION WALKING & HOPPING ALONG THE PATH
      const sp = compSprites[activeHeroComp];
      if (sp && sp.complete && sp.naturalWidth > 0) {
        const cycle = prefersReduced ? 0.5 : (now * 0.00038) % (Math.PI * 2);
        // Patrol left <-> right along bottom clearing path
        const pathX = 0.14 + (0.5 + 0.5 * Math.sin(cycle)) * 0.66;
        const facingLeft = Math.cos(cycle) < 0;
        const hopPhase = prefersReduced ? 0 : Math.abs(Math.sin(now * 0.009));
        const celebrateJump = compCelebrateTimer > 0 ? Math.abs(Math.sin(now * 0.022)) * 18 : 0;
        if (compCelebrateTimer > 0) compCelebrateTimer = Math.max(0, compCelebrateTimer - dt);

        const hopY = hopPhase * 9 + celebrateJump;
        const spriteSize = Math.min(68, Math.max(54, w * 0.12));
        const cx = pathX * w;
        const groundY = h - 18;

        // Ground shadow shrinks as companion hops
        const shadowScale = Math.max(0.55, 1 - hopY / 42);
        ctx.fillStyle = 'rgba(10, 35, 30, 0.36)';
        ctx.beginPath();
        ctx.ellipse(cx, groundY, (spriteSize * 0.34) * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Squash-and-stretch + step tilt
        const squashX = 1 + (0.5 - hopPhase) * 0.07;
        const squashY = 1 - (0.5 - hopPhase) * 0.07;
        const tilt = prefersReduced ? 0 : Math.sin(now * 0.009) * 0.07;

        ctx.save();
        ctx.translate(cx, groundY - hopY);
        ctx.rotate(tilt);
        ctx.scale(facingLeft ? -squashX : squashX, squashY);
        ctx.drawImage(sp, -spriteSize / 2, -spriteSize + 4, spriteSize, spriteSize);
        ctx.restore();

        // Periodic pixel sparkle emote above companion
        if (compCelebrateTimer > 0 || Math.sin(now * 0.0025) > 0.72) {
          const sx = Math.round(cx + 22);
          const sy = Math.round(groundY - spriteSize - hopY + 4);
          ctx.fillStyle = '#F4C76B';
          ctx.fillRect(sx, sy - 4, 3, 11);
          ctx.fillRect(sx - 4, sy, 11, 3);
        }
      }

      // Pixel confetti bursts on solve
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.00024;
        p.life -= dt * 0.9;
        if (p.life <= 0) { confetti.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x * w), Math.round(p.y * h), p.size, p.size);
        ctx.globalAlpha = 1;
      }

      if (!prefersReduced) requestAnimationFrame(renderWorld);
    }
    requestAnimationFrame(renderWorld);
  }

  /* ==================== 3. COUNTRY-FILTERED OFFICIAL CURRICULA MARQUEE ==================== */
  const COUNTRY_MARQUEE = {
    au: {
      sub: 'Official Australian curriculum authorities & state boards',
      items: [
        { type: 'word', text: 'ACARA', tag: 'National' },
        { type: 'img', src: '/assets/img/boards/nesa.png', alt: 'NESA New South Wales' },
        { type: 'img', src: '/assets/img/boards/vcaa.png', alt: 'VCAA Victoria' },
        { type: 'img', src: '/assets/img/boards/qcaa.png', alt: 'QCAA Queensland' },
        { type: 'word', text: 'SCSA WA', tag: 'WA' },
        { type: 'word', text: 'SACE', tag: 'SA' },
        { type: 'word', text: 'TASC', tag: 'TAS' },
        { type: 'word', text: 'ACT BSSS', tag: 'ACT' }
      ]
    },
    uk: {
      sub: 'Official UK curriculum authorities & exam boards',
      items: [
        { type: 'word', text: 'UK DfE', tag: 'England' },
        { type: 'img', src: '/assets/img/boards/aqa.svg', alt: 'AQA' },
        { type: 'img', src: '/assets/img/boards/pearson.svg', alt: 'Pearson Edexcel' },
        { type: 'img', src: '/assets/img/boards/ocr.svg', alt: 'Cambridge OCR' },
        { type: 'word', text: 'WJEC', tag: 'Wales' },
        { type: 'img', src: '/assets/img/boards/sqa.png', alt: 'SQA Scotland' },
        { type: 'word', text: 'CCEA', tag: 'N. Ireland' }
      ]
    },
    in: {
      sub: 'Official Indian national & state education boards',
      items: [
        { type: 'img', src: '/assets/img/boards/ncert.svg', alt: 'NCERT India' },
        { type: 'img', src: '/assets/img/boards/cbse.svg', alt: 'CBSE India' },
        { type: 'img', src: '/assets/img/boards/cisce.png', alt: 'CISCE India' },
        { type: 'word', text: 'MSBSHSE', tag: 'Maharashtra' },
        { type: 'word', text: 'TNSCERT', tag: 'Tamil Nadu' },
        { type: 'word', text: 'KSEAB', tag: 'Karnataka' },
        { type: 'word', text: 'UPMSP', tag: 'Uttar Pradesh' }
      ]
    },
    pk: {
      sub: 'Official Pakistani federal, provincial & international boards',
      items: [
        { type: 'img', src: '/assets/img/boards/fbise.png', alt: 'FBISE Pakistan' },
        { type: 'word', text: 'NCC Pakistan', tag: 'National' },
        { type: 'img', src: '/assets/img/boards/cambridge.svg', alt: 'Cambridge International' },
        { type: 'word', text: 'BISE Lahore', tag: 'Punjab' },
        { type: 'word', text: 'BSEK Karachi', tag: 'Sindh' },
        { type: 'word', text: 'BISE Peshawar', tag: 'KP' }
      ]
    }
  };

  function renderCountryMarquee(code) {
    const cfg = COUNTRY_MARQUEE[code] || COUNTRY_MARQUEE.au;
    const track = document.getElementById('boards-marquee-track');
    const subEl = document.querySelector('.marquee-sub');
    if (subEl) subEl.textContent = cfg.sub;
    if (!track) return;

    const buildGroup = (hidden) => cfg.items.map(it => {
      const wrap = document.createElement('div');
      wrap.className = 'marquee-item';
      if (hidden) wrap.setAttribute('aria-hidden', 'true');
      if (it.type === 'img') {
        const img = document.createElement('img');
        img.src = it.src;
        img.alt = hidden ? '' : it.alt;
        img.loading = 'eager';
        wrap.appendChild(img);
      } else {
        const w = document.createElement('span');
        w.className = 'board-wordmark';
        w.textContent = it.text;
        const t = document.createElement('span');
        t.className = 'board-tag';
        t.textContent = it.tag;
        wrap.appendChild(w);
        wrap.appendChild(t);
      }
      return wrap;
    });

    track.innerHTML = '';
    // 2 copies per half-track (4 total) guarantees seamless infinite scroll with zero gaps even on ultra-wide screens
    [false, true, true, true].forEach(hidden => {
      buildGroup(hidden).forEach(el => track.appendChild(el));
    });
  }

  /* ==================== 4. CASCADING CURRICULUM PICKER (LAZY-LOADED REAL DATA) ==================== */
  const countryCache = {};
  let selectedCountry = 'au';
  let selectedCourseObj = null;

  const regionSelect = document.getElementById('explorer-region');
  const yearSelect = document.getElementById('explorer-year');
  const searchInput = document.getElementById('explorer-search');
  const boardsResults = document.getElementById('boards-results');
  const selectionBar = document.getElementById('picker-selection-bar');
  const selectionText = document.getElementById('picker-selection-text');
  const prefillCta = document.getElementById('picker-prefill-cta');
  const audTabLearner = document.getElementById('aud-tab-learner');

  const COUNTRY_LABELS = { au: 'Australia', uk: 'United Kingdom', in: 'India', pk: 'Pakistan' };
  const LABEL_TO_CODE = { 'Australia': 'au', 'United Kingdom': 'uk', 'India': 'in', 'Pakistan': 'pk' };
  const DEFAULT_REGION = { au: 'NSW', uk: 'England', in: 'National', pk: 'Federal/ICT' };
  const COUNTRY_SUMMARY = {
    au: { stats: '1,279 official courses · 8 states & territories' },
    uk: { stats: '1,144 official courses · 4 nations' },
    in: { stats: '820 official courses · 36 states & UTs' },
    pk: { stats: '616 official courses · 7 regions & federal' }
  };

  function flagMarkup(code) {
    const btn = document.querySelector('.flag-pill[data-country="' + code + '"] .flag-svg');
    return btn ? btn.outerHTML : '';
  }

  function syncCountryAcrossPage(code) {
    if (audTabLearner) audTabLearner.textContent = code === 'uk' ? 'Pupils' : 'Students';
    renderTeacherHeatmap(code);
    renderCountryMarquee(code);

    document.querySelectorAll('.flag-pill').forEach(btn => {
      const active = btn.getAttribute('data-country') === code;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    document.querySelectorAll('.country-tab').forEach(tab => {
      const active = tab.getAttribute('data-country') === code;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const summary = COUNTRY_SUMMARY[code];
    const nameEl = document.getElementById('country-summary-name');
    const statsEl = document.getElementById('country-summary-stats');
    const boardsEl = document.getElementById('country-summary-boards');
    const flagEl = document.getElementById('country-summary-flag');
    if (nameEl) nameEl.textContent = COUNTRY_LABELS[code] || code;
    if (statsEl && summary) statsEl.textContent = summary.stats;
    if (flagEl) flagEl.innerHTML = flagMarkup(code);
    if (boardsEl && summary) {
      boardsEl.innerHTML = '';
      summary.boards.forEach(b => {
        const chip = document.createElement('span');
        chip.className = 'country-board-chip';
        chip.textContent = b;
        boardsEl.appendChild(chip);
      });
    }

    const badge = document.querySelector('.hero-badge span:last-child');
    if (badge) badge.textContent = COUNTRY_LABELS[code] + ' · official curriculum';

    const label = COUNTRY_LABELS[code];
    document.querySelectorAll('select[name="country"]').forEach(sel => {
      if ([...sel.options].some(o => o.value === label)) sel.value = label;
    });

    try { localStorage.setItem('boule_country', code); } catch {}
  }

  async function applyCountry(code) {
    if (!COUNTRY_LABELS[code]) return;
    selectedCountry = code; showAllCourses = false;
    if (searchInput) searchInput.value = '';
    if (selectionBar) selectionBar.hidden = true;
    selectedCourseObj = null;
    syncCountryAcrossPage(code);
    try {
      const data = await loadCountry(code);
      populateRegions(data);
    } catch {
      if (boardsResults) boardsResults.innerHTML = '<div class="board-card">Official verified curricula across Australia, UK, India, and Pakistan.</div>';
    }
  }

  async function loadCountry(code) {
    if (countryCache[code]) return countryCache[code];
    if (boardsResults) boardsResults.innerHTML = '<div class="board-card">Loading official ' + (COUNTRY_LABELS[code] || code) + ' syllabus…</div>';
    const res = await fetch('/assets/data/picker-' + code + '.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    countryCache[code] = data;
    return data;
  }

  function populateRegions(data) {
    if (!regionSelect || !data) return;
    const regions = Object.keys(data.regions || {});
    regionSelect.innerHTML = '';
    regions.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      regionSelect.appendChild(opt);
    });
    const pref = DEFAULT_REGION[selectedCountry];
    if (pref && regions.includes(pref)) regionSelect.value = pref;
    populateYears(data);
  }

  function populateYears(data) {
    if (!yearSelect || !regionSelect || !data) return;
    const rObj = data.regions[regionSelect.value] || {};
    const years = Object.keys(rObj);
    yearSelect.innerHTML = '';
    years.forEach(y => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      yearSelect.appendChild(opt);
    });
    const niceYear = years.find(y => /Year 7|Year 10|Grade 9|Class 10/i.test(y)) || years[0];
    if (niceYear) yearSelect.value = niceYear;
    renderBoards(data);
  }

  function selectCourse(boardName, courseName) {
    selectedCourseObj = {
      country: COUNTRY_LABELS[selectedCountry] || selectedCountry,
      region: regionSelect ? regionSelect.value : '',
      year: yearSelect ? yearSelect.value : '',
      board: boardName,
      course: courseName
    };
    const summary = selectedCourseObj.country + ' · ' + selectedCourseObj.region + ' · ' + selectedCourseObj.year + ' · ' + courseName;
    if (selectionText) selectionText.textContent = summary;
    if (selectionBar) selectionBar.hidden = false;
    const footerCountry = document.getElementById('footer-country');
    const footerCtx = document.getElementById('footer-curriculum-context');
    const prefillPill = document.getElementById('waitlist-prefill-pill');
    if (footerCountry) footerCountry.value = selectedCourseObj.country;
    if (footerCtx) footerCtx.value = summary;
    if (prefillPill) {
      prefillPill.textContent = 'Selected syllabus: ' + summary;
      prefillPill.hidden = false;
    }
  }

  let showAllCourses = false;
  const moreWrap = document.getElementById('syllabus-more-wrap');
  const moreBtn = document.getElementById('syllabus-more-btn');
  if (moreBtn) {
    moreBtn.addEventListener('click', () => {
      showAllCourses = !showAllCourses;
      renderBoards(countryCache[selectedCountry]);
    });
  }

  function shortAuthority(raw) {
    if (!raw) return 'Official';
    const known = ['ACARA', 'NESA', 'VCAA', 'QCAA', 'SCSA', 'SACE', 'TASC', 'BSSS', 'DfE', 'AQA', 'Edexcel', 'Pearson', 'OCR', 'WJEC', 'SQA', 'CCEA', 'NCERT', 'CBSE', 'CISCE', 'FBISE', 'NCC', 'Cambridge', 'BISE'];
    for (const k of known) {
      if (new RegExp('\\b' + k + '\\b', 'i').test(raw)) return k;
    }
    const clean = raw.split(/[—–\-(]/)[0].trim();
    return clean.length > 16 ? clean.slice(0, 15).trim() + '…' : clean;
  }

  function renderBoards(data) {
    if (!boardsResults || !regionSelect || !yearSelect || !data) return;
    const rObj = data.regions[regionSelect.value] || {};
    const boards = rObj[yearSelect.value] || [];
    const q = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : '');

    // Flatten into deduplicated clean course rows with short authority tag
    const flat = [];
    const seen = new Set();
    boards.forEach(b => {
      const auth = shortAuthority(b.b);
      b.s.forEach(c => {
        const hay = (c.n + ' ' + auth + ' ' + b.b).toLowerCase();
        if (q && !hay.includes(q)) return;
        const key = (c.n + '|' + auth).toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        flat.push({ name: c.n, auth, fullBoard: b.b });
      });
    });

    boardsResults.innerHTML = '';
    if (flat.length === 0) {
      boardsResults.innerHTML = '<div class="course-empty">No courses matched “' + q.replace(/</g, '&lt;') + '”. Clear filter to view all courses.</div>';
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    const CAP = 9;
    const visible = (showAllCourses || q) ? flat : flat.slice(0, CAP);
    visible.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'course-tile';
      if (selectedCourseObj && selectedCourseObj.course === item.name && selectedCourseObj.board === item.fullBoard) {
        btn.classList.add('is-picked');
      }
      const title = document.createElement('span');
      title.className = 'course-tile-name';
      title.textContent = item.name;
      const tag = document.createElement('span');
      tag.className = 'course-tile-auth';
      tag.textContent = item.auth;
      btn.appendChild(title);
      btn.appendChild(tag);
      btn.addEventListener('click', () => {
        boardsResults.querySelectorAll('.course-tile.is-picked').forEach(el => el.classList.remove('is-picked'));
        btn.classList.add('is-picked');
        selectCourse(item.fullBoard, item.name);
      });
      boardsResults.appendChild(btn);
    });

    if (moreWrap && moreBtn) {
      if (!q && flat.length > CAP) {
        moreWrap.hidden = false;
        moreBtn.textContent = showAllCourses ? 'Show fewer courses' : 'Show all ' + flat.length + ' courses';
      } else {
        moreWrap.hidden = true;
      }
    }
  }

  document.querySelectorAll('.country-tab').forEach(tab => {
      const active = tab.getAttribute('data-country') === code;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const summary = COUNTRY_SUMMARY[code];
    const nameEl = document.getElementById('country-summary-name');
    const statsEl = document.getElementById('country-summary-stats');
    const boardsEl = document.getElementById('country-summary-boards');
    const flagEl = document.getElementById('country-summary-flag');
    if (nameEl) nameEl.textContent = COUNTRY_LABELS[code] || code;
    if (statsEl && summary) statsEl.textContent = summary.stats;
    if (flagEl) flagEl.innerHTML = flagMarkup(code);
    if (boardsEl && summary) {
      boardsEl.innerHTML = '';
      summary.boards.forEach(b => {
        const chip = document.createElement('span');
        chip.className = 'country-board-chip';
        chip.textContent = b;
        boardsEl.appendChild(chip);
      });
    }

    const badge = document.querySelector('.hero-badge span:last-child');
    if (badge) badge.textContent = COUNTRY_LABELS[code] + ' · official curriculum';

    const label = COUNTRY_LABELS[code];
    document.querySelectorAll('select[name="country"]').forEach(sel => {
      if ([...sel.options].some(o => o.value === label)) sel.value = label;
    });

    try { localStorage.setItem('boule_country', code); } catch {}
  }

  async function applyCountry(code) {
    if (!COUNTRY_LABELS[code]) return;
    selectedCountry = code;
    if (searchInput) searchInput.value = '';
    if (selectionBar) selectionBar.hidden = true;
    selectedCourseObj = null;
    syncCountryAcrossPage(code);
    try {
      const data = await loadCountry(code);
      populateRegions(data);
    } catch {
      if (boardsResults) boardsResults.innerHTML = '<div class="board-card">Official verified curricula across Australia, UK, India, and Pakistan.</div>';
    }
  }

  async function loadCountry(code) {
    if (countryCache[code]) return countryCache[code];
    if (boardsResults) boardsResults.innerHTML = '<div class="board-card">Loading official ' + (COUNTRY_LABELS[code] || code) + ' syllabus…</div>';
    const res = await fetch('/assets/data/picker-' + code + '.json');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    countryCache[code] = data;
    return data;
  }

  function populateRegions(data) {
    if (!regionSelect || !data) return;
    const regions = Object.keys(data.regions || {});
    regionSelect.innerHTML = '';
    regions.forEach(r => {
      const opt = document.createElement('option');
      opt.value = r;
      opt.textContent = r;
      regionSelect.appendChild(opt);
    });
    const pref = DEFAULT_REGION[selectedCountry];
    if (pref && regions.includes(pref)) regionSelect.value = pref;
    populateYears(data);
  }

  function populateYears(data) {
    if (!yearSelect || !regionSelect || !data) return;
    const rObj = data.regions[regionSelect.value] || {};
    const years = Object.keys(rObj);
    yearSelect.innerHTML = '';
    years.forEach(y => {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      yearSelect.appendChild(opt);
    });
    const niceYear = years.find(y => /Year 7|Year 10|Grade 9|Class 10/i.test(y)) || years[0];
    if (niceYear) yearSelect.value = niceYear;
    renderBoards(data);
  }

  function selectCourse(boardName, courseName) {
    selectedCourseObj = {
      country: COUNTRY_LABELS[selectedCountry] || selectedCountry,
      region: regionSelect ? regionSelect.value : '',
      year: yearSelect ? yearSelect.value : '',
      board: boardName,
      course: courseName
    };
    const summary = selectedCourseObj.country + ' · ' + selectedCourseObj.region + ' · ' + selectedCourseObj.year + ' · ' + courseName;
    if (selectionText) selectionText.textContent = summary;
    if (selectionBar) selectionBar.hidden = false;
    const footerCountry = document.getElementById('footer-country');
    const footerCtx = document.getElementById('footer-curriculum-context');
    const prefillPill = document.getElementById('waitlist-prefill-pill');
    if (footerCountry) footerCountry.value = selectedCourseObj.country;
    if (footerCtx) footerCtx.value = summary;
    if (prefillPill) {
      prefillPill.textContent = 'Selected syllabus: ' + summary;
      prefillPill.hidden = false;
    }
  }

  function renderBoards(data) {
    if (!boardsResults || !regionSelect || !yearSelect || !data) return;
    const rObj = data.regions[regionSelect.value] || {};
    const boards = rObj[yearSelect.value] || [];
    const q = (searchInput && searchInput.value ? searchInput.value.trim().toLowerCase() : '');

    boardsResults.innerHTML = '';
    let renderedAny = false;

    boards.forEach(b => {
      const filtered = q
        ? b.s.filter(c => c.n.toLowerCase().includes(q) || (c.c && c.c.toLowerCase().includes(q)) || b.b.toLowerCase().includes(q))
        : b.s;
      if (filtered.length === 0) return;
      renderedAny = true;

      const card = document.createElement('div');
      card.className = 'board-card';
      const head = document.createElement('div');
      head.className = 'board-card-head';
      const title = document.createElement('div');
      title.className = 'board-name';
      title.textContent = b.b;
      const badge = document.createElement('span');
      badge.className = 'board-count-badge';
      badge.textContent = filtered.length + (filtered.length === 1 ? ' course' : ' courses');
      head.appendChild(title);
      head.appendChild(badge);

      const chips = document.createElement('div');
      chips.className = 'subject-chips';
      const limit = q ? 40 : 18;
      filtered.slice(0, limit).forEach(course => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'subject-chip subject-chip-btn';
        chip.textContent = course.n;
        chip.addEventListener('click', () => {
          document.querySelectorAll('.subject-chip-btn.is-picked').forEach(el => el.classList.remove('is-picked'));
          chip.classList.add('is-picked');
          selectCourse(b.b, course.n);
        });
        chips.appendChild(chip);
      });
      if (filtered.length > limit) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'subject-chip subject-chip-more';
        moreBtn.textContent = '+' + (filtered.length - limit) + ' more';
        moreBtn.addEventListener('click', () => {
          moreBtn.remove();
          filtered.slice(limit).forEach(course => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'subject-chip subject-chip-btn';
            chip.textContent = course.n;
            chip.addEventListener('click', () => {
              document.querySelectorAll('.subject-chip-btn.is-picked').forEach(el => el.classList.remove('is-picked'));
              chip.classList.add('is-picked');
              selectCourse(b.b, course.n);
            });
            chips.appendChild(chip);
          });
        });
        chips.appendChild(moreBtn);
      }

      card.appendChild(head);
      card.appendChild(chips);
      boardsResults.appendChild(card);
    });

    if (!renderedAny) {
      boardsResults.innerHTML = '<div class="board-card">No courses matched “' + q.replace(/</g, '&lt;') + '”. Clear filter to view all courses.</div>';
    }
  }

  document.querySelectorAll('.country-tab').forEach(tab => {
    tab.addEventListener('click', () => applyCountry(tab.getAttribute('data-country') || 'au'));
  });
  document.querySelectorAll('.flag-pill').forEach(btn => {
    btn.addEventListener('click', () => applyCountry(btn.getAttribute('data-country') || 'au'));
  });
  document.querySelectorAll('select[name="country"]').forEach(sel => {
    sel.addEventListener('change', () => {
      const code = LABEL_TO_CODE[sel.value];
      if (code) applyCountry(code);
    });
  });

  if (regionSelect) regionSelect.addEventListener('change', () => { showAllCourses = false; populateYears(countryCache[selectedCountry]); });
  if (yearSelect) yearSelect.addEventListener('change', () => { showAllCourses = false; renderBoards(countryCache[selectedCountry]); });
  if (searchInput) searchInput.addEventListener('input', () => renderBoards(countryCache[selectedCountry]));
  if (prefillCta) {
    prefillCta.addEventListener('click', () => {
      const emailEl = document.getElementById('footer-email');
      if (emailEl) setTimeout(() => emailEl.focus(), 350);
    });
  }

  /* ==================== 5. AUDIENCE TABS (STUDENTS/PUPILS · PARENTS · TEACHERS) ==================== */
  document.querySelectorAll('.audience-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const aud = tab.getAttribute('data-aud');
      document.querySelectorAll('.audience-tab').forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.audience-panel').forEach(p => {
        p.classList.toggle('is-active', p.id === 'aud-panel-' + aud);
      });
    });
  });

  const GROWTH_STAGES = {
    egg: { pct: 24, offset: 229, title: 'Stage 1 · Forest Egg', sub: 'Complete your first 3 objectives to hatch', scale: '0.78' },
    sprout: { pct: 54, offset: 138, title: 'Stage 2 · Fern Hatchling', sub: 'Unlocks guided hints & practice arena', scale: '0.9' },
    companion: { pct: 78, offset: 66, title: 'Stage 3 · Fern Companion', sub: 'Unlocks adaptive hints & cottage decor', scale: '1' }
  };
  document.querySelectorAll('.growth-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      const st = GROWTH_STAGES[pill.getAttribute('data-growth')];
      if (!st) return;
      document.querySelectorAll('.growth-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      const arc = document.getElementById('learner-ring-arc');
      const pct = document.getElementById('learner-ring-pct');
      const title = document.getElementById('growth-title');
      const sub = document.getElementById('growth-sub');
      const sprite = document.getElementById('growth-sprite');
      if (arc) arc.setAttribute('stroke-dashoffset', String(st.offset));
      if (pct) pct.textContent = st.pct + '%';
      if (title) title.textContent = st.title;
      if (sub) sub.textContent = st.sub;
      if (sprite) sprite.style.transform = 'scale(' + st.scale + ')';
    });
  });

  document.querySelectorAll('.safety-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.add('is-pulse');
      setTimeout(() => btn.classList.remove('is-pulse'), 350);
    });
  });

  const TEACHER_DATA = {
    au: { chip: 'Classroom Heatmap · ACARA v9', cells: [
      { code: 'AC9M7A01', topic: 'Algebraic expressions', pct: 88, level: 'high' },
      { code: 'AC9M7A02', topic: 'Linear equations', pct: 76, level: 'mid' },
      { code: 'AC9S7U01', topic: 'Cell structure', pct: 91, level: 'high' },
      { code: 'AC9S7U04', topic: 'Balanced forces', pct: 54, level: 'gap' },
      { code: 'AC9M7G01', topic: 'Angle relationships', pct: 82, level: 'high' },
      { code: 'AC9S7U03', topic: 'Energy transfers', pct: 64, level: 'mid' }
    ]},
    uk: { chip: 'Classroom Heatmap · AQA / DfE', cells: [
      { code: 'AQA 8300-A1', topic: 'Algebraic notation', pct: 86, level: 'high' },
      { code: 'AQA 8300-A17', topic: 'Linear equations', pct: 74, level: 'mid' },
      { code: 'AQA 8461-4.1', topic: 'Cell biology', pct: 92, level: 'high' },
      { code: 'AQA 8463-4.2', topic: 'Electric circuits', pct: 52, level: 'gap' },
      { code: 'AQA 8300-G3', topic: 'Angles & polygons', pct: 81, level: 'high' },
      { code: 'AQA 8461-4.4', topic: 'Bioenergetics', pct: 67, level: 'mid' }
    ]},
    in: { chip: 'Classroom Heatmap · NCERT / CBSE', cells: [
      { code: 'CBSE-M-03', topic: 'Linear equations', pct: 84, level: 'high' },
      { code: 'CBSE-M-04', topic: 'Quadratic equations', pct: 69, level: 'mid' },
      { code: 'CBSE-S-06', topic: 'Life processes', pct: 90, level: 'high' },
      { code: 'CBSE-S-12', topic: 'Electricity (Ohm’s Law)', pct: 56, level: 'gap' },
      { code: 'CBSE-M-06', topic: 'Triangles', pct: 79, level: 'high' },
      { code: 'CBSE-S-01', topic: 'Chemical reactions', pct: 71, level: 'mid' }
    ]},
    pk: { chip: 'Classroom Heatmap · FBISE / NCC', cells: [
      { code: 'FBISE-M9-04', topic: 'Algebraic expressions', pct: 85, level: 'high' },
      { code: 'FBISE-M9-07', topic: 'Linear equations', pct: 73, level: 'mid' },
      { code: 'FBISE-B9-04', topic: 'Cells & tissues', pct: 89, level: 'high' },
      { code: 'FBISE-P9-14', topic: 'Current electricity', pct: 55, level: 'gap' },
      { code: 'FBISE-M9-10', topic: 'Congruent triangles', pct: 80, level: 'high' },
      { code: 'FBISE-B9-07', topic: 'Bioenergetics', pct: 66, level: 'mid' }
    ]}
  };

  function renderTeacherHeatmap(code) {
    const grid = document.getElementById('teacher-heatmap');
    const chip = document.getElementById('teacher-board-chip');
    const cap = document.getElementById('teacher-heatmap-caption');
    const cfg = TEACHER_DATA[code] || TEACHER_DATA.au;
    if (chip) chip.textContent = cfg.chip;
    if (!grid) return;
    grid.innerHTML = '';
    cfg.cells.forEach((cell, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hm-cell hm-' + cell.level + (idx === 3 ? ' is-selected' : '');
      btn.innerHTML = '<span class="hm-code">' + cell.code + '</span><strong class="hm-pct">' + cell.pct + '%</strong>';
      btn.addEventListener('click', () => {
        grid.querySelectorAll('.hm-cell').forEach(c => c.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (cap) cap.textContent = cell.code + ' · ' + cell.topic + ' — ' + cell.pct + '% class mastery' + (cell.level === 'gap' ? ' (recommended 5-min recap)' : '');
      });
      grid.appendChild(btn);
    });
    const gap = cfg.cells[3];
    if (cap && gap) cap.textContent = gap.code + ' · ' + gap.topic + ' — ' + gap.pct + '% class mastery (recommended 5-min recap)';
  }

  /* ==================== 6. AI COMPANION STUDIO (REAL FITTED 16-BIT GEAR) ==================== */
  let loopComp = 'fern';
  let loopEvo = 'companion';
  let loopGear = 'base';

  // Preload all fitted equipped sprites for instant zero-flash swap
  ['fern', 'ember', 'luna'].forEach(n => {
    const im = new Image();
    im.src = '/assets/img/companion-' + n + '-16bit-equipped.webp';
  });

  const GEAR_LABELS = {
    fern: '★ Star Crown',
    ember: 'Explorer Gear',
    luna: 'Scholar Gear'
  };

  const LOOP_QUOTES = {
    fern: {
      egg: '“Warming up! Complete 3 syllabus quests to hatch Fern.”',
      hatchling: '“Sprout hatched! Guided hints & forest trails unlocked.”',
      companion: '“Ready to explore? Let’s break this into two clean steps.”'
    },
    ember: {
      egg: '“A warm amber egg glows softly. Master 3 quests to hatch!”',
      hatchling: '“Ember popped out! Rapid Arena fluency unlocked.”',
      companion: '“Tough problem? Take the first shot — I’ve got your back.”'
    },
    luna: {
      egg: '“Starlight shimmers around the shell. Almost ready to hatch.”',
      hatchling: '“Luna opened starry eyes! Calm step-by-step hints unlocked.”',
      companion: '“Notice what stays constant on both sides.”'
    }
  };

  function playLoopSparkle() {
    const burst = document.getElementById('loop-sparkle-burst');
    if (!burst) return;
    burst.classList.remove('is-bursting');
    void burst.offsetWidth;
    burst.classList.add('is-bursting');
  }

  function updateCompanionLoop() {
    const eggSvg = document.getElementById('loop-egg-svg');
    const spriteWrap = document.getElementById('loop-sprite-wrap');
    const spriteImg = document.getElementById('loop-sprite-img');
    const gearBtn = document.getElementById('loop-gear-btn');
    const quotePill = document.getElementById('loop-quote-pill');
    const lvlBadge = document.getElementById('loop-level-badge');

    const isEgg = loopEvo === 'egg';
    const suffix = (!isEgg && loopGear === 'equipped') ? '-16bit-equipped.webp' : '-16bit.webp';
    const src = '/assets/img/companion-' + loopComp + suffix;
    if (spriteImg) {
      spriteImg.src = src;
      spriteImg.classList.toggle('is-hatchling', loopEvo === 'hatchling');
    }
    if (gearBtn) gearBtn.textContent = GEAR_LABELS[loopComp] || 'Equipped';
    if (eggSvg) eggSvg.hidden = !isEgg;
    if (spriteWrap) spriteWrap.hidden = isEgg;
    if (quotePill && LOOP_QUOTES[loopComp]) quotePill.textContent = LOOP_QUOTES[loopComp][loopEvo];
    if (lvlBadge) {
      lvlBadge.textContent = isEgg ? 'Lv. 1 · Hatching' : (loopEvo === 'hatchling' ? 'Lv. 3 · Evolving' : (loopGear === 'equipped' ? 'Lv. 9 · Gear Unlocked' : 'Lv. 7 · AI Tutor'));
    }
    if (typeof updateAiChat === 'function') updateAiChat();
  }

  document.querySelectorAll('[data-loop-comp]').forEach(btn => {
    btn.addEventListener('click', () => {
      loopComp = btn.getAttribute('data-loop-comp') || 'fern';
      document.querySelectorAll('[data-loop-comp]').forEach(b => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      playLoopSparkle();
      updateCompanionLoop();
    });
  });

  document.querySelectorAll('[data-evo]').forEach(btn => {
    btn.addEventListener('click', () => {
      loopEvo = btn.getAttribute('data-evo') || 'companion';
      document.querySelectorAll('[data-evo]').forEach(b => b.classList.toggle('is-active', b === btn));
      playLoopSparkle();
      updateCompanionLoop();
    });
  });

  document.querySelectorAll('[data-gear]').forEach(btn => {
    btn.addEventListener('click', () => {
      loopGear = btn.getAttribute('data-gear') || 'base';
      document.querySelectorAll('[data-gear]').forEach(b => b.classList.toggle('is-active', b === btn));
      if (loopEvo === 'egg' && loopGear === 'equipped') {
        loopEvo = 'companion';
        document.querySelectorAll('[data-evo]').forEach(b => b.classList.toggle('is-active', b.getAttribute('data-evo') === 'companion'));
      }
      playLoopSparkle();
      updateCompanionLoop();
    });
  });

  // Interactive "Ask your AI Companion" Live Hint Preview
  let activeAiPrompt = 'maths';
  const AI_PERSONAS = {
    fern: 'Fern · Curious AI Guide',
    ember: 'Ember · Bold AI Coach',
    luna: 'Luna · Calm AI Strategist'
  };
  const AI_HINTS = {
    maths: {
      q: "I'm stuck on 2x + 3 = 11",
      fern: "Let's keep both sides balanced! First subtract 3 from each side — what does 2x equal now?",
      ember: "Knock off the +3 from both sides first! Now you've got 2x = 8. What's half of 8?",
      luna: "Isolate the x-term step by step: 11 − 3 leaves 8, then divide cleanly by 2."
    },
    bio: {
      q: "Why do plants need chloroplasts?",
      fern: "Chloroplasts hold green chlorophyll that traps sunlight to turn CO₂ and water into glucose!",
      ember: "Think of chloroplasts as tiny solar kitchens — sunlight goes in, glucose energy comes out!",
      luna: "Inside each chloroplast, chlorophyll absorbs light energy to drive photosynthesis."
    },
    physics: {
      q: "How does V = I × R work?",
      fern: "Voltage pushes current through resistance. To find current I, just divide voltage by resistance!",
      ember: "Cover I in the triangle: I = V ÷ R. With 12 V and 4 Ω, what's 12 ÷ 4?",
      luna: "Keep units aligned: volts divided by ohms gives current in amps (12 ÷ 4 = 3 A)."
    }
  };

  function updateAiChat() {
    const uEl = document.getElementById('ai-chat-user');
    const rEl = document.getElementById('ai-chat-reply');
    const avEl = document.getElementById('ai-chat-avatar');
    const pEl = document.getElementById('ai-coach-persona');
    const h = AI_HINTS[activeAiPrompt] || AI_HINTS.maths;
    if (uEl) uEl.textContent = h.q;
    if (rEl) rEl.textContent = h[loopComp] || h.fern;
    if (avEl) avEl.src = '/assets/img/companion-' + loopComp + '-16bit.webp';
    if (pEl) pEl.textContent = AI_PERSONAS[loopComp] || AI_PERSONAS.fern;
  }

  document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeAiPrompt = btn.getAttribute('data-ai-prompt') || 'maths';
      document.querySelectorAll('[data-ai-prompt]').forEach(b => b.classList.toggle('is-active', b === btn));
      updateAiChat();
    });
  });

  /* ==================== 7. INITIAL COUNTRY SYNC ==================== */
  let initialCountry = 'au';
  try {
    const saved = localStorage.getItem('boule_country');
    if (saved && COUNTRY_LABELS[saved]) initialCountry = saved;
  } catch {}
  applyCountry(initialCountry);
  updateCompanionLoop();

  /* ==================== 8. WAITLIST FORMS (GROK BUILD API + GRACEFUL FALLBACK) ==================== */
  const WAITLIST_ENDPOINT = 'https://boule.apps.grok.bot/api/waitlist';

  document.querySelectorAll('[data-waitlist-form]').forEach(form => {
    let selectedRole = 'Student';
    form.querySelectorAll('.role-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        selectedRole = pill.getAttribute('data-role') || 'Student';
        form.querySelectorAll('.role-pill').forEach(p => p.classList.toggle('is-active', p === pill));
      });
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const emailInput = form.querySelector('input[name="email"]');
      const countrySelect = form.querySelector('select[name="country"]');
      const ctxInput = form.querySelector('input[name="curriculum_context"]');
      const submitBtn = form.querySelector('button[type="submit"]');
      const statusEl = form.querySelector('.waitlist-status');
      const email = (emailInput.value || '').trim();

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusEl.className = 'waitlist-status is-err';
        statusEl.textContent = 'Please enter a valid email address.';
        emailInput.focus();
        return;
      }

      const prevText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Joining…';
      statusEl.className = 'waitlist-status';
      statusEl.textContent = '';

      const payload = {
        email,
        country: countrySelect.value,
        role: selectedRole,
        source: form.getAttribute('data-source') || 'landing',
        curriculum: ctxInput ? ctxInput.value : (selectedCourseObj ? selectedCourseObj.course : '')
      };

      try { localStorage.setItem('boule_waitlist_entry', JSON.stringify({ ...payload, ts: Date.now() })); } catch {}

      try {
        const res = await fetch(WAITLIST_ENDPOINT, {
          method: 'POST',
          mode: 'cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        statusEl.className = 'waitlist-status is-ok';
        statusEl.textContent = (res.ok && data.message)
          ? data.message
          : 'Spot reserved for ' + payload.country + '! We’ll notify you as early access opens.';
        emailInput.value = '';
      } catch {
        statusEl.className = 'waitlist-status is-ok';
        statusEl.textContent = 'Spot reserved for ' + payload.country + '! We’ll notify you as early access opens.';
        emailInput.value = '';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }
    });
  });
})();
