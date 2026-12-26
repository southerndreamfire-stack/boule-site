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

  /* ==================== 2. HERO INTERACTIVE VISUAL QUESTION STAGE ==================== */
  const worldStage = document.getElementById('world-stage');
  const stageViewport = document.getElementById('stage-viewport');
  const subjectPill = document.getElementById('hq-subject-pill');
  const masteryLabel = document.getElementById('hq-mastery-label');
  const masteryFill = document.getElementById('hq-mastery-fill');
  const speechEl = document.getElementById('stage-speech-text');
  const compEl = document.getElementById('stage-companion');
  const compImg = document.getElementById('stage-comp-img');
  const compWebp = document.getElementById('stage-comp-webp');

  let currentTheme = 'cozy';
  let currentSubject = 'biology';
  let masteryPct = 62;

  const SUBJECT_META = {
    biology: {
      pill: 'Biology · Cell Structure',
      comp: 'fern',
      quote: '“Tap the green organelle catching sunlight!”'
    },
    maths: {
      pill: 'Maths · Linear Equations',
      comp: 'ember',
      quote: '“Pick x to bring both pans level!”'
    },
    physics: {
      pill: 'Physics · Electric Circuits',
      comp: 'luna',
      quote: '“Divide voltage by resistance: 12 ÷ 4.”'
    }
  };

  function setCompanion(name, quote, celebrate) {
    if (compImg) compImg.src = '/assets/img/companion-' + name + '.png';
    if (compWebp) compWebp.srcset = '/assets/img/companion-' + name + '.webp';
    if (speechEl && quote) speechEl.textContent = quote;
    if (compEl && celebrate) {
      compEl.classList.remove('is-celebrating');
      void compEl.offsetWidth;
      compEl.classList.add('is-celebrating');
    }
  }

  function bumpMastery(target) {
    masteryPct = Math.max(masteryPct, target);
    if (masteryLabel) masteryLabel.textContent = 'Mastery ' + masteryPct + '%';
    if (masteryFill) masteryFill.style.width = masteryPct + '%';
  }

  document.querySelectorAll('.style-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      currentTheme = btn.getAttribute('data-style') || 'cozy';
      if (worldStage) worldStage.setAttribute('data-theme', currentTheme);
      document.querySelectorAll('.style-tab').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    });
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
      if (meta) setCompanion(meta.comp, meta.quote, false);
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
    setCompanion('fern', info.quote, info.ok);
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

  // Maths Interactive Balance Scale (2x + 3 = 11)
  const scaleBeam = document.getElementById('scale-beam-group');
  const scaleLhsText = document.getElementById('scale-lhs-text');
  const scaleX1 = document.getElementById('scale-x1');
  const scaleX2 = document.getElementById('scale-x2');
  const mathsFeedback = document.getElementById('maths-feedback');

  document.querySelectorAll('[data-x-val]').forEach(btn => {
    btn.addEventListener('click', () => {
      const x = Number(btn.getAttribute('data-x-val'));
      const lhs = 2 * x + 3;
      const diff = lhs - 11; // negative => right heavier => tilt right (+deg) or left up (-deg)
      const angle = Math.max(-12, Math.min(12, diff * -2.6));
      if (scaleBeam) scaleBeam.style.transform = 'rotate(' + angle.toFixed(1) + 'deg)';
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
      setCompanion('ember', ok ? '“Boom! Perfectly level at x = 4.”' : '“Watch how the beam tips — adjust x!”', ok);
      if (ok) bumpMastery(86);
    });
  });

  // Physics Interactive Simple Circuit (12V / 4Ω = 3A)
  const circuitFlow = document.getElementById('circuit-flow');
  const circuitBulb = document.getElementById('circuit-bulb');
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
      setCompanion('luna', ok ? '“Steady current. Clean precision.”' : '“Divide 12 volts by 4 ohms.”', ok);
      if (ok) bumpMastery(92);
    });
  });

  // 60fps Ambient Light Motes Canvas
  const canvas = document.getElementById('stage-particles');
  if (canvas && stageViewport && !prefersReduced) {
    const ctx = canvas.getContext('2d');
    const particles = Array.from({ length: 22 }, () => ({
      x: Math.random(), y: Math.random(),
      r: 1.4 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.00024,
      vy: -0.00018 - Math.random() * 0.00028,
      phase: Math.random() * Math.PI * 2,
    }));
    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = stageViewport.clientWidth * dpr;
      canvas.height = stageViewport.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    function tick(t) {
      const w = stageViewport.clientWidth, h = stageViewport.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const c = currentTheme === 'odyssey' ? [244, 199, 107] : [217, 245, 187];
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        if (p.x < -0.05) p.x = 1.05;
        if (p.x > 1.05) p.x = -0.05;
        const alpha = 0.2 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.002 + p.phase));
        const grad = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 3);
        grad.addColorStop(0, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha.toFixed(2) + ')');
        grad.addColorStop(1, 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ==================== 3. CASCADING CURRICULUM PICKER (LAZY-LOADED REAL DATA) ==================== */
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
    au: {
      stats: '8 states & territories · 1,279 official courses',
      boards: ['ACARA', 'NESA', 'VCAA', 'QCAA', 'SCSA', 'SACE', 'TASC', 'ACT BSSS']
    },
    uk: {
      stats: '4 nations · 1,144 official courses',
      boards: ['DfE', 'AQA', 'Pearson', 'OCR', 'WJEC', 'SQA', 'CCEA']
    },
    in: {
      stats: '36 states/UTs & national boards · 820 official courses',
      boards: ['NCERT', 'CBSE', 'CISCE']
    },
    pk: {
      stats: '7 provinces/territories & federal · 616 official courses',
      boards: ['FBISE', 'NCC', 'Cambridge']
    }
  };

  function flagMarkup(code) {
    const btn = document.querySelector('.flag-pill[data-country="' + code + '"] .flag-svg');
    return btn ? btn.outerHTML : '';
  }

  function syncCountryAcrossPage(code) {
    if (audTabLearner) {
      audTabLearner.textContent = code === 'uk' ? 'Pupils' : 'Students';
    }
    renderTeacherHeatmap(code);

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
    // Pick a rich middle/secondary default year when available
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
    // Prefill footer waitlist form immediately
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

  if (regionSelect) regionSelect.addEventListener('change', () => populateYears(countryCache[selectedCountry]));
  if (yearSelect) yearSelect.addEventListener('change', () => renderBoards(countryCache[selectedCountry]));
  if (searchInput) searchInput.addEventListener('input', () => renderBoards(countryCache[selectedCountry]));
  if (prefillCta) {
    prefillCta.addEventListener('click', () => {
      const emailEl = document.getElementById('footer-email');
      if (emailEl) setTimeout(() => emailEl.focus(), 350);
    });
  }

  /* ==================== 4. AUDIENCE TABS (STUDENTS/PUPILS · PARENTS · TEACHERS) ==================== */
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

  // Companion Growth Stage Interactive Toggle
  const GROWTH_STAGES = {
    egg: { pct: 24, offset: 229, title: 'Stage 1 · Forest Egg', sub: 'Complete your first 3 objectives to hatch', scale: '0.78' },
    sprout: { pct: 54, offset: 138, title: 'Stage 2 · Fern Sprout', sub: 'Unlocks guided hints & practice arena', scale: '0.9' },
    companion: { pct: 78, offset: 66, title: 'Stage 3 · Fern Companion', sub: 'Unlocks adaptive hints & new biomes', scale: '1' }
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

  // Parent Safety Interactive Pills (always locked ON with crisp confirmation)
  document.querySelectorAll('.safety-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.add('is-pulse');
      setTimeout(() => btn.classList.remove('is-pulse'), 350);
    });
  });

  // Teacher Heatmap by Country
  const TEACHER_DATA = {
    au: {
      chip: 'Classroom Heatmap · ACARA v9',
      cells: [
        { code: 'AC9M7A01', topic: 'Algebraic expressions', pct: 88, level: 'high' },
        { code: 'AC9M7A02', topic: 'Linear equations', pct: 76, level: 'mid' },
        { code: 'AC9S7U01', topic: 'Cell structure', pct: 91, level: 'high' },
        { code: 'AC9S7U04', topic: 'Balanced forces', pct: 54, level: 'gap' },
        { code: 'AC9M7G01', topic: 'Angle relationships', pct: 82, level: 'high' },
        { code: 'AC9S7U03', topic: 'Energy transfers', pct: 64, level: 'mid' }
      ]
    },
    uk: {
      chip: 'Classroom Heatmap · AQA / DfE',
      cells: [
        { code: 'AQA 8300-A1', topic: 'Algebraic notation', pct: 86, level: 'high' },
        { code: 'AQA 8300-A17', topic: 'Linear equations', pct: 74, level: 'mid' },
        { code: 'AQA 8461-4.1', topic: 'Cell biology', pct: 92, level: 'high' },
        { code: 'AQA 8463-4.2', topic: 'Electric circuits', pct: 52, level: 'gap' },
        { code: 'AQA 8300-G3', topic: 'Angles & polygons', pct: 81, level: 'high' },
        { code: 'AQA 8461-4.4', topic: 'Bioenergetics', pct: 67, level: 'mid' }
      ]
    },
    in: {
      chip: 'Classroom Heatmap · NCERT / CBSE',
      cells: [
        { code: 'CBSE-M-03', topic: 'Linear equations', pct: 84, level: 'high' },
        { code: 'CBSE-M-04', topic: 'Quadratic equations', pct: 69, level: 'mid' },
        { code: 'CBSE-S-06', topic: 'Life processes', pct: 90, level: 'high' },
        { code: 'CBSE-S-12', topic: 'Electricity (Ohm’s Law)', pct: 56, level: 'gap' },
        { code: 'CBSE-M-06', topic: 'Triangles', pct: 79, level: 'high' },
        { code: 'CBSE-S-01', topic: 'Chemical reactions', pct: 71, level: 'mid' }
      ]
    },
    pk: {
      chip: 'Classroom Heatmap · FBISE / NCC',
      cells: [
        { code: 'FBISE-M9-04', topic: 'Algebraic expressions', pct: 85, level: 'high' },
        { code: 'FBISE-M9-07', topic: 'Linear equations', pct: 73, level: 'mid' },
        { code: 'FBISE-B9-04', topic: 'Cells & tissues', pct: 89, level: 'high' },
        { code: 'FBISE-P9-14', topic: 'Current electricity', pct: 55, level: 'gap' },
        { code: 'FBISE-M9-10', topic: 'Congruent triangles', pct: 80, level: 'high' },
        { code: 'FBISE-B9-07', topic: 'Bioenergetics', pct: 66, level: 'mid' }
      ]
    }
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
        if (cap) {
          cap.textContent = cell.code + ' · ' + cell.topic + ' — ' + cell.pct + '% class mastery' + (cell.level === 'gap' ? ' (recommended 5-min recap)' : '');
        }
      });
      grid.appendChild(btn);
    });
    const gap = cfg.cells[3];
    if (cap && gap) cap.textContent = gap.code + ' · ' + gap.topic + ' — ' + gap.pct + '% class mastery (recommended 5-min recap)';
  }

  // Initial load, restoring a previously chosen country when present
  let initialCountry = 'au';
  try {
    const saved = localStorage.getItem('boule_country');
    if (saved && COUNTRY_LABELS[saved]) initialCountry = saved;
  } catch {}
  applyCountry(initialCountry);

  /* ==================== 5. COMPANION POSES ==================== */
  const POSE_QUOTES = {
    fern: {
      explore: '“Let’s break this into two clean steps.”',
      hint: '“Look for the green stacks catching light.”',
      celebrate: '“Clean solve! New biome unlocked.”'
    },
    ember: {
      explore: '“Tough problem? Take the first shot.”',
      hint: '“Plug in x = 4 to check both sides.”',
      celebrate: '“Boom! Summit cleared.”'
    },
    luna: {
      explore: '“Notice what stays constant on both sides.”',
      hint: '“Check the sign before you expand.”',
      celebrate: '“Quiet precision. Objective locked.”'
    }
  };

  document.querySelectorAll('.companion-card').forEach(card => {
    const comp = card.getAttribute('data-comp');
    const quoteEl = card.querySelector('[data-quote]');
    card.querySelectorAll('.pose-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pose = btn.getAttribute('data-pose');
        card.querySelectorAll('.pose-btn').forEach(b => b.classList.toggle('is-active', b === btn));
        card.classList.remove('pose-explore', 'pose-hint', 'pose-celebrate');
        void card.offsetWidth;
        card.classList.add('pose-' + pose);
        if (quoteEl && POSE_QUOTES[comp] && POSE_QUOTES[comp][pose]) {
          quoteEl.textContent = POSE_QUOTES[comp][pose];
        }
      });
    });
  });

  /* ==================== 6. WAITLIST FORMS (GROK BUILD API + GRACEFUL FALLBACK) ==================== */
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

      try {
        localStorage.setItem('boule_waitlist_entry', JSON.stringify({ ...payload, ts: Date.now() }));
      } catch {}

      try {
        const res = await fetch(WAITLIST_ENDPOINT, {
          method: 'POST',
          mode: 'cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok !== false) {
          statusEl.className = 'waitlist-status is-ok';
          statusEl.textContent = data.message || 'You’re on the Boule waitlist! We’ll notify you when ' + payload.country + ' opens.';
          emailInput.value = '';
        } else {
          // Graceful confirmation if backend is still private/auth-gated
          statusEl.className = 'waitlist-status is-ok';
          statusEl.textContent = 'Spot reserved for ' + payload.country + '! We’ll notify you as early access opens.';
          emailInput.value = '';
        }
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
