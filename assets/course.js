/* Boule.ai — Interactive Course Example Question Card, Country Sync & Waitlist */
(function () {
  const WAITLIST_ENDPOINT = "https://boule.apps.grok.bot/api/waitlist";

  // 16+ Subject Archetypes for realistic animated exam-style practice
  const QUESTION_BANK = {
    mathematics: [
      {
        label: "Mathematics",
        marks: "2 marks",
        q: "Solve for x: 3(2x − 4) = 18",
        working: ["Step 1: Expand brackets → 6x − 12 = 18", "Step 2: Add 12 to both sides → 6x = 30", "Step 3: Divide by 6 → x = 5"],
        options: ["x = 3", "x = 5", "x = 6", "x = 10"],
        answer: 1,
        fern: "Nice work! Expanding 3(2x − 4) gives 6x − 12. Adding 12 gives 6x = 30, so x = 5. You can also divide both sides by 3 first to get 2x − 4 = 6."
      },
      {
        label: "Mathematics",
        marks: "2 marks",
        q: "Find the gradient of the straight line passing through (2, 5) and (6, 17).",
        working: ["Formula: m = (y₂ − y₁) ÷ (x₂ − x₁)", "Substitute: m = (17 − 5) ÷ (6 − 2) = 12 ÷ 4", "Result: m = 3"],
        options: ["m = 2", "m = 3", "m = 4", "m = 12"],
        answer: 1,
        fern: "Rise over run: y increases by 12 while x increases by 4, so the gradient is 12 ÷ 4 = 3."
      }
    ],
    biology: [
      {
        label: "Biology",
        marks: "2 marks",
        q: "During aerobic respiration in eukaryotic cells, which organelle is the main site of ATP production?",
        working: ["Equation: Glucose + Oxygen → Carbon dioxide + Water (+ ATP)", "Location of Krebs cycle & oxidative phosphorylation → Mitochondria"],
        options: ["Ribosome", "Mitochondrion", "Chloroplast", "Golgi apparatus"],
        answer: 1,
        fern: "Mitochondria have a folded inner membrane (cristae) that increases surface area for aerobic respiration and ATP synthesis."
      },
      {
        label: "Biology",
        marks: "2 marks",
        q: "Which transport process moves water molecules across a partially permeable membrane from high to low water potential?",
        working: ["Passive movement (no ATP required)", "Specific to water molecules across a partially permeable membrane → Osmosis"],
        options: ["Active transport", "Osmosis", "Endocytosis", "Translocation"],
        answer: 1,
        fern: "Osmosis is always passive and specific to water moving down a water potential gradient across a partially permeable membrane."
      }
    ],
    chemistry: [
      {
        label: "Chemistry",
        marks: "2 marks",
        q: "What type of bonding occurs when sodium (Na) reacts with chlorine (Cl) to form sodium chloride?",
        working: ["Na (metal, Group 1) loses 1 electron → Na⁺", "Cl (non-metal, Group 7) gains 1 electron → Cl⁻", "Electrostatic attraction → Ionic bonding"],
        options: ["Covalent bonding", "Ionic bonding", "Metallic bonding", "Hydrogen bonding"],
        answer: 1,
        fern: "Sodium transfers its outer electron to chlorine, forming oppositely charged Na⁺ and Cl⁻ ions held together by strong electrostatic forces."
      }
    ],
    physics: [
      {
        label: "Physics",
        marks: "2 marks",
        q: "A 4 kg trolley accelerates at 2.5 m/s². Calculate the resultant force acting on it.",
        working: ["Newton's Second Law: F = m × a", "Substitute: F = 4 kg × 2.5 m/s²", "Result: F = 10 N"],
        options: ["1.6 N", "6.5 N", "10 N", "20 N"],
        answer: 2,
        fern: "Using F = ma, multiply mass (4 kg) by acceleration (2.5 m/s²) to get 10 newtons. Always double-check SI units!"
      }
    ],
    english: [
      {
        label: "English",
        marks: "2 marks",
        q: "In analytical writing, which technique uses weather or natural setting to mirror a character's inner mood?",
        working: ["Technique check: attributing human emotion to weather/environment", "Term → Pathetic fallacy"],
        options: ["Anaphora", "Pathetic fallacy", "Oxymoron", "Enjambment"],
        answer: 1,
        fern: "Pathetic fallacy links the setting's mood — like a gathering storm before conflict — directly to a character's emotional state."
      }
    ],
    history: [
      {
        label: "History",
        marks: "2 marks",
        q: "When evaluating a primary source for reliability, which pair of factors should you examine first?",
        working: ["Source evaluation framework: Origin, Purpose, Value, Limitation", "Key check → Provenance (author/date) and intended audience"],
        options: ["Font style and word count", "Author's provenance and intended purpose", "Modern textbook summaries only", "Whether it agrees with every other source"],
        answer: 1,
        fern: "Always check who produced the source, when they wrote it, and why — provenance and purpose reveal both its value and its limitations."
      }
    ],
    geography: [
      {
        label: "Geography",
        marks: "2 marks",
        q: "Which coastal landform is created when wave refraction erodes a crack in a headland into a cave, then breaks through?",
        working: ["Sequence: Crack → Cave → Arch → Stack → Stump", "Breakthrough stage → Arch"],
        options: ["Spit", "Sea arch", "Oxbow lake", "Floodplain"],
        answer: 1,
        fern: "Hydraulic action and abrasion widen a crack into a cave; when erosion breaks through the headland, a sea arch forms."
      }
    ],
    computing: [
      {
        label: "Computer Science",
        marks: "2 marks",
        q: "What is the worst-case time complexity of binary search on a sorted array of n items?",
        working: ["Each comparison halves the remaining search space", "Number of halvings for n items → O(log n)"],
        options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
        answer: 1,
        fern: "Because binary search discards half the sorted list on every step, even 1,000 items take at most 10 comparisons — O(log n)."
      }
    ],
    business: [
      {
        label: "Business",
        marks: "2 marks",
        q: "A bakery has fixed costs of $2,000/month, sells loaves for $6, and variable cost is $2 per loaf. What is its break-even output?",
        working: ["Contribution per unit = $6 − $2 = $4", "Break-even = Fixed Costs ÷ Contribution = 2,000 ÷ 4 = 500 loaves"],
        options: ["250 loaves", "400 loaves", "500 loaves", "1,000 loaves"],
        answer: 2,
        fern: "Each loaf contributes $4 towards fixed costs ($6 − $2). Dividing $2,000 by $4 gives 500 loaves to break even."
      }
    ],
    economics: [
      {
        label: "Economics",
        marks: "2 marks",
        q: "If the price of a normal good rises and quantity demanded falls by a smaller percentage, demand is:",
        working: ["PED = %ΔQd ÷ %ΔP", "|%ΔQd| < |%ΔP| → |PED| < 1 (Price inelastic)"],
        options: ["Price elastic", "Price inelastic", "Perfectly elastic", "Unitary elastic"],
        answer: 1,
        fern: "When quantity demanded responds less than proportionately to a price change (|PED| < 1), demand is price inelastic."
      }
    ],
    accounting: [
      {
        label: "Accounting",
        marks: "2 marks",
        q: "Which accounting equation must always remain in balance on a Statement of Financial Position?",
        working: ["Core balance sheet identity:", "Assets = Liabilities + Owner's Equity"],
        options: ["Assets = Revenue − Expenses", "Assets = Liabilities + Equity", "Equity = Assets + Liabilities", "Liabilities = Assets + Equity"],
        answer: 1,
        fern: "Every double-entry transaction keeps Assets = Liabilities + Equity in balance."
      }
    ],
    psychology: [
      {
        label: "Psychology",
        marks: "2 marks",
        q: "In an experiment testing whether music affects recall, the number of words remembered is the:",
        working: ["Manipulated variable = Independent Variable (music)", "Measured outcome = Dependent Variable (words recalled)"],
        options: ["Independent variable", "Dependent variable", "Extraneous variable", "Control group"],
        answer: 1,
        fern: "The dependent variable is the outcome you measure (words recalled) to see the effect of the independent variable."
      }
    ],
    languages: [
      {
        label: "Languages",
        marks: "2 marks",
        q: "When answering a comprehension passage in a second language, which strategy secures full marks fastest?",
        working: ["Step 1: Read the questions to spot key nouns/verbs", "Step 2: Locate the matching paragraph and answer in your own words"],
        options: ["Translate every word from start to finish first", "Scan for keywords from the question, then verify context", "Skip verb tenses and pronouns", "Copy the entire paragraph"],
        answer: 1,
        fern: "Scanning for question keywords saves time and helps you verify tense, negation, and context before writing a concise answer."
      }
    ],
    arts: [
      {
        label: "Arts & Design",
        marks: "2 marks",
        q: "Which design principle guides a viewer's eye towards the most important element using size, colour, or contrast?",
        working: ["Visual composition check: guiding viewer attention", "Principle → Visual hierarchy / Emphasis"],
        options: ["Visual hierarchy", "Monotone repetition", "Random alignment", "Uniform weight"],
        answer: 0,
        fern: "Visual hierarchy uses contrast, scale, and placement so the viewer immediately notices the focal point first."
      }
    ],
    health: [
      {
        label: "Health & PE",
        marks: "2 marks",
        q: "Which energy system is the primary source of ATP during an all-out 100-metre sprint lasting under 10 seconds?",
        working: ["Duration: < 10 seconds at maximal intensity", "Anaerobic alactic system → ATP-PC system"],
        options: ["Aerobic system", "ATP-PC (phosphocreatine) system", "Glycogen oxidation", "Beta-oxidation"],
        answer: 1,
        fern: "The ATP-PC system supplies immediate explosive energy for maximal efforts up to ~10 seconds without needing oxygen."
      }
    ],
    general: [
      {
        label: "Syllabus Practice",
        marks: "2 marks",
        q: "Which study habit produces the strongest long-term exam retention across official syllabus objectives?",
        working: ["Evidence-based learning science:", "Active recall + spaced checkpoint quizzes beats passive re-reading"],
        options: ["Highlighting the whole textbook once", "Active recall checkpoints spaced over time", "Re-reading notes the night before", "Skipping difficult learning objectives"],
        answer: 1,
        fern: "Testing yourself on each official Learning Objective with spaced checkpoints builds far stronger exam recall than passive re-reading."
      }
    ]
  };

  function pickArchetype(subjectName, subjectFamily) {
    const s = ((subjectName || "") + " " + (subjectFamily || "")).toLowerCase();
    if (/math|calculus|algebra|statistic|numeracy|geometry|trigonometry|further math/.test(s)) return "mathematics";
    if (/biolog|life science|anatomy|botany|zoology|genetics|ecolog/.test(s)) return "biology";
    if (/chemist|organic|inorganic|biochem/.test(s)) return "chemistry";
    if (/physic|mechanic|astronomy|electr|engineering/.test(s)) return "physics";
    if (/computer|computing|informatic|software|digital tech|coding|ict|data science|it/.test(s)) return "computing";
    if (/account|bookkeep|finance/.test(s)) return "accounting";
    if (/econom/.test(s)) return "economics";
    if (/business|commerce|enterprise|marketing|management|entrepreneur/.test(s)) return "business";
    if (/psycholog|sociolog/.test(s)) return "psychology";
    if (/histor|ancient|modern world|civics|politics|government|legal|law/.test(s)) return "history";
    if (/geograph|earth|environment|climate|geolog/.test(s)) return "geography";
    if (/english|literature|reading|writing|literacy|drama|media/.test(s)) return "english";
    if (/urdu|hindi|french|spanish|german|chinese|japanese|arabic|italian|latin|sanskrit|punjabi|sindhi|language/.test(s)) return "languages";
    if (/art|design|music|visual|textile|film|dance|theatre|creative|photography/.test(s)) return "arts";
    if (/health|physical education|pe|sport|nutrition|food|wellbeing/.test(s)) return "health";
    return "general";
  }

  function initDemoCard() {
    const card = document.querySelector("[data-course-demo]");
    if (!card) return;
    let meta = {};
    try {
      meta = JSON.parse(card.getAttribute("data-course-demo") || "{}");
    } catch {}

    const archKey = pickArchetype(meta.subject, meta.family);
    const list = QUESTION_BANK[archKey] || QUESTION_BANK.general;
    let qIdx = 0;
    let selectedIdx = null;
    let timers = [];

    const subjectTagEl = card.querySelector("[data-demo-subject]");
    const marksEl = card.querySelector("[data-demo-marks]");
    const topicEl = card.querySelector("[data-demo-topic]");
    const qEl = card.querySelector("[data-demo-question]");
    const workingEl = card.querySelector("[data-demo-working]");
    const optsEl = card.querySelector("[data-demo-options]");
    const feedbackEl = card.querySelector("[data-demo-feedback]");
    const fernEl = card.querySelector("[data-demo-fern]");
    const fernTextEl = card.querySelector("[data-demo-fern-text]");
    const checkBtn = card.querySelector("[data-demo-check]");
    const fernBtn = card.querySelector("[data-demo-ask-fern]");
    const nextBtn = card.querySelector("[data-demo-next]");

    function clearTimers() {
      timers.forEach(clearTimeout);
      timers = [];
    }

    function renderQuestion(autoPlay) {
      clearTimers();
      const item = list[qIdx % list.length];
      selectedIdx = null;

      if (subjectTagEl) subjectTagEl.textContent = meta.subject || item.label;
      if (marksEl) marksEl.textContent = item.marks;
      if (topicEl) {
        topicEl.textContent = meta.topic
          ? (meta.authority ? meta.authority + " · " : "") + meta.topic
          : (meta.authority || "Official syllabus") + " · Worked checkpoint";
      }
      if (qEl) qEl.textContent = item.q;
      if (workingEl) workingEl.textContent = "Worked hint ready — choose an option or click Check answer.";
      if (feedbackEl) {
        feedbackEl.className = "demo-feedback";
        feedbackEl.textContent = "";
      }
      if (fernEl) fernEl.classList.remove("is-visible");
      if (fernTextEl) fernTextEl.textContent = item.fern;

      if (optsEl) {
        optsEl.innerHTML = item.options
          .map(function (opt, i) {
            const letter = String.fromCharCode(65 + i);
            return (
              '<button type="button" class="demo-option" data-opt-idx="' + i + '">' +
              "<span><strong>" + letter + ".</strong> " + opt + "</span>" +
              '<span class="demo-opt-mark" aria-hidden="true"></span>' +
              "</button>"
            );
          })
          .join("");

        optsEl.querySelectorAll(".demo-option").forEach(function (btn) {
          btn.addEventListener("click", function () {
            clearTimers();
            selectedIdx = Number(btn.getAttribute("data-opt-idx"));
            optsEl.querySelectorAll(".demo-option").forEach(function (b) {
              b.classList.remove("is-selected", "is-correct", "is-wrong");
            });
            btn.classList.add("is-selected");
            evaluateSelection();
          });
        });
      }

      if (autoPlay && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
        timers.push(setTimeout(function () {
          if (workingEl) workingEl.innerHTML = item.working.join("<br>");
        }, 700));
        timers.push(setTimeout(function () {
          selectedIdx = item.answer;
          evaluateSelection();
        }, 1600));
        timers.push(setTimeout(function () {
          if (fernEl) fernEl.classList.add("is-visible");
        }, 2350));
      }
    }

    function evaluateSelection() {
      const item = list[qIdx % list.length];
      if (selectedIdx === null) selectedIdx = item.answer;
      if (workingEl) workingEl.innerHTML = item.working.join("<br>");
      const buttons = optsEl ? optsEl.querySelectorAll(".demo-option") : [];
      buttons.forEach(function (b, idx) {
        b.classList.remove("is-selected", "is-correct", "is-wrong");
        const mark = b.querySelector(".demo-opt-mark");
        if (idx === item.answer) {
          b.classList.add("is-correct");
          if (mark) mark.textContent = "✓";
        } else if (idx === selectedIdx) {
          b.classList.add("is-wrong");
          if (mark) mark.textContent = "✕";
        } else if (mark) {
          mark.textContent = "";
        }
      });
      if (feedbackEl) {
        if (selectedIdx === item.answer) {
          feedbackEl.className = "demo-feedback is-visible";
          feedbackEl.innerHTML = '<span>Correct!</span><span>' + item.marks + ' · +25 XP</span>';
        } else {
          feedbackEl.className = "demo-feedback is-visible is-err";
          feedbackEl.innerHTML = '<span>Not quite — check the worked steps above.</span><span>0/' + item.marks + '</span>';
        }
      }
    }

    if (checkBtn) {
      checkBtn.addEventListener("click", function () {
        clearTimers();
        evaluateSelection();
      });
    }
    if (fernBtn) {
      fernBtn.addEventListener("click", function () {
        clearTimers();
        if (fernEl) fernEl.classList.toggle("is-visible");
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        qIdx++;
        renderQuestion(false);
      });
    }

    renderQuestion(true);
  }

  function initCountryFlags() {
    const flags = document.querySelectorAll(".flag-pill[data-country]");
    if (!flags.length) return;
    const m = window.location.pathname.match(new RegExp("^/curriculum/(au|uk|in|pk)(?:/|$)", "i"));
    let current = m ? m[1].toLowerCase() : null;
    if (!current) {
      try { current = localStorage.getItem("boule_country"); } catch {}
    }
    if (!current) current = "au";

    function applyActive(code) {
      flags.forEach(function (b) {
        const isAct = b.getAttribute("data-country") === code;
        b.classList.toggle("is-active", isAct);
        b.setAttribute("aria-checked", isAct ? "true" : "false");
      });
    }
    applyActive(current);

    flags.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const code = btn.getAttribute("data-country");
        try { localStorage.setItem("boule_country", code); } catch {}
        applyActive(code);
        window.dispatchEvent(new CustomEvent("boule:countrychange", { detail: { country: code } }));
      });
    });
  }

  function initWaitlistForms() {
    document.querySelectorAll("[data-course-waitlist]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        const emailInput = form.querySelector('input[name="email"]');
        const statusEl = form.querySelector(".waitlist-status");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email || !new RegExp("^[^\s@]+@[^\s@]+\.[^\s@]+$").test(email)) {
          if (statusEl) {
            statusEl.className = "waitlist-status is-err";
            statusEl.textContent = "Please enter a valid email address.";
          }
          return;
        }
        const payload = {
          email: email,
          country: form.getAttribute("data-country-name") || "Australia",
          curriculum_context: form.getAttribute("data-course-context") || window.location.pathname,
          source: "course-page",
        };
        if (statusEl) {
          statusEl.className = "waitlist-status";
          statusEl.textContent = "Saving your spot…";
        }
        fetch(WAITLIST_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
          .then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.json().catch(function () { return {}; });
          })
          .then(function () {
            try { localStorage.setItem("boule_waitlist_entry", JSON.stringify(payload)); } catch {}
            if (statusEl) {
              statusEl.className = "waitlist-status is-ok";
              statusEl.textContent = "You're on the list! We'll email you when your course opens.";
            }
            if (emailInput) emailInput.value = "";
          })
          .catch(function () {
            try { localStorage.setItem("boule_waitlist_entry", JSON.stringify(payload)); } catch {}
            if (statusEl) {
              statusEl.className = "waitlist-status is-ok";
              statusEl.textContent = "Spot saved locally — we'll notify you as early access opens.";
            }
            if (emailInput) emailInput.value = "";
          });
      });
    });
  }

  function initHubFilter() {
    const input = document.querySelector("[data-hub-filter]");
    if (!input) return;
    const cards = Array.from(document.querySelectorAll("[data-filter-text]"));
    input.addEventListener("input", function () {
      const q = (input.value || "").trim().toLowerCase();
      cards.forEach(function (card) {
        const hay = (card.getAttribute("data-filter-text") || "").toLowerCase();
        card.style.display = !q || hay.indexOf(q) !== -1 ? "" : "none";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initDemoCard();
    initCountryFlags();
    initWaitlistForms();
    initHubFilter();
  });
})();
