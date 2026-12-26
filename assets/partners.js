/* Boule.ai — Schools & Tutors Subpage Logic */
(() => {
  'use strict';

  const COUNTRY_MAP = {
    au: { label: 'Australia', learnerPlural: 'students', learnerSingular: 'Student', org: 'Northside Maths & Science · NSW' },
    uk: { label: 'United Kingdom', learnerPlural: 'pupils', learnerSingular: 'Pupil', org: 'Camden Tuition Centre · England' },
    in: { label: 'India', learnerPlural: 'students', learnerSingular: 'Student', org: 'Apex Study Centre · CBSE' },
    pk: { label: 'Pakistan', learnerPlural: 'students', learnerSingular: 'Student', org: 'Beacon Academy · FBISE' }
  };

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

  const COHORT_DATA = {
    au: [
      {
        title: 'Year 10 Maths',
        board: 'NSW',
        count: 14,
        avgMastery: 82,
        bossReady: 9,
        loPct: [100, 100, 93, 86, 79, 64, 43, 21],
        note: '9 of 14 cleared LO 5 Quadratic Equations this week',
        roster: [
          { name: 'Liam Chen', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 91, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Chloe Patel', sprite: 'ember', lo: 'LO 6 · Quadratic Graphs', pct: 84, state: 'track', label: 'On track' },
          { name: 'Noah Brooks', sprite: 'luna', lo: 'LO 6 · Quadratic Graphs', pct: 79, state: 'track', label: 'On track' },
          { name: 'Zara Ahmed', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 88, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Ethan Reid', sprite: 'ember', lo: 'LO 4 · Linear Systems', pct: 58, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Year 7 Science',
        board: 'NSW',
        count: 11,
        avgMastery: 76,
        bossReady: 6,
        loPct: [100, 91, 82, 73, 55, 36, 18, 9],
        note: 'Cell Structure checkpoint averaged 84% across the group',
        roster: [
          { name: 'Maya Tran', sprite: 'luna', lo: 'LO 6 · Ecosystems', pct: 89, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Jack Wilson', sprite: 'fern', lo: 'LO 5 · Forces & Motion', pct: 77, state: 'track', label: 'On track' },
          { name: 'Ruby Singh', sprite: 'ember', lo: 'LO 5 · Forces & Motion', pct: 81, state: 'track', label: 'On track' },
          { name: 'Oliver Grant', sprite: 'luna', lo: 'LO 4 · Mixtures', pct: 72, state: 'track', label: 'On track' },
          { name: 'Isla Nguyen', sprite: 'fern', lo: 'LO 3 · Plant Cells', pct: 54, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Year 12 Biology',
        board: 'HSC',
        count: 9,
        avgMastery: 86,
        bossReady: 7,
        loPct: [100, 100, 100, 89, 89, 78, 67, 44],
        note: '7 of 9 students ready for timed HSC Biology Boss Battle',
        roster: [
          { name: 'Hannah Kim', sprite: 'fern', lo: 'LO 8 · Infectious Disease', pct: 94, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Lucas Martin', sprite: 'luna', lo: 'LO 7 · Genetic Change', pct: 87, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Priya Nair', sprite: 'ember', lo: 'LO 7 · Genetic Change', pct: 85, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Samir Haddad', sprite: 'fern', lo: 'LO 6 · Heredity', pct: 78, state: 'track', label: 'On track' },
          { name: 'Grace Evans', sprite: 'luna', lo: 'LO 5 · Homeostasis', pct: 61, state: 'check', label: 'Check-in suggested' }
        ]
      }
    ],
    uk: [
      {
        title: 'Year 10 GCSE Maths',
        board: 'AQA',
        count: 14,
        avgMastery: 82,
        bossReady: 9,
        loPct: [100, 100, 93, 86, 79, 64, 43, 21],
        note: '9 of 14 pupils cleared LO 5 Quadratic Equations this week',
        roster: [
          { name: 'Oliver Davies', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 91, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Amelia Shah', sprite: 'ember', lo: 'LO 6 · Quadratic Graphs', pct: 84, state: 'track', label: 'On track' },
          { name: 'George Clarke', sprite: 'luna', lo: 'LO 6 · Quadratic Graphs', pct: 79, state: 'track', label: 'On track' },
          { name: 'Freya Bennett', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 88, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Theo Wright', sprite: 'ember', lo: 'LO 4 · Linear Systems', pct: 58, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Year 7 KS3 Science',
        board: 'DfE',
        count: 11,
        avgMastery: 76,
        bossReady: 6,
        loPct: [100, 91, 82, 73, 55, 36, 18, 9],
        note: 'Cells & Organisation checkpoint averaged 84% across the group',
        roster: [
          { name: 'Isla Taylor', sprite: 'luna', lo: 'LO 6 · Ecosystems', pct: 89, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Harry Evans', sprite: 'fern', lo: 'LO 5 · Forces & Motion', pct: 77, state: 'track', label: 'On track' },
          { name: 'Aisha Khan', sprite: 'ember', lo: 'LO 5 · Forces & Motion', pct: 81, state: 'track', label: 'On track' },
          { name: 'Leo Morgan', sprite: 'luna', lo: 'LO 4 · Mixtures', pct: 72, state: 'track', label: 'On track' },
          { name: 'Poppy Hughes', sprite: 'fern', lo: 'LO 3 · Plant Cells', pct: 54, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Year 12 A-Level Biology',
        board: 'OCR',
        count: 9,
        avgMastery: 86,
        bossReady: 7,
        loPct: [100, 100, 100, 89, 89, 78, 67, 44],
        note: '7 of 9 pupils ready for timed OCR A-Level Boss Battle',
        roster: [
          { name: 'Sophie Lewis', sprite: 'fern', lo: 'LO 8 · Immunity', pct: 94, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Daniel Okafor', sprite: 'luna', lo: 'LO 7 · Genetics', pct: 87, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Niamh Walsh', sprite: 'ember', lo: 'LO 7 · Genetics', pct: 85, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Callum Reid', sprite: 'fern', lo: 'LO 6 · Exchange Surfaces', pct: 78, state: 'track', label: 'On track' },
          { name: 'Zainab Ali', sprite: 'luna', lo: 'LO 5 · Biological Molecules', pct: 61, state: 'check', label: 'Check-in suggested' }
        ]
      }
    ],
    in: [
      {
        title: 'Class 10 Maths',
        board: 'CBSE',
        count: 14,
        avgMastery: 82,
        bossReady: 9,
        loPct: [100, 100, 93, 86, 79, 64, 43, 21],
        note: '9 of 14 cleared LO 5 Quadratic Equations this week',
        roster: [
          { name: 'Aarav Sharma', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 91, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Ananya Iyer', sprite: 'ember', lo: 'LO 6 · Coordinate Geometry', pct: 84, state: 'track', label: 'On track' },
          { name: 'Rohan Verma', sprite: 'luna', lo: 'LO 6 · Coordinate Geometry', pct: 79, state: 'track', label: 'On track' },
          { name: 'Diya Kulkarni', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 88, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Kabir Mehta', sprite: 'ember', lo: 'LO 4 · Linear Pairs', pct: 58, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Class 7 Science',
        board: 'NCERT',
        count: 11,
        avgMastery: 76,
        bossReady: 6,
        loPct: [100, 91, 82, 73, 55, 36, 18, 9],
        note: 'Nutrition in Plants checkpoint averaged 84% across the batch',
        roster: [
          { name: 'Meera Nair', sprite: 'luna', lo: 'LO 6 · Electric Current', pct: 89, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Vihaan Rao', sprite: 'fern', lo: 'LO 5 · Motion & Time', pct: 77, state: 'track', label: 'On track' },
          { name: 'Saanvi Joshi', sprite: 'ember', lo: 'LO 5 · Motion & Time', pct: 81, state: 'track', label: 'On track' },
          { name: 'Arjun Das', sprite: 'luna', lo: 'LO 4 · Acids & Bases', pct: 72, state: 'track', label: 'On track' },
          { name: 'Ira Kapoor', sprite: 'fern', lo: 'LO 3 · Heat Transfer', pct: 54, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Class 12 Biology',
        board: 'CBSE',
        count: 9,
        avgMastery: 86,
        bossReady: 7,
        loPct: [100, 100, 100, 89, 89, 78, 67, 44],
        note: '7 of 9 students ready for timed CBSE Board Boss Battle',
        roster: [
          { name: 'Ishita Bose', sprite: 'fern', lo: 'LO 8 · Biotechnology', pct: 94, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Dev Patel', sprite: 'luna', lo: 'LO 7 · Molecular Basis', pct: 87, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Kavya Menon', sprite: 'ember', lo: 'LO 7 · Molecular Basis', pct: 85, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Siddharth Roy', sprite: 'fern', lo: 'LO 6 · Inheritance', pct: 78, state: 'track', label: 'On track' },
          { name: 'Neha Gupta', sprite: 'luna', lo: 'LO 5 · Human Health', pct: 61, state: 'check', label: 'Check-in suggested' }
        ]
      }
    ],
    pk: [
      {
        title: 'Grade 10 Maths',
        board: 'FBISE',
        count: 14,
        avgMastery: 82,
        bossReady: 9,
        loPct: [100, 100, 93, 86, 79, 64, 43, 21],
        note: '9 of 14 cleared LO 5 Quadratic Equations this week',
        roster: [
          { name: 'Hamza Tariq', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 91, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Ayesha Malik', sprite: 'ember', lo: 'LO 6 · Partial Fractions', pct: 84, state: 'track', label: 'On track' },
          { name: 'Bilal Ahmed', sprite: 'luna', lo: 'LO 6 · Partial Fractions', pct: 79, state: 'track', label: 'On track' },
          { name: 'Fatima Noor', sprite: 'fern', lo: 'LO 7 · Trigonometry', pct: 88, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Usman Raza', sprite: 'ember', lo: 'LO 4 · Variations', pct: 58, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'Grade 7 Science',
        board: 'NCC',
        count: 11,
        avgMastery: 76,
        bossReady: 6,
        loPct: [100, 91, 82, 73, 55, 36, 18, 9],
        note: 'Plant Systems checkpoint averaged 84% across the class',
        roster: [
          { name: 'Zainab Iqbal', sprite: 'luna', lo: 'LO 6 · Circuits', pct: 89, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Ali Hassan', sprite: 'fern', lo: 'LO 5 · Forces & Motion', pct: 77, state: 'track', label: 'On track' },
          { name: 'Hira Siddiqui', sprite: 'ember', lo: 'LO 5 · Forces & Motion', pct: 81, state: 'track', label: 'On track' },
          { name: 'Saad Farooq', sprite: 'luna', lo: 'LO 4 · Solutions', pct: 72, state: 'track', label: 'On track' },
          { name: 'Mariam Khan', sprite: 'fern', lo: 'LO 3 · Plant Cells', pct: 54, state: 'check', label: 'Check-in suggested' }
        ]
      },
      {
        title: 'O-Level Biology',
        board: 'Cambridge',
        count: 9,
        avgMastery: 86,
        bossReady: 7,
        loPct: [100, 100, 100, 89, 89, 78, 67, 44],
        note: '7 of 9 students ready for timed Cambridge Boss Battle',
        roster: [
          { name: 'Amina Javed', sprite: 'fern', lo: 'LO 8 · Inheritance', pct: 94, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Omar Sheikh', sprite: 'luna', lo: 'LO 7 · Coordination', pct: 87, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Sana Qureshi', sprite: 'ember', lo: 'LO 7 · Coordination', pct: 85, state: 'ready', label: 'Ready for Boss Battle' },
          { name: 'Daniyal Baig', sprite: 'fern', lo: 'LO 6 · Transport in Plants', pct: 78, state: 'track', label: 'On track' },
          { name: 'Laiba Imran', sprite: 'luna', lo: 'LO 5 · Enzymes', pct: 61, state: 'check', label: 'Check-in suggested' }
        ]
      }
    ]
  };

  let activeCountry = 'au';
  let activeCohortIndex = 0;
  let manualCohort = false;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tweenNum(el, from, to, suffix) {
    if (!el) return;
    if (reduceMotion || from === to) {
      el.textContent = Math.round(to) + suffix;
      return;
    }
    const start = performance.now();
    const dur = 420;
    function step(now) {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function readNum(el) {
    if (!el) return 0;
    return parseInt((el.textContent || '0').replace(/[^0-9]/g, ''), 10) || 0;
  }

  function renderMarquee(code) {
    const cfg = COUNTRY_MARQUEE[code] || COUNTRY_MARQUEE.au;
    const track = document.getElementById('partners-marquee-track');
    const subEl = document.getElementById('partners-marquee-sub');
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
    [false, true, true, true].forEach(hidden => {
      buildGroup(hidden).forEach(el => track.appendChild(el));
    });
  }

  function renderCohortTabs() {
    const cohorts = COHORT_DATA[activeCountry] || COHORT_DATA.au;
    const container = document.getElementById('cdash-cohorts');
    if (!container) return;
    container.innerHTML = '';
    cohorts.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cdash-cohort-tab' + (idx === activeCohortIndex ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === activeCohortIndex ? 'true' : 'false');
      btn.innerHTML = '<span>' + c.title + '</span><span class="cdash-tab-board">' + c.board + '</span>';
      btn.addEventListener('click', () => {
        manualCohort = true;
        activeCohortIndex = idx;
        renderDashboard();
      });
      container.appendChild(btn);
    });
  }

  function renderDashboard() {
    const meta = COUNTRY_MAP[activeCountry] || COUNTRY_MAP.au;
    const cohorts = COHORT_DATA[activeCountry] || COHORT_DATA.au;
    const cohort = cohorts[activeCohortIndex] || cohorts[0];

    renderCohortTabs();

    const orgEl = document.getElementById('cdash-org-meta');
    if (orgEl) orgEl.textContent = meta.org + ' · ' + cohort.count + ' ' + meta.learnerPlural;

    const activeLabel = document.getElementById('cdash-kpi-active-label');
    if (activeLabel) activeLabel.textContent = 'Active ' + meta.learnerPlural;

    const activeVal = document.getElementById('cdash-kpi-active');
    const avgVal = document.getElementById('cdash-kpi-avg');
    const readyVal = document.getElementById('cdash-kpi-ready');
    const readySub = document.getElementById('cdash-kpi-ready-sub');

    tweenNum(activeVal, readNum(activeVal), cohort.count, '');
    tweenNum(avgVal, readNum(avgVal), cohort.avgMastery, '%');
    tweenNum(readyVal, readNum(readyVal), cohort.bossReady, '');
    if (readySub) readySub.textContent = 'of ' + cohort.count;

    const rosterHead = document.getElementById('cdash-roster-head');
    if (rosterHead) rosterHead.textContent = meta.learnerSingular + ' roster';

    const colLearner = document.getElementById('cdash-col-learner');
    if (colLearner) colLearner.textContent = meta.learnerSingular;

    const rosterMeta = document.getElementById('cdash-roster-meta');
    if (rosterMeta) rosterMeta.textContent = cohort.title + ' · ' + cohort.board;

    const tbody = document.getElementById('cdash-roster-body');
    if (tbody) {
      tbody.innerHTML = '';
      cohort.roster.forEach(row => {
        const tr = document.createElement('tr');
        const statusCls = row.state === 'ready' ? 'is-ready' : (row.state === 'check' ? 'is-check' : 'is-track');
        const fillCls = row.state === 'check' ? 'cdash-bar-fill is-warn' : 'cdash-bar-fill';
        tr.innerHTML =
          '<td><div class="cdash-student"><img src="/assets/img/companion-' + row.sprite + '-16bit.webp" alt="" width="26" height="26" /><span>' + row.name + '</span></div></td>' +
          '<td class="cdash-lo-cell">' + row.lo + '</td>' +
          '<td><div class="cdash-mastery-cell"><div class="cdash-bar-track"><div class="' + fillCls + '" style="width:0%"></div></div><span class="cdash-mastery-pct">' + row.pct + '%</span></div></td>' +
          '<td><span class="cdash-status ' + statusCls + '">' + row.label + '</span></td>';
        tbody.appendChild(tr);
        const fillEl = tr.querySelector('.cdash-bar-fill');
        requestAnimationFrame(() => {
          if (fillEl) fillEl.style.width = row.pct + '%';
        });
      });
    }

    const loMeta = document.getElementById('cdash-lo-meta');
    if (loMeta) loMeta.textContent = cohort.count + ' ' + meta.learnerPlural;

    const loBars = document.getElementById('cdash-lo-bars');
    if (loBars) {
      const fills = loBars.querySelectorAll('.cdash-lo-fill');
      const pcts = loBars.querySelectorAll('.cdash-lo-row strong');
      cohort.loPct.forEach((p, idx) => {
        if (fills[idx]) {
          fills[idx].style.width = p + '%';
          fills[idx].classList.toggle('is-top', p >= 85);
        }
        if (pcts[idx]) pcts[idx].textContent = p + '%';
      });
    }

    const noteEl = document.getElementById('cdash-note-text');
    if (noteEl) noteEl.textContent = cohort.note;

    const feedback = document.getElementById('cdash-feedback');
    if (feedback) feedback.textContent = '';
    document.querySelectorAll('.cdash-action-btn').forEach(b => b.classList.remove('is-done'));
  }

  function applyCountry(code) {
    if (!COUNTRY_MAP[code]) code = 'au';
    activeCountry = code;
    try { localStorage.setItem('boule_country', code); } catch {}

    document.querySelectorAll('.flag-pill').forEach(btn => {
      const on = btn.getAttribute('data-country') === code;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-checked', on ? 'true' : 'false');
    });

    const countrySelect = document.getElementById('partner-country');
    if (countrySelect) countrySelect.value = COUNTRY_MAP[code].label;

    renderMarquee(code);
    renderDashboard();
  }

  // Flag selector clicks
  document.querySelectorAll('.flag-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      applyCountry(btn.getAttribute('data-country') || 'au');
    });
  });

  // Mobile menu
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobileDrawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Cohort action buttons
  const ACTION_MSGS = {
    assign: 'Next LO assigned to all active learners in this cohort.',
    mock: 'Timed Boss Battle mock unlocked for ready learners.',
    export: 'Weekly parent summary prepared for this cohort.'
  };
  document.querySelectorAll('.cdash-action-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      manualCohort = true;
      const act = btn.getAttribute('data-caction');
      document.querySelectorAll('.cdash-action-btn').forEach(b => b.classList.remove('is-done'));
      btn.classList.add('is-done');
      const fb = document.getElementById('cdash-feedback');
      if (fb) fb.textContent = ACTION_MSGS[act] || 'Updated.';
    });
  });

  // Auto-cycle cohorts every 4.5s until clicked
  if (!reduceMotion) {
    setInterval(() => {
      if (manualCohort || document.hidden) return;
      activeCohortIndex = (activeCohortIndex + 1) % 3;
      renderDashboard();
    }, 4500);
  }

  // Partner Early-Access Form
  const WAITLIST_ENDPOINT = 'https://boule.apps.grok.bot/api/waitlist';
  const partnerForm = document.getElementById('partner-access-form');
  if (partnerForm) {
    let selectedType = 'Tutoring centre';
    partnerForm.querySelectorAll('.partners-type-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        selectedType = pill.getAttribute('data-org-type') || 'Tutoring centre';
        partnerForm.querySelectorAll('.partners-type-pill').forEach(p => {
          const on = p === pill;
          p.classList.toggle('is-active', on);
          p.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });

    partnerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const orgInput = document.getElementById('partner-org');
      const emailInput = document.getElementById('partner-email');
      const countrySelect = document.getElementById('partner-country');
      const sizeSelect = document.getElementById('partner-size');
      const submitBtn = partnerForm.querySelector('button[type="submit"]');
      const statusEl = document.getElementById('partner-form-status');

      const org = (orgInput.value || '').trim();
      const email = (emailInput.value || '').trim();

      if (!org) {
        statusEl.className = 'waitlist-status is-err';
        statusEl.textContent = 'Please enter your organisation or school name.';
        orgInput.focus();
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        statusEl.className = 'waitlist-status is-err';
        statusEl.textContent = 'Please enter a valid contact email.';
        emailInput.focus();
        return;
      }

      const prevText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting…';
      statusEl.className = 'waitlist-status';
      statusEl.textContent = '';

      const payload = {
        email,
        country: countrySelect.value,
        role: 'Partner - ' + selectedType,
        source: 'partners',
        curriculum: org + ' (' + sizeSelect.value + ' learners)'
      };

      try { localStorage.setItem('boule_partner_entry', JSON.stringify({ ...payload, ts: Date.now() })); } catch {}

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
          : 'Partner request received for ' + org + '. We will be in touch as early access opens.';
        orgInput.value = '';
        emailInput.value = '';
      } catch {
        statusEl.className = 'waitlist-status is-ok';
        statusEl.textContent = 'Partner request received for ' + org + '. We will be in touch as early access opens.';
        orgInput.value = '';
        emailInput.value = '';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = prevText;
      }
    });
  }

  // Initialise with saved country from localStorage (shared seamlessly with /)
  let initialCountry = 'au';
  try {
    const saved = localStorage.getItem('boule_country');
    if (saved && COUNTRY_MAP[saved]) initialCountry = saved;
  } catch {}
  applyCountry(initialCountry);
})();
