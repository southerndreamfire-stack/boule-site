/* Boule.ai — Medly-style Curriculum Mega-Menu Controller */
(function () {
  if (window.__bouleCurriculumNavInit) return;
  window.__bouleCurriculumNavInit = true;

  const MENU_URL = "/assets/curriculum-menu.json";
  const COUNTRY_NAMES = {
    au: "Australia",
    uk: "United Kingdom",
    in: "India",
    pk: "Pakistan",
  };

  let menuData = null;
  let loadingPromise = null;
  let activeCountry = detectInitialCountry();
  let activeAuthSlug = null;
  let activeYearSlug = null;
  let searchQuery = "";
  let closeTimer = null;
  let lastHoverOpenAt = 0;
  let panelEl = null;
  let triggerEl = null;

  function detectInitialCountry() {
    const m = window.location.pathname.match(new RegExp("^/curriculum/(au|uk|in|pk)(?:/|$)", "i"));
    if (m) return m[1].toLowerCase();
    try {
      const saved = (localStorage.getItem("boule_country") || "").toLowerCase();
      if (COUNTRY_NAMES[saved]) return saved;
    } catch {}
    const activeBtn = document.querySelector(".flag-pill.is-active[data-country]");
    if (activeBtn) {
      const c = activeBtn.getAttribute("data-country").toLowerCase();
      if (COUNTRY_NAMES[c]) return c;
    }
    return "au";
  }

  function loadMenu() {
    if (menuData) return Promise.resolve(menuData);
    if (!loadingPromise) {
      loadingPromise = fetch(MENU_URL)
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (data) {
          menuData = data;
          return data;
        });
    }
    return loadingPromise;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function ensureTrigger() {
    const existing = document.querySelector("[data-curriculum-nav-trigger]");
    if (existing) {
      triggerEl = existing;
      return existing;
    }
    // Upgrade existing Curriculum link in .nav-links on / or /partners/
    const nav = document.getElementById("nav-links") || document.querySelector(".nav-links");
    if (!nav) return null;
    const links = Array.from(nav.querySelectorAll("a"));
    let target = links.find(function (a) {
      return /^curricul(um|a)$/i.test((a.textContent || "").trim());
    });
    const wrap = document.createElement("div");
    wrap.className = "nav-curriculum-wrap";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-curriculum-trigger";
    btn.setAttribute("data-curriculum-nav-trigger", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-haspopup", "true");
    btn.innerHTML =
      'Curriculum <svg class="nav-curriculum-caret" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    wrap.appendChild(btn);

    if (target) {
      target.replaceWith(wrap);
    } else {
      nav.insertBefore(wrap, nav.firstChild);
    }
    triggerEl = btn;
    return btn;
  }

  function ensurePanel() {
    if (panelEl) return panelEl;
    const el = document.createElement("div");
    el.className = "cnav-panel";
    el.id = "boule-curriculum-megamenu";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Browse official curricula");
    el.innerHTML = '<div class="cnav-body"><div class="cnav-empty">Loading official curricula…</div></div>';
    document.body.appendChild(el);
    panelEl = el;

    // Clicks inside the panel must never bubble to the document outside-click closer.
    // Year/authority clicks re-render innerHTML, which detaches e.target before the
    // click reaches document, so panel.contains(e.target) would be false and close the menu.
    el.addEventListener("click", function (e) {
      const link = e.target.closest && e.target.closest("a[href]");
      if (!link) e.stopPropagation();
    });
    el.addEventListener("mouseenter", function () {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    });
    el.addEventListener("mouseleave", function () {
      scheduleClose();
    });
    return el;
  }

  function openPanel() {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = null;
    }
    const p = ensurePanel();
    if (triggerEl) triggerEl.setAttribute("aria-expanded", "true");
    p.classList.add("is-open");
    loadMenu()
      .then(function () {
        renderPanel();
      })
      .catch(function () {
        p.innerHTML =
          '<div class="cnav-body"><div class="cnav-empty">Could not load curriculum menu. <a href="/curriculum/">Browse all curricula →</a></div></div>';
      });
  }

  function closePanel() {
    if (!panelEl) return;
    panelEl.classList.remove("is-open");
    if (triggerEl) triggerEl.setAttribute("aria-expanded", "false");
  }

  function scheduleClose() {
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(closePanel, 200);
  }

  function courseUrl(c, auth, year) {
    return "/curriculum/" + activeCountry + "/" + auth.s + "/" + year.s + "/" + c[1] + "/";
  }

  function renderCourseLinks(list, allCourses, auth, year) {
    if (!list.length) return '<div class="cnav-empty">No matching courses in this stage. Try another year tab or clear the filter.</div>';
    const link = function (c) {
      return '<a class="cnav-course-link" href="' + escapeHtml(courseUrl(c, auth, year)) + '"><span>' + escapeHtml(c[0]) + '</span><span class="cnav-course-arrow" aria-hidden="true">→</span></a>';
    };
    const core = list.filter(function (c) { return c[2] === 1; });
    const rest = list.filter(function (c) { return c[2] !== 1; });
    if (allCourses.length > 16 && core.length && rest.length) {
      return '<div class="cnav-subject-label">Core subjects</div>' + core.map(link).join("") +
        '<div class="cnav-subject-label has-rule">All subjects</div>' + rest.map(link).join("");
    }
    return list.map(link).join("");
  }

  function renderPanel() {
    if (!panelEl || !menuData) return;
    const cData = menuData.countries && menuData.countries[activeCountry];
    if (!cData) return;

    const auths = cData.authorities || [];
    if (!activeAuthSlug || !auths.some(function (a) { return a.s === activeAuthSlug; })) {
      activeAuthSlug = auths[0] ? auths[0].s : null;
    }
    const currentAuth = auths.find(function (a) { return a.s === activeAuthSlug; }) || auths[0];
    const years = currentAuth ? currentAuth.y || [] : [];
    if (!activeYearSlug || !years.some(function (y) { return y.s === activeYearSlug; })) {
      activeYearSlug = years[0] ? years[0].s : null;
    }
    const currentYear = years.find(function (y) { return y.s === activeYearSlug; }) || years[0];
    const courses = currentYear ? currentYear.c || [] : [];

    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? courses.filter(function (c) { return c[0].toLowerCase().indexOf(q) !== -1; })
      : courses;

    let lastGroup = null;
    const authButtons = auths
      .map(function (a) {
        const isActive = currentAuth && a.s === currentAuth.s;
        let divider = "";
        if (a.g && a.g !== lastGroup) {
          divider = '<div class="cnav-group-label' + (lastGroup ? " has-rule" : "") + '">' + escapeHtml(a.g) + "</div>";
          lastGroup = a.g;
        }
        return (
          divider +
          '<button type="button" class="cnav-auth-btn' +
          (isActive ? " is-active" : "") +
          '" data-cnav-auth="' +
          escapeHtml(a.s) +
          '"><span>' +
          escapeHtml(a.n) +
          "</span></button>"
        );
      })
      .join("");

    const yearTabs = years
      .map(function (y) {
        const isActive = currentYear && y.s === currentYear.s;
        return (
          '<button type="button" class="cnav-year-tab' +
          (isActive ? " is-active" : "") +
          '" data-cnav-year="' +
          escapeHtml(y.s) +
          '">' +
          escapeHtml(y.l) +
          "</button>"
        );
      })
      .join("");

    const courseLinks = renderCourseLinks(filtered, courses, currentAuth, currentYear);

    const countryName = COUNTRY_NAMES[activeCountry] || activeCountry.toUpperCase();
    const authUrl = currentAuth ? "/curriculum/" + activeCountry + "/" + currentAuth.s + "/" : "/curriculum/" + activeCountry + "/";

    panelEl.innerHTML =
      '<div class="cnav-body">' +
      '  <div class="cnav-authorities" role="tablist" aria-label="Exam boards and authorities">' +
      '' +
           authButtons +
      "  </div>" +
      '  <div class="cnav-right">' +
      '    <div class="cnav-topbar">' +
      '      <div class="cnav-years" role="tablist" aria-label="Year or qualification stage">' + yearTabs + "</div>" +
      '      <div class="cnav-search-row">' +
      '        <input type="search" class="cnav-search" id="cnav-filter-input" placeholder="Filter ' + escapeHtml(currentAuth ? currentAuth.n : "") + ' courses…" value="' + escapeHtml(searchQuery) + '" aria-label="Filter courses" />' +
      "      </div>" +
      "    </div>" +
      '    <div class="cnav-courses">' + courseLinks + "</div>" +
      "  </div>" +
      "</div>" +
      '<div class="cnav-footer">' +
      '  <span class="cnav-footer-meta">' +
           (currentAuth ? '<a class="cnav-footer-link" href="' + escapeHtml(authUrl) + '">All ' + escapeHtml(currentAuth.n) + " courses</a>" : "") +
      "  </span>" +
      '  <a class="cnav-footer-link" href="/curriculum/' + escapeHtml(activeCountry) + '/">Browse all ' + escapeHtml(countryName) + " curricula →</a>" +
      "</div>";

    // Wire authority buttons
    panelEl.querySelectorAll("[data-cnav-auth]").forEach(function (btn) {
      const activate = function () {
        const s = btn.getAttribute("data-cnav-auth");
        if (s && s !== activeAuthSlug) {
          activeAuthSlug = s;
          activeYearSlug = null;
          searchQuery = "";
          renderPanel();
        }
      };
      btn.addEventListener("click", activate);
      btn.addEventListener("mouseenter", function () {
        if (window.innerWidth > 820) activate();
      });
    });

    // Wire year tabs
    panelEl.querySelectorAll("[data-cnav-year]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const y = btn.getAttribute("data-cnav-year");
        if (y && y !== activeYearSlug) {
          activeYearSlug = y;
          searchQuery = "";
          renderPanel();
        }
      });
    });

    // Wire filter input
    const input = panelEl.querySelector("#cnav-filter-input");
    if (input) {
      input.addEventListener("input", function (e) {
        searchQuery = e.target.value || "";
        const list = panelEl.querySelector(".cnav-courses");
        if (!list) return;
        const qq = searchQuery.trim().toLowerCase();
        const fl = qq
          ? courses.filter(function (c) { return c[0].toLowerCase().indexOf(qq) !== -1; })
          : courses;
        list.innerHTML = renderCourseLinks(fl, courses, currentAuth, currentYear);
      });
    }
  }

  function setCountry(code) {
    const c = String(code || "").toLowerCase();
    if (!COUNTRY_NAMES[c]) return;
    if (activeCountry !== c) {
      activeCountry = c;
      activeAuthSlug = null;
      activeYearSlug = null;
      searchQuery = "";
      if (panelEl && panelEl.classList.contains("is-open")) {
        renderPanel();
      }
    }
  }

  function init() {
    const trigger = ensureTrigger();
    if (!trigger) return;

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (panelEl && panelEl.classList.contains("is-open")) {
        if (Date.now() - lastHoverOpenAt < 600) return;
        closePanel();
      } else {
        openPanel();
      }
    });

    trigger.addEventListener("mouseenter", function () {
      if (window.innerWidth > 820) {
        if (!panelEl || !panelEl.classList.contains("is-open")) {
          lastHoverOpenAt = Date.now();
        }
        openPanel();
      }
    });
    trigger.addEventListener("mouseleave", function () {
      if (window.innerWidth > 820) scheduleClose();
    });

    // Listen to country flag clicks anywhere on page
    document.addEventListener("click", function (e) {
      const flagBtn = e.target.closest && e.target.closest("[data-country]");
      if (flagBtn) {
        setCountry(flagBtn.getAttribute("data-country"));
        return;
      }
      if (panelEl && panelEl.classList.contains("is-open")) {
        const path = typeof e.composedPath === "function" ? e.composedPath() : [];
        const insidePanel = panelEl.contains(e.target) || path.includes(panelEl);
        const insideTrigger = trigger.contains(e.target) || path.includes(trigger);
        if (!insidePanel && !insideTrigger) {
          closePanel();
        }
      }
    });

    window.addEventListener("boule:countrychange", function (e) {
      if (e && e.detail && e.detail.country) setCountry(e.detail.country);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closePanel();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
