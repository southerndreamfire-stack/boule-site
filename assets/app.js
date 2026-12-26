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
      if (circuitBulb) circuitBulb.setAttribute('fill', ok ? '#F4C76B' : '#F4F7F5');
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
    renderStudentDashboard(code);
    renderParentDashboard(code);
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
    if (boardsEl && summary && summary.boards) {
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

  
  // Wire #curriculum picker selection bar -> dedicated /curriculum/.../ course page
  let __courseUrlMapPromise = null;
  function lookupCoursePageUrl(countryCode, boardName, courseName) {
    if (!__courseUrlMapPromise) {
      __courseUrlMapPromise = fetch("/assets/course-url-map.json").then(r => r.ok ? r.json() : null).catch(() => null);
    }
    return __courseUrlMapPromise.then(map => {
      if (!map || !map[countryCode]) return "/curriculum/" + countryCode + "/";
      const cm = map[countryCode];
      const auth = shortAuthority(boardName || "").toLowerCase();
      const cn = (courseName || "").trim().toLowerCase();
      return cm[auth + "|" + cn] || cm[cn] || "/curriculum/" + countryCode + "/";
    });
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
    const openBtn = document.getElementById("picker-open-course-btn");
    if (openBtn) {
      openBtn.href = "/curriculum/" + selectedCountry + "/";
      lookupCoursePageUrl(selectedCountry, boardName, courseName).then(u => { openBtn.href = u; });
    }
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

  /* ==================== 5. AUDIENCE TABS (STUDENTS/PUPILS · PARENTS) ==================== */
  document.querySelectorAll('.audience-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const aud = tab.getAttribute('data-aud');
      document.querySelectorAll('.audience-tab').forEach(t => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.audience-panel').forEach(p => {
        const active = p.id === 'aud-panel-' + aud;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-hidden', String(!active));
        if (active) p.removeAttribute('inert');
        else p.setAttribute('inert', '');
      });
      if (aud === 'learner' && typeof drawQuestMap === 'function') drawQuestMap();
    });
  });

  /* ==================== 5a. STUDENT QUEST MAP DASHBOARD ==================== */
  const SQ_PROFILE = { au: 'Year 7', uk: 'Year 7', in: 'Class 7', pk: 'Grade 7' };
  const SQ_COURSES = {
    bio: {
      titles: { au: 'Year 7 Biology · NSW', uk: 'Year 10 GCSE Biology · AQA', in: 'Class 10 Science · CBSE', pk: 'Grade 10 Biology · FBISE' },
      comp: 'fern', compLabel: 'Fern · Lv. 7', hint: 'LO 4 is next',
      nodes: [
        { id: 'lo1', short: '1', cap: 'LO 1 ✓', title: 'LO 1 · Plant Cells', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.12, y: 0.70 },
        { id: 'lo2', short: '2', cap: 'LO 2 ✓', title: 'LO 2 · Photosynthesis', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.28, y: 0.46 },
        { id: 'lo3', short: '3', cap: 'LO 3 ✓', title: 'LO 3 · Ecosystems', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.44, y: 0.66 },
        { id: 'lo4', short: '4', cap: 'LO 4 ● Current', title: 'LO 4 · Cell Respiration', sub: 'Checkpoint unlocks LO 5', state: 'current', x: 0.58, y: 0.38 },
        { id: 'lo5', short: '5', cap: 'LO 5 🔒', title: 'LO 5 · Living Systems', sub: 'Unlocks after LO 4', state: 'locked', x: 0.74, y: 0.60 },
        { id: 'boss', short: '★', cap: 'Boss Battle', title: 'Boss Battle · Final Exam', sub: 'Timed · Unlocks after LO 5', state: 'boss', x: 0.88, y: 0.30 }
      ]
    },
    maths: {
      titles: { au: 'Year 7 Maths · NSW', uk: 'Year 10 GCSE Maths · AQA', in: 'Class 10 Maths · CBSE', pk: 'Grade 10 Maths · FBISE' },
      comp: 'ember', compLabel: 'Ember · Lv. 8', hint: 'LO 4 is next',
      nodes: [
        { id: 'lo1', short: '1', cap: 'LO 1 ✓', title: 'LO 1 · Number Patterns', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.12, y: 0.70 },
        { id: 'lo2', short: '2', cap: 'LO 2 ✓', title: 'LO 2 · Fractions', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.28, y: 0.46 },
        { id: 'lo3', short: '3', cap: 'LO 3 ✓', title: 'LO 3 · Algebra Basics', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.44, y: 0.66 },
        { id: 'lo4', short: '4', cap: 'LO 4 ● Current', title: 'LO 4 · Linear Equations', sub: 'Checkpoint unlocks LO 5', state: 'current', x: 0.58, y: 0.38 },
        { id: 'lo5', short: '5', cap: 'LO 5 🔒', title: 'LO 5 · Inequalities', sub: 'Unlocks after LO 4', state: 'locked', x: 0.74, y: 0.60 },
        { id: 'boss', short: '★', cap: 'Boss Battle', title: 'Boss Battle · Final Exam', sub: 'Timed · Unlocks after LO 5', state: 'boss', x: 0.88, y: 0.30 }
      ]
    },
    eng: {
      titles: { au: 'Year 7 English · NSW', uk: 'Year 10 GCSE English · AQA', in: 'Class 10 English · CBSE', pk: 'Grade 10 English · FBISE' },
      comp: 'luna', compLabel: 'Luna · Lv. 6', hint: 'LO 4 is next',
      nodes: [
        { id: 'lo1', short: '1', cap: 'LO 1 ✓', title: 'LO 1 · Reading for Detail', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.12, y: 0.70 },
        { id: 'lo2', short: '2', cap: 'LO 2 ✓', title: 'LO 2 · Narrative Voice', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.28, y: 0.46 },
        { id: 'lo3', short: '3', cap: 'LO 3 ✓', title: 'LO 3 · Paragraph Craft', sub: 'Cleared · Checkpoint passed', state: 'cleared', x: 0.44, y: 0.66 },
        { id: 'lo4', short: '4', cap: 'LO 4 ● Current', title: 'LO 4 · Persuasive Structure', sub: 'Checkpoint unlocks LO 5', state: 'current', x: 0.58, y: 0.38 },
        { id: 'lo5', short: '5', cap: 'LO 5 🔒', title: 'LO 5 · Essay Planning', sub: 'Unlocks after LO 4', state: 'locked', x: 0.74, y: 0.60 },
        { id: 'boss', short: '★', cap: 'Boss Battle', title: 'Boss Battle · Final Exam', sub: 'Timed · Unlocks after LO 5', state: 'boss', x: 0.88, y: 0.30 }
      ]
    }
  };
  let sqCountry = selectedCountry || 'au';
  let sqCourse = 'bio';
  let sqSelected = 'lo4';
  const sqReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sqMapImg = new Image();
  sqMapImg.src = '/assets/img/hero-16bit-cozy.webp';
  const sqSprites = {};
  ['fern', 'ember', 'luna'].forEach(n => {
    const im = new Image();
    im.src = '/assets/img/companion-' + n + '-16bit.webp';
    sqSprites[n] = im;
  });
  let sqRaf = 0;

  function sqCfg() { return SQ_COURSES[sqCourse] || SQ_COURSES.bio; }

  function placeQuestNodes() {
    const host = document.getElementById('sq-nodes');
    if (!host) return;
    const cfg = sqCfg();
    host.innerHTML = '';
    cfg.nodes.forEach(node => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sq-node-btn is-' + node.state + (sqSelected === node.id ? ' is-selected' : '');
      btn.style.left = (node.x * 100) + '%';
      btn.style.top = (node.y * 100) + '%';
      btn.setAttribute('aria-label', node.title);
      btn.disabled = node.state === 'locked';
      btn.textContent = node.state === 'cleared' ? '✓' : (node.state === 'locked' ? '🔒' : node.short);
      const cap = document.createElement('span');
      cap.className = 'sq-node-cap';
      cap.textContent = node.cap;
      btn.appendChild(cap);
      btn.addEventListener('click', () => {
        if (node.state === 'locked') return;
        sqSelected = node.id;
        renderStudentDashboard();
      });
      host.appendChild(btn);
    });
  }

  function drawQuestMap(ts) {
    const canvas = document.getElementById('sq-map-canvas');
    const wrap = document.getElementById('sq-map-wrap');
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);

    if (sqMapImg.complete && sqMapImg.naturalWidth) {
      const ir = sqMapImg.naturalWidth / sqMapImg.naturalHeight;
      const wr = w / h;
      let dw = w, dh = h, dx = 0, dy = 0;
      if (ir > wr) { dh = h; dw = h * ir; dx = (w - dw) / 2; }
      else { dw = w; dh = w / ir; dy = (h - dh) / 2; }
      ctx.drawImage(sqMapImg, dx, dy, dw, dh);
    } else {
      ctx.fillStyle = '#20644F';
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = 'rgba(18, 62, 53, 0.18)';
    ctx.fillRect(0, 0, w, h);

    const t = sqReduce ? 0 : (ts || 0) / 1000;
    const cfg = sqCfg();
    const pts = cfg.nodes.map(n => ({ x: n.x * w, y: n.y * h }));

    // Winding stepping-stone trail
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = 7;
      for (let s = 1; s < steps; s++) {
        const p = s / steps;
        const x = a.x + (b.x - a.x) * p;
        const y = a.y + (b.y - a.y) * p + Math.sin(p * Math.PI) * (i % 2 === 0 ? -10 : 10);
        ctx.fillStyle = '#E7D7A8';
        ctx.fillRect(Math.round(x) - 4, Math.round(y) - 3, 9, 6);
        ctx.fillStyle = '#CDB87A';
        ctx.fillRect(Math.round(x) - 4, Math.round(y) + 2, 9, 2);
      }
    }

    // Gentle swaying grass pixels
    for (let i = 0; i < 18; i++) {
      const gx = ((i * 97) % Math.max(1, w - 8)) + 4;
      const gy = h - 16 - (i % 5) * 7;
      const sway = sqReduce ? 0 : Math.round(Math.sin(t * 1.6 + i) * 2);
      ctx.fillStyle = i % 2 ? '#D9F5BB' : '#7BC47A';
      ctx.fillRect(gx + sway, gy, 3, 8);
      ctx.fillRect(gx + 4 - sway, gy + 2, 3, 6);
    }

    // Pixel castle / sanctuary at the Boss Battle node
    const boss = pts[pts.length - 1];
    const cx = Math.round(boss.x - 8);
    const cy = Math.round(boss.y - 78);
    ctx.fillStyle = '#1B4A40';
    ctx.fillRect(cx - 26, cy + 16, 52, 30);
    ctx.fillRect(cx - 34, cy + 4, 16, 42);
    ctx.fillRect(cx + 18, cy + 4, 16, 42);
    ctx.fillStyle = '#F4C76B';
    ctx.fillRect(cx - 32, cy - 6, 12, 10);
    ctx.fillRect(cx + 20, cy - 6, 12, 10);
    ctx.fillRect(cx - 6, cy + 4, 12, 10);
    ctx.fillStyle = '#D9F5BB';
    ctx.fillRect(cx - 7, cy + 28, 14, 18);
    ctx.fillStyle = '#8ED8FF';
    ctx.fillRect(cx - 28, cy + 16, 6, 8);
    ctx.fillRect(cx + 22, cy + 16, 6, 8);

    // Companion marker bobbing beside current LO 4
    const current = cfg.nodes.find(n => n.state === 'current') || cfg.nodes[3];
    const sprite = sqSprites[cfg.comp];
    if (sprite && sprite.complete && sprite.naturalWidth) {
      const bob = sqReduce ? 0 : Math.sin(t * 2.4) * 4;
      const sx = current.x * w + 28;
      const sy = current.y * h - 18 + bob;
      ctx.drawImage(sprite, sx, sy, 42, 42);
    }

    if (!sqReduce) sqRaf = requestAnimationFrame(drawQuestMap);
  }

  function renderStudentDashboard(code) {
    if (code) sqCountry = code;
    if (!document.getElementById('student-dashboard')) return;
    const cfg = sqCfg();
    const titleEl = document.getElementById('sdash-course-title');
    if (titleEl) titleEl.textContent = cfg.titles[sqCountry] || cfg.titles.au;
    const yearEl = document.getElementById('sq-profile-year');
    if (yearEl) yearEl.textContent = SQ_PROFILE[sqCountry] || SQ_PROFILE.au;

    const img = document.getElementById('sq-comp-img');
    const lbl = document.getElementById('sq-comp-label');
    const hint = document.getElementById('sq-comp-hint');
    if (img) img.src = '/assets/img/companion-' + cfg.comp + '-16bit.webp';
    if (lbl) lbl.textContent = cfg.compLabel;
    if (hint) hint.textContent = cfg.hint;

    document.querySelectorAll('.sq-course').forEach(b => {
      const a = b.getAttribute('data-scourse') === sqCourse;
      b.classList.toggle('is-active', a);
      b.setAttribute('aria-selected', String(a));
    });

    const node = cfg.nodes.find(n => n.id === sqSelected) || cfg.nodes[3];
    const nt = document.getElementById('sq-node-title');
    const ns = document.getElementById('sq-node-sub');
    const btn = document.getElementById('sq-action-btn');
    if (nt) nt.textContent = node.title;
    if (ns) ns.textContent = node.sub;
    if (btn) btn.textContent = node.id === 'boss' ? 'Preview Boss Battle' : 'Start quest →';

    placeQuestNodes();
    if (sqReduce) drawQuestMap(0);
  }

  document.querySelectorAll('.sq-course').forEach(btn => {
    btn.addEventListener('click', () => {
      sqCourse = btn.getAttribute('data-scourse') || 'bio';
      sqSelected = 'lo4';
      renderStudentDashboard();
    });
  });

  sqMapImg.addEventListener('load', () => drawQuestMap(0));
  window.addEventListener('resize', () => drawQuestMap(0));
  renderStudentDashboard(selectedCountry || 'au');
  if (!sqReduce) requestAnimationFrame(drawQuestMap);
  else drawQuestMap(0);

  /* ==================== 5b. MULTI-CHILD PARENT DASHBOARD ==================== */
  const PDASH_SYLLABUS = {
    au: ['Year 7 NSW', 'Year 10 NSW', 'Year 8 NSW'],
    uk: ['Year 7 KS3', 'Year 10 GCSE', 'Year 8 KS3'],
    in: ['Class 7 CBSE', 'Class 10 CBSE', 'Class 8 CBSE'],
    pk: ['Grade 7 FBISE', 'Grade 10 FBISE', 'Grade 8 FBISE']
  };
  const PDASH_KIDS = [
    {
      id: 'mia', name: 'Mia', comp: 'fern',
      mastery: 78, cleared: 4,
      subjects: { maths: 84, bio: 72, eng: 68 },
      week: [62, 40, 78, 28, 70, 18, 46], sessions: 4,
      boss: 72, bossState: 'Building',
      ticker: ['Mia cleared Biology LO 4 Checkpoint · 92%', 'Mia finished Maths LO 3 · 88%']
    },
    {
      id: 'leo', name: 'Leo', comp: 'ember',
      mastery: 86, cleared: 6,
      subjects: { maths: 91, bio: 79, eng: 83 },
      week: [48, 74, 56, 82, 64, 36, 22], sessions: 5,
      boss: 91, bossState: 'Ready',
      ticker: ['Leo unlocked Boss Battle Practice', 'Leo cleared English LO 6 Checkpoint · 81%']
    },
    {
      id: 'asha', name: 'Asha', comp: 'luna',
      mastery: 64, cleared: 3,
      subjects: { maths: 70, bio: 66, eng: 74 },
      week: [34, 58, 42, 66, 50, 24, 38], sessions: 3,
      boss: 58, bossState: 'Building',
      ticker: ['Asha cleared Biology LO 3 Checkpoint · 86%', 'Asha finished English LO 2 · 79%']
    }
  ];
  const PDASH_RING = 289.03;
  let pdashIndex = 0;
  let pdashManual = false;
  let pdashTickerStep = 0;
  let pdashCountry = selectedCountry || 'au';
  let pdashLoGen = 0;
  const pdashReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pdashTween(el, from, to, suffix) {
    if (!el) return;
    if (pdashReduce) { el.textContent = Math.round(to) + suffix; return; }
    const start = performance.now();
    const dur = 620;
    function frame(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function pdashReadNum(el) {
    if (!el) return 0;
    const n = parseInt(String(el.textContent).replace(/[^0-9]/g, ''), 10);
    return isNaN(n) ? 0 : n;
  }

  function renderParentDashboard(code, animateLo) {
    if (code) pdashCountry = code;
    const kid = PDASH_KIDS[pdashIndex];
    if (!kid || !document.getElementById('parent-dashboard')) return;
    const labels = PDASH_SYLLABUS[pdashCountry] || PDASH_SYLLABUS.au;

    document.querySelectorAll('.pdash-kid').forEach(btn => {
      const active = btn.getAttribute('data-kid') === kid.id;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const nameEl = document.getElementById('pdash-child-name');
    const sylEl = document.getElementById('pdash-child-syllabus');
    const avatar = document.getElementById('pdash-avatar');
    if (nameEl) nameEl.textContent = kid.name;
    if (sylEl) sylEl.textContent = labels[pdashIndex] || labels[0];
    if (avatar) {
      avatar.src = '/assets/img/companion-' + kid.comp + '-16bit.webp';
      avatar.style.transform = 'scale(0.92)';
      requestAnimationFrame(() => { avatar.style.transform = 'scale(1)'; });
    }

    const arc = document.getElementById('pdash-ring-arc');
    const pctEl = document.getElementById('pdash-ring-pct');
    if (arc) arc.setAttribute('stroke-dashoffset', String(PDASH_RING * (1 - kid.mastery / 100)));
    pdashTween(pctEl, pdashReadNum(pctEl), kid.mastery, '%');

    const loCount = document.getElementById('pdash-lo-count');
    if (loCount) loCount.textContent = kid.cleared + ' of 8 cleared';
    const los = document.querySelectorAll('#pdash-lo-track .pdash-lo');
    los.forEach((li, i) => {
      li.classList.remove('is-cleared', 'is-current');
      if (!animateLo || pdashReduce) {
        if (i < kid.cleared) li.classList.add('is-cleared');
        if (i === kid.cleared - 1) li.classList.add('is-current');
      }
    });
    const loGen = ++pdashLoGen;
    if (animateLo && !pdashReduce) {
      for (let i = 0; i < kid.cleared; i++) {
        setTimeout(() => {
          if (loGen !== pdashLoGen) return;
          const li = los[i];
          if (!li) return;
          li.classList.add('is-cleared');
          los.forEach(x => x.classList.remove('is-current'));
          li.classList.add('is-current');
        }, 90 * (i + 1));
      }
    }

    [['maths', 'pdash-maths'], ['bio', 'pdash-bio'], ['eng', 'pdash-eng']].forEach(pair => {
      const fill = document.getElementById(pair[1] + '-fill');
      const val = document.getElementById(pair[1] + '-val');
      const next = kid.subjects[pair[0]];
      if (fill) fill.style.width = next + '%';
      pdashTween(val, pdashReadNum(val), next, '%');
    });

    const days = document.querySelectorAll('#pdash-week-bars .pdash-day i');
    days.forEach((bar, i) => { bar.style.height = (kid.week[i] || 12) + '%'; });
    const weekMeta = document.getElementById('pdash-week-meta');
    if (weekMeta) weekMeta.textContent = kid.sessions + ' sessions';

    const boss = document.getElementById('pdash-boss');
    const bossVal = document.getElementById('pdash-boss-val');
    const bossState = document.getElementById('pdash-boss-state');
    if (bossVal) bossVal.textContent = kid.boss + '%';
    if (bossState) bossState.textContent = kid.bossState;
    if (boss) {
      boss.classList.toggle('is-ready', kid.bossState === 'Ready');
      boss.setAttribute('aria-pressed', String(kid.bossState === 'Ready'));
    }

    pdashTickerStep = 0;
    setParentTicker(kid.ticker[0]);
  }

  function setParentTicker(text) {
    const el = document.getElementById('pdash-ticker-text');
    if (!el) return;
    if (pdashReduce) { el.textContent = text; return; }
    el.classList.add('is-swap');
    setTimeout(() => {
      el.textContent = text;
      el.classList.remove('is-swap');
    }, 220);
  }

  function selectParentChild(index, manual) {
    pdashIndex = (index + PDASH_KIDS.length) % PDASH_KIDS.length;
    if (manual) pdashManual = true;
    renderParentDashboard(pdashCountry, true);
  }

  document.querySelectorAll('.pdash-kid').forEach((btn, idx) => {
    btn.addEventListener('click', () => selectParentChild(idx, true));
  });

  document.querySelectorAll('.pdash-ctrl').forEach(btn => {
    btn.addEventListener('click', () => {
      const on = !btn.classList.contains('is-on');
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', String(on));
    });
  });

  const pdashBoss = document.getElementById('pdash-boss');
  if (pdashBoss) {
    pdashBoss.addEventListener('click', () => {
      pdashBoss.classList.add('is-pulse');
      setTimeout(() => pdashBoss.classList.remove('is-pulse'), 280);
    });
  }

  if (!pdashReduce) {
    setInterval(() => {
      if (pdashManual) return;
      const panel = document.getElementById('aud-panel-parents');
      if (panel && !panel.classList.contains('is-active')) return;
      selectParentChild(pdashIndex + 1, false);
    }, 4200);
    setInterval(() => {
      const kid = PDASH_KIDS[pdashIndex];
      if (!kid) return;
      pdashTickerStep = (pdashTickerStep + 1) % kid.ticker.length;
      setParentTicker(kid.ticker[pdashTickerStep]);
    }, 2800);
  }

  renderParentDashboard(selectedCountry || 'au', false);

  /* ==================== 6. LIVING 16-BIT AI COMPANION STUDIO & INTERACTIVE TUTOR ==================== */
  let loopComp = 'fern';
  let loopEvo = 'companion';
  const compReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  // Real 60fps <canvas> ambient particles + golden level-up ring & pixel-sparkle bursts
  const compCanvas = document.getElementById('comp-stage-canvas');
  const compCtx = compCanvas ? compCanvas.getContext('2d') : null;
  const compAmbients = Array.from({ length: 22 }, (_, i) => ({
    x: (i * 47) % 520,
    y: (i * 31) % 270,
    vy: -0.25 - (i % 4) * 0.12,
    vx: ((i % 3) - 1) * 0.15,
    size: (i % 3 === 0) ? 4 : 3,
    phase: i * 0.7
  }));
  const compBursts = [];
  const compRings = [];

  function fireCompanionBurst(gold) {
    if (!compCanvas || compReduce) return;
    const cx = compCanvas.width / 2;
    const cy = compCanvas.height * 0.44;
    compRings.push({ x: cx, y: cy, r: 16, maxR: 118, alpha: 0.95, color: gold ? '#F4C76B' : '#D9F5BB' });
    const palette = ['#F4C76B', '#D9F5BB', '#FFFFFF', '#70E088'];
    for (let i = 0; i < 28; i++) {
      const a = (Math.PI * 2 * i) / 28 + (Math.random() * 0.25);
      const sp = 1.6 + Math.random() * 3.4;
      compBursts.push({
        x: cx, y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.8,
        size: (i % 2 === 0) ? 5 : 4,
        life: 1,
        color: palette[i % palette.length]
      });
    }
  }

  function tickCompCanvas(ts) {
    if (!compCtx || !compCanvas) return;
    const w = compCanvas.width;
    const h = compCanvas.height;
    compCtx.clearRect(0, 0, w, h);

    // Subtle sunlit pixel glow behind actor
    const pulse = 0.14 + Math.sin(ts * 0.0022) * 0.05;
    compCtx.fillStyle = 'rgba(217, 245, 187, ' + pulse.toFixed(3) + ')';
    compCtx.beginPath();
    compCtx.arc(w / 2, h * 0.44, 68, 0, Math.PI * 2);
    compCtx.fill();

    // Ambient floating firefly/leaf pixels
    compAmbients.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      const a = 0.35 + 0.45 * Math.abs(Math.sin(ts * 0.0025 + p.phase));
      compCtx.fillStyle = p.size === 4 ? 'rgba(244, 199, 107, ' + a.toFixed(2) + ')' : 'rgba(217, 245, 187, ' + a.toFixed(2) + ')';
      compCtx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    });

    // Expanding level-up rings
    for (let i = compRings.length - 1; i >= 0; i--) {
      const r = compRings[i];
      r.r += 3.2;
      r.alpha -= 0.032;
      if (r.alpha <= 0) { compRings.splice(i, 1); continue; }
      compCtx.strokeStyle = r.color;
      compCtx.globalAlpha = r.alpha;
      compCtx.lineWidth = 3;
      compCtx.beginPath();
      compCtx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
      compCtx.stroke();
      compCtx.globalAlpha = 1;
    }

    // Pixel sparkle burst particles
    for (let i = compBursts.length - 1; i >= 0; i--) {
      const b = compBursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.06;
      b.life -= 0.025;
      if (b.life <= 0) { compBursts.splice(i, 1); continue; }
      compCtx.globalAlpha = b.life;
      compCtx.fillStyle = b.color;
      compCtx.fillRect(Math.round(b.x), Math.round(b.y), b.size, b.size);
      compCtx.globalAlpha = 1;
    }

    requestAnimationFrame(tickCompCanvas);
  }
  if (compCtx && !compReduce) requestAnimationFrame(tickCompCanvas);

  function updateCompanionLoop() {
    const eggSvg = document.getElementById('loop-egg-svg');
    const spriteWrap = document.getElementById('loop-sprite-wrap');
    const spriteImg = document.getElementById('loop-sprite-img');
    const powersRow = document.getElementById('comp-powers-row');
    const quotePill = document.getElementById('loop-quote-pill');
    const lvlBadge = document.getElementById('loop-level-badge');

    const isEgg = loopEvo === 'egg';
    if (spriteImg) {
      spriteImg.src = '/assets/img/companion-' + loopComp + '-16bit.webp';
      spriteImg.classList.toggle('is-hatchling', loopEvo === 'hatchling');
    }
    if (eggSvg) eggSvg.hidden = !isEgg;
    if (spriteWrap) spriteWrap.hidden = isEgg;
    if (powersRow) powersRow.hidden = loopEvo !== 'companion';
    if (quotePill && LOOP_QUOTES[loopComp]) quotePill.textContent = LOOP_QUOTES[loopComp][loopEvo];
    if (lvlBadge) {
      lvlBadge.textContent = isEgg ? 'Lv. 1 · Hatching' : (loopEvo === 'hatchling' ? 'Lv. 3 · Evolving' : 'Lv. 7 · AI Tutor');
    }
    updateAiChat(false);
  }

  document.querySelectorAll('[data-loop-comp]').forEach(btn => {
    btn.addEventListener('click', () => {
      loopComp = btn.getAttribute('data-loop-comp') || 'fern';
      document.querySelectorAll('[data-loop-comp]').forEach(b => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      fireCompanionBurst(false);
      updateCompanionLoop();
    });
  });

  document.querySelectorAll('[data-evo]').forEach(btn => {
    btn.addEventListener('click', () => {
      loopEvo = btn.getAttribute('data-evo') || 'companion';
      document.querySelectorAll('[data-evo]').forEach(b => b.classList.toggle('is-active', b === btn));
      fireCompanionBurst(true);
      updateCompanionLoop();
    });
  });

  // Multi-Step Interactive "AI Tutor in Action" Walkthrough
  let activeAiPrompt = 'maths';
  let aiTypingTimer = null;
  const AI_PERSONAS = {
    fern: 'Fern · Curious AI Guide',
    ember: 'Ember · Bold Challenge Coach',
    luna: 'Luna · Calm Analytical Guide'
  };
  const AI_WALKTHROUGHS = {
    maths: {
      q: "I'm stuck on 2x + 3 = 11",
      hint: 'Subtract 3 from both sides first. What does 2x equal now?',
      options: ['2x = 8', '2x = 14'],
      correct: 0,
      win: 'Spot on! Now divide both sides by 2 — x = 4.',
      nudge: 'Close! Adding 3 gives 14 — try subtracting 3 from 11 instead.',
      memIdle: 'Companion memory: Linear equations in progress · Try a step above',
      memWin: 'Remembered: Two-step equations mastered · Next: Inequalities'
    },
    bio: {
      q: 'Where does photosynthesis happen in a plant cell?',
      hint: 'Look for the green organelle packed with chlorophyll to catch sunlight.',
      options: ['Chloroplast', 'Vacuole'],
      correct: 0,
      win: 'Exactly right! Chloroplasts turn sunlight, water, and CO₂ into glucose.',
      nudge: 'Good guess — the vacuole stores water. Which organelle holds green chlorophyll?',
      memIdle: 'Companion memory: Plant cell organelles · Try a step above',
      memWin: 'Remembered: Photosynthesis organelle mastered · Next: Cell respiration'
    },
    physics: {
      q: 'How do I find current I if V = 12 V and R = 4 Ω?',
      hint: 'Rearrange V = I × R to isolate I. Which step gives the current?',
      options: ['I = 12 ÷ 4 = 3 A', 'I = 12 × 4 = 48 A'],
      correct: 0,
      win: 'Spot on! Dividing voltage by resistance gives I = 3 A.',
      nudge: 'Almost — since V = I × R, divide both sides by R instead of multiplying.',
      memIdle: 'Companion memory: Ohm’s Law circuits · Try a step above',
      memWin: 'Remembered: Ohm’s Law mastered · Next: Series & parallel circuits'
    }
  };

  function updateAiChat(animateTyping) {
    const w = AI_WALKTHROUGHS[activeAiPrompt] || AI_WALKTHROUGHS.maths;
    const uEl = document.getElementById('ai-chat-user');
    const rEl = document.getElementById('ai-chat-reply');
    const typingEl = document.getElementById('ai-typing');
    const ansRow = document.getElementById('ai-answer-row');
    const fRow = document.getElementById('ai-followup-row');
    const memEl = document.getElementById('ai-memory-text');
    const av1 = document.getElementById('ai-chat-avatar');
    const av2 = document.getElementById('ai-chat-avatar-2');
    const pEl = document.getElementById('ai-coach-persona');

    const src = '/assets/img/companion-' + loopComp + '-16bit.webp';
    if (av1) av1.src = src;
    if (av2) av2.src = src;
    if (pEl) pEl.textContent = AI_PERSONAS[loopComp] || AI_PERSONAS.fern;
    if (uEl) uEl.textContent = w.q;
    if (fRow) fRow.hidden = true;
    if (memEl) memEl.textContent = w.memIdle;

    if (ansRow) {
      ansRow.innerHTML = '';
      w.options.forEach((opt, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ai-ans-btn';
        b.textContent = opt;
        b.addEventListener('click', () => handleAiAnswer(idx, b));
        ansRow.appendChild(b);
      });
    }

    if (aiTypingTimer) clearTimeout(aiTypingTimer);
    if (animateTyping && !compReduce && typingEl && rEl && ansRow) {
      typingEl.hidden = false;
      rEl.hidden = true;
      ansRow.hidden = true;
      aiTypingTimer = setTimeout(() => {
        typingEl.hidden = true;
        rEl.hidden = false;
        rEl.textContent = w.hint;
        ansRow.hidden = false;
      }, 360);
    } else {
      if (typingEl) typingEl.hidden = true;
      if (rEl) { rEl.hidden = false; rEl.textContent = w.hint; }
      if (ansRow) ansRow.hidden = false;
    }
  }

  function handleAiAnswer(idx, btn) {
    const w = AI_WALKTHROUGHS[activeAiPrompt] || AI_WALKTHROUGHS.maths;
    const fRow = document.getElementById('ai-followup-row');
    const fText = document.getElementById('ai-followup-text');
    const memEl = document.getElementById('ai-memory-text');
    document.querySelectorAll('#ai-answer-row .ai-ans-btn').forEach(b => b.classList.remove('is-correct', 'is-nudge'));

    if (idx === w.correct) {
      btn.classList.add('is-correct');
      if (fRow) fRow.hidden = false;
      if (fText) {
        fText.textContent = w.win;
        fText.className = 'ai-msg-text ai-followup-text is-ok';
      }
      if (memEl) memEl.textContent = w.memWin;
      fireCompanionBurst(true);
    } else {
      btn.classList.add('is-nudge');
      if (fRow) fRow.hidden = false;
      if (fText) {
        fText.textContent = w.nudge;
        fText.className = 'ai-msg-text ai-followup-text is-try';
      }
    }
  }

  document.querySelectorAll('[data-ai-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeAiPrompt = btn.getAttribute('data-ai-prompt') || 'maths';
      document.querySelectorAll('[data-ai-prompt]').forEach(b => {
        const a = b === btn;
        b.classList.toggle('is-active', a);
        b.setAttribute('aria-selected', String(a));
      });
      updateAiChat(true);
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
    let selectedRole = 'waitlist';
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
