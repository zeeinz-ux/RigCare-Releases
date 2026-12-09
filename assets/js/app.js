(function () {
  'use strict';

  var GITHUB_API_URL = 'https://api.github.com/repos/zeeinz-ux/RigCare-Releases/releases/latest';
  var FALLBACK_RELEASE_URL = 'https://github.com/zeeinz-ux/RigCare-Releases/releases';
  var FALLBACK_VERSION = 'v1.0.6';
  var CACHE_KEY = 'rigcare_release_cache_v1';
  var CACHE_TTL_MS = 10 * 60 * 1000;

  var downloadBtn = document.getElementById('download-exe-btn');
  var downloadBtnSecondary = document.getElementById('download-exe-btn-secondary');
  var assetFilenameEl = document.getElementById('asset-filename');
  var assetSizeEl = document.getElementById('asset-size');
  var releaseVersionEl = document.getElementById('release-version');
  var releaseDateEl = document.getElementById('release-date');
  var releaseSizeEl = document.getElementById('release-size');
  var releaseInstallerEl = document.getElementById('release-installer');
  var releaseNotesEl = document.getElementById('release-notes');
  var copyBtn = document.getElementById('copy-ps-btn');
  var copyBtnText = document.getElementById('copy-btn-text');
  var extraCopyBtns = document.querySelectorAll('.copy-ps-trigger');
  var psCommandEl = document.getElementById('ps-command');
  var notchCapsule = document.getElementById('notch-capsule');
  var notchContent = document.getElementById('notch-content');
  var switcherBtns = document.querySelectorAll('.switcher-btn');
  var footerYearEl = document.getElementById('footer-year');

  if (footerYearEl) {
    footerYearEl.textContent = String(new Date().getFullYear());
  }

  /* ========================================================================
     0. Theme Toggle, Scroll-Reveal Navbar, Scrollspy & Mobile Drawer
     ======================================================================== */

  var THEME_KEY = 'rigcare-theme';
  var themeToggle = document.getElementById('theme-toggle');
  var themeColorMeta = document.getElementById('theme-color');

  function applyTheme(mode, persist) {
    var nextMode = mode === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.mode = nextMode;
    document.documentElement.classList.toggle('dark', nextMode === 'dark');

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', nextMode === 'light' ? '#FAFAFA' : '#09090B');
    }

    if (themeToggle) {
      var isDark = nextMode === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    var navLogo = document.getElementById('nav-logo');
    if (navLogo) {
      navLogo.src = nextMode === 'dark' ? 'assets/icons/rigcare-logo-light.png' : 'assets/icons/rigcare-logo-dark.png';
    }

    if (persist) {
      try {
        window.localStorage.setItem(THEME_KEY, nextMode);
      } catch (err) {
        /* Storage may be unavailable in private mode. */
      }
    }
  }

  /* Initialize theme: valid saved choice > system preference > dark.
     Mirrors the no-flash inline script in index.html exactly. */
  (function () {
    var mode = null;
    try {
      var savedTheme = window.localStorage.getItem(THEME_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        mode = savedTheme;
      }
    } catch (err) {
      mode = null;
    }
    if (!mode) {
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        mode = 'dark';
      } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        mode = 'light';
      } else {
        mode = 'dark';
      }
    }
    applyTheme(mode, false);
  })();

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var currentMode = document.documentElement.dataset.mode;
      applyTheme(currentMode === 'light' ? 'dark' : 'light', true);
    });
  }

  var headerBar = document.getElementById('header-bar');
  var navLinks = document.querySelectorAll('.nav-link');
  var mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
  var mobileMenuBtn = document.getElementById('mobile-menu-btn');
  var mobileDrawer = document.getElementById('mobile-drawer');
  var SECTION_IDS = ['home', 'preview', 'features', 'install', 'faq'];
  var scrollRafId = 0;

  function setActiveNavSection(activeId) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute('data-section') === activeId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
    mobileNavLinks.forEach(function (link) {
      var isActive = link.getAttribute('data-section') === activeId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function updateHeaderOnScroll() {
    scrollRafId = 0;
    if (headerBar) {
      headerBar.classList.toggle('is-scrolled', window.scrollY > 60);
    }

    var triggerY = window.scrollY + Math.max(120, window.innerHeight * 0.32);
    var current = SECTION_IDS[0];
    for (var i = 0; i < SECTION_IDS.length; i += 1) {
      var el = document.getElementById(SECTION_IDS[i]);
      if (el && el.getBoundingClientRect().top + window.scrollY <= triggerY) {
        current = SECTION_IDS[i];
      }
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = SECTION_IDS[SECTION_IDS.length - 1];
    }

    setActiveNavSection(current);
  }

  function scheduleHeaderUpdate() {
    if (scrollRafId === 0) {
      scrollRafId = window.requestAnimationFrame(updateHeaderOnScroll);
    }
  }

  window.addEventListener('scroll', scheduleHeaderUpdate, { passive: true });
  window.addEventListener('resize', scheduleHeaderUpdate, { passive: true });
  window.addEventListener('load', scheduleHeaderUpdate);
  updateHeaderOnScroll();

  function setMobileDrawerOpen(isOpen) {
    if (!mobileDrawer || !mobileMenuBtn) {
      return;
    }
    mobileDrawer.classList.toggle('is-open', isOpen);
    mobileDrawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  }

  function isMobileDrawerOpen() {
    return !!mobileDrawer && mobileDrawer.classList.contains('is-open');
  }

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', function () {
      setMobileDrawerOpen(!isMobileDrawerOpen());
    });

    mobileDrawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileDrawerOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && isMobileDrawerOpen()) {
        setMobileDrawerOpen(false);
        mobileMenuBtn.focus();
      }
    });

    var desktopQuery = window.matchMedia('(min-width: 769px)');

    function closeDrawerOnDesktop(event) {
      if (event.matches && isMobileDrawerOpen()) {
        setMobileDrawerOpen(false);
      }
    }

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', closeDrawerOnDesktop);
    } else if (desktopQuery.addListener) {
      desktopQuery.addListener(closeDrawerOnDesktop);
    }
  }

  /* ========================================================================
     1. GitHub Releases API + 10-Minute localStorage Cache
     ======================================================================== */

  function formatMegabytes(bytes) {
    if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) {
      return 'Windows 10 & 11';
    }
    var mb = bytes / (1024 * 1024);
    return mb.toFixed(1) + ' MB';
  }

  var DEFAULT_RELEASE_NOTES = 'No release notes published for this version yet.';

  function formatReleaseDate(value) {
    if (typeof value !== 'string' || !value.trim()) {
      return null;
    }
    var date = new Date(value);
    if (isNaN(date.getTime())) {
      return null;
    }
    try {
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (err) {
      return null;
    }
  }

  function formatReleaseSize(bytes) {
    if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) {
      return '—';
    }
    return formatMegabytes(bytes);
  }

  function pickInstallerAsset(assets, version) {
    var named = (Array.isArray(assets) ? assets : []).filter(function (asset) {
      return asset && typeof asset.name === 'string';
    });

    var bareVersion = String(version || '').replace(/^v/i, '');

    function matching(pattern) {
      return named.filter(function (asset) {
        return pattern.test(asset.name);
      });
    }

    function newest(items) {
      return items.slice().sort(function (a, b) {
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      })[0] || null;
    }

    var setupAssets = matching(/-setup\.exe$/i);

    /* Release assets keep old installers from previous tags, and the API order is
       upload order, not version order. Prefer the asset named after this release,
       then the most recently uploaded setup, then any executable. */
    if (bareVersion) {
      var versionAsset = newest(setupAssets.filter(function (asset) {
        return asset.name.indexOf(bareVersion) !== -1;
      }));
      if (versionAsset) {
        return versionAsset;
      }
    }

    return newest(setupAssets) || newest(matching(/\.exe$/i));
  }

  function setLoadingState(isLoading) {
    /* Both download links share one loading state (see AGENTS.md): the hero
       pill and the install-card pill must never disagree about aria-busy,
       the .is-loading visual, or the "Checking version…" label. */
    var downloadBtnText = document.getElementById('download-btn-text');
    var downloadBtnTextSecondary = document.getElementById('download-btn-text-secondary');
    if (downloadBtn) {
      if (isLoading) {
        downloadBtn.setAttribute('aria-busy', 'true');
      } else {
        downloadBtn.removeAttribute('aria-busy');
      }
      downloadBtn.classList.toggle('is-loading', isLoading);
    }
    if (downloadBtnSecondary) {
      if (isLoading) {
        downloadBtnSecondary.setAttribute('aria-busy', 'true');
      } else {
        downloadBtnSecondary.removeAttribute('aria-busy');
      }
      downloadBtnSecondary.classList.toggle('is-loading', isLoading);
    }
    if (isLoading) {
      if (downloadBtnText) downloadBtnText.textContent = 'Checking version…';
      if (downloadBtnTextSecondary) downloadBtnTextSecondary.textContent = 'Checking version…';
    }
    if (assetFilenameEl) {
      assetFilenameEl.textContent = isLoading ? 'Checking latest release…' : assetFilenameEl.textContent;
      assetFilenameEl.classList.toggle('is-loading-text', isLoading);
    }
    if (assetSizeEl) {
      assetSizeEl.textContent = isLoading ? '...' : assetSizeEl.textContent;
    }
  }

  /* Only https://github.com URLs may become download hrefs. API payloads and
     cached payloads are untrusted input: a poisoned or stale cache entry must
     never point the download buttons at a third-party or script URL. */
  function isValidGithubUrl(value) {
    if (typeof value !== 'string' || !value.trim()) {
      return false;
    }
    try {
      var parsed = new URL(value.trim());
      return parsed.protocol === 'https:' && parsed.hostname === 'github.com';
    } catch (err) {
      return false;
    }
  }

  function updateDOMWithRelease(data) {
    var version = (data && typeof data.tag_name === 'string' && data.tag_name.trim())
      ? data.tag_name.trim()
      : FALLBACK_VERSION;
    var exeAsset = pickInstallerAsset(data && data.assets, version);
    var bareVersion = String(version).replace(/^v/i, '');
    var installerName = (exeAsset && exeAsset.name) ? exeAsset.name : 'RigCare_' + bareVersion + '_x64-setup.exe';
    var releaseNotes = (data && typeof data.body === 'string' && data.body.trim()) ? data.body.trim() : DEFAULT_RELEASE_NOTES;

    if (releaseVersionEl) {
      releaseVersionEl.textContent = version;
    }
    if (releaseDateEl) {
      var formattedDate = formatReleaseDate(data && data.published_at);
      releaseDateEl.textContent = formattedDate || '—';
      if (formattedDate && typeof data.published_at === 'string') {
        releaseDateEl.setAttribute('datetime', data.published_at.trim());
      } else {
        releaseDateEl.removeAttribute('datetime');
      }
    }
    if (releaseSizeEl) {
      releaseSizeEl.textContent = formatReleaseSize(exeAsset && exeAsset.size);
    }
    if (releaseInstallerEl) {
      releaseInstallerEl.textContent = installerName;
      releaseInstallerEl.title = installerName;
    }
    if (releaseNotesEl) {
      /* Always textContent: release bodies come from the GitHub API. */
      releaseNotesEl.textContent = releaseNotes;
    }

    if (downloadBtn) {
      var btnText = document.getElementById('download-btn-text');
      if (btnText) btnText.textContent = 'Download ' + version;
    }
    if (downloadBtnSecondary) {
      var btnTextSecondary = document.getElementById('download-btn-text-secondary');
      if (btnTextSecondary) btnTextSecondary.textContent = 'Download ' + version;
    }

    var downloadUrl = (exeAsset && isValidGithubUrl(exeAsset.browser_download_url))
      ? exeAsset.browser_download_url.trim()
      : null;

    if (downloadUrl) {
      if (downloadBtn) downloadBtn.href = downloadUrl;
      if (downloadBtnSecondary) downloadBtnSecondary.href = downloadUrl;
      if (assetFilenameEl) assetFilenameEl.textContent = installerName;
      if (assetSizeEl) assetSizeEl.textContent = formatMegabytes(exeAsset.size);
    } else {
      var fallbackHref = (data && isValidGithubUrl(data.html_url)) ? data.html_url.trim() : FALLBACK_RELEASE_URL;
      if (downloadBtn) downloadBtn.href = fallbackHref;
      if (downloadBtnSecondary) downloadBtnSecondary.href = fallbackHref;
      if (assetFilenameEl) assetFilenameEl.textContent = installerName;
      if (assetSizeEl) assetSizeEl.textContent = 'GitHub Releases';
    }
  }

  function fetchLatestRelease() {
    var cached = (function () {
      try {
        var raw = window.localStorage.getItem(CACHE_KEY);
        if (!raw) return null;
        var parsed = JSON.parse(raw);
        if (!parsed || typeof parsed.timestamp !== 'number' || !parsed.payload) return null;
        if (Date.now() - parsed.timestamp > CACHE_TTL_MS) return null;
        return parsed.payload;
      } catch (err) { return null; }
    })();

    if (cached) {
      updateDOMWithRelease(cached);
      setLoadingState(false);
      return;
    }

    setLoadingState(true);
    fetch(GITHUB_API_URL, { headers: { 'Accept': 'application/vnd.github+json' } })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data.tag_name === 'string') {
          try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), payload: data }));
          } catch (e) {}
          updateDOMWithRelease(data);
        } else {
          throw new Error('Invalid API response');
        }
      })
      .catch(function (err) {
        console.warn('Fetch failed, using fallback:', err);
        updateDOMWithRelease({ tag_name: FALLBACK_VERSION, html_url: FALLBACK_RELEASE_URL, assets: [] });
      })
      .finally(function () {
        setLoadingState(false);
      });
  }

  /* ========================================================================
     2. PowerShell Command Copy Button
     ======================================================================== */

  function fallbackCopyText(text, onCopied) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      if (onCopied) {
        onCopied();
      }
    } catch (err) {
      /* Clipboard unavailable */
    }
    document.body.removeChild(textarea);
  }

  function bindCopyTrigger(btn, labelEl) {
    if (!btn || !psCommandEl) {
      return;
    }
    var resetTimer = null;
    btn.addEventListener('click', function () {
      var cmd = psCommandEl.textContent ? psCommandEl.textContent.trim() : '';
      if (!cmd) {
        return;
      }
      var onCopied = function () {
        btn.classList.add('is-copied');
        if (labelEl) {
          labelEl.textContent = 'Copied';
        }
        if (resetTimer) {
          window.clearTimeout(resetTimer);
        }
        resetTimer = window.setTimeout(function () {
          btn.classList.remove('is-copied');
          if (labelEl) {
            labelEl.textContent = 'Copy';
          }
        }, 2000);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cmd).then(onCopied).catch(function () {
          fallbackCopyText(cmd, onCopied);
        });
      } else {
        fallbackCopyText(cmd, onCopied);
      }
    });
  }

  bindCopyTrigger(copyBtn, copyBtnText);
  extraCopyBtns.forEach(function (btn) {
    bindCopyTrigger(btn, btn.querySelector('.copy-btn-label'));
  });

  /* ========================================================================
     3. Interactive Notch Sandbox
     ======================================================================== */

  var activeMode = 'telemetry';
  var hydrationMl = 1500;
  var hydrationGoalMl = 2500;
  var lyricStep = 0;
  var lyricProgress = 42;
  var worshipSecondsLeft = 4425;
  var telemetryTick = 0;

  var LYRIC_LINES = [
    '01:14  Signal steady through the midnight frame',
    '01:18  Every thermal curve balanced in obsidian calm',
    '01:22  Zero latency across the open workspace'
  ];

  function padTwo(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatCountdown(totalSec) {
    var hrs = Math.floor(totalSec / 3600);
    var mins = Math.floor((totalSec % 3600) / 60);
    var secs = totalSec % 60;
    return padTwo(hrs) + ':' + padTwo(mins) + ':' + padTwo(secs);
  }

  function renderTelemetryMode() {
    var cpuTemp = 44 + (telemetryTick % 3);
    var gpuTemp = 39 + (telemetryTick % 2);
    var fanRpm = 1420 + (telemetryTick % 3) * 20;

    return (
      '<div class="nc-row">' +
        '<div class="nc-left">' +
          '<div class="nc-badge-icon nc-sky" aria-hidden="true">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>' +
            '</svg>' +
          '</div>' +
          '<div style="min-width:0;">' +
            '<div class="nc-title">Ring0 Telemetry Active</div>' +
            '<div class="nc-sub">Fan-Stop Guard: OK / Idle Drift +0.4 C</div>' +
          '</div>' +
        '</div>' +
        '<div class="nc-metrics">' +
          '<div class="nc-metric-pill">' +
            '<span class="nc-metric-val">' + cpuTemp + ' C</span>' +
            '<span class="nc-metric-key">CPU</span>' +
          '</div>' +
          '<div class="nc-metric-pill">' +
            '<span class="nc-metric-val">' + gpuTemp + ' C</span>' +
            '<span class="nc-metric-key">GPU</span>' +
          '</div>' +
          '<div class="nc-metric-pill">' +
            '<span class="nc-metric-val">' + fanRpm + '</span>' +
            '<span class="nc-metric-key">RPM</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderLyricsMode() {
    var line = LYRIC_LINES[lyricStep % LYRIC_LINES.length];
    return (
      '<div>' +
        '<div class="nc-row">' +
          '<div class="nc-left">' +
            '<div class="nc-badge-icon nc-sky" aria-hidden="true">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M9 18V5l12-2v13"></path>' +
                '<circle cx="6" cy="18" r="3"></circle>' +
                '<circle cx="18" cy="16" r="3"></circle>' +
              '</svg>' +
            '</div>' +
            '<div style="min-width:0;">' +
              '<div class="nc-title">Midnight Telemetry (SMTC)</div>' +
              '<div class="nc-sub">Spotify.exe / Mixer 78%</div>' +
            '</div>' +
          '</div>' +
          '<span class="card-badge mono-text">SYNCED</span>' +
        '</div>' +
        '<div class="nc-lyric-line">' + line + '</div>' +
        '<div class="nc-progress-wrap">' +
          '<div class="nc-progress-track">' +
            '<div class="nc-progress-bar" style="width:' + lyricProgress + '%;"></div>' +
          '</div>' +
          '<span class="nc-metric-key">' + lyricProgress + '%</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderWorshipMode() {
    return (
      '<div class="nc-row">' +
        '<div class="nc-left">' +
          '<div class="nc-badge-icon nc-amber" aria-hidden="true">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>' +
            '</svg>' +
          '</div>' +
          '<div style="min-width:0;">' +
            '<div class="nc-title">Maghrib Astronomical Arc</div>' +
            '<div class="nc-sub">Solar elevation -0.83 deg / Inclusive Mode</div>' +
          '</div>' +
        '</div>' +
        '<div class="nc-metrics">' +
          '<div class="nc-metric-pill">' +
            '<span class="nc-metric-val">' + formatCountdown(worshipSecondsLeft) + '</span>' +
            '<span class="nc-metric-key">NEXT PRAYER</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderHydrationMode() {
    var pct = Math.min(100, Math.round((hydrationMl / hydrationGoalMl) * 100));
    return (
      '<div class="nc-row">' +
        '<div class="nc-left">' +
          '<div class="nc-badge-icon nc-sky" aria-hidden="true">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path>' +
            '</svg>' +
          '</div>' +
          '<div style="min-width:0;">' +
            '<div class="nc-title">Hydration Ring Tracker (' + pct + '%)</div>' +
            '<div class="nc-sub mono-text">' + hydrationMl + ' / ' + hydrationGoalMl + ' ml logged today</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" id="sandbox-hydrate-btn" class="nc-action-chip">+250 ml</button>' +
      '</div>'
    );
  }

  function renderShelfMode() {
    return (
      '<div>' +
        '<div class="nc-row">' +
          '<div class="nc-left">' +
            '<div class="nc-badge-icon nc-emerald" aria-hidden="true">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"></path>' +
              '</svg>' +
            '</div>' +
            '<div style="min-width:0;">' +
              '<div class="nc-title">Temporary File &amp; Folder Shelf</div>' +
              '<div class="nc-sub">3 staged items ready to drag across desktops</div>' +
            '</div>' +
          '</div>' +
          '<span class="card-badge mono-text">PINNED</span>' +
        '</div>' +
        '<div class="nc-shelf-items">' +
          '<span class="nc-file-chip">health-report.pdf</span>' +
          '<span class="nc-file-chip">rig-logs.zip</span>' +
          '<span class="nc-file-chip">exports/</span>' +
        '</div>' +
      '</div>'
    );
  }

  function renderTranslateMode() {
    return (
      '<div>' +
        '<div class="nc-row">' +
          '<div class="nc-left">' +
            '<div class="nc-badge-icon nc-sky" aria-hidden="true">' +
              '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
                '<path d="m5 8 6 6"></path>' +
                '<path d="m4 14 6-6 2-3"></path>' +
                '<path d="M2 5h12"></path>' +
                '<path d="M7 2h1"></path>' +
                '<path d="m22 22-5-10-5 10"></path>' +
                '<path d="M14 18h6"></path>' +
              '</svg>' +
            '</div>' +
            '<div style="min-width:0;">' +
              '<div class="nc-title">Quick Translate &amp; Voice-to-Clipboard</div>' +
              '<div class="nc-sub">Instant capsule lookup without switching tabs</div>' +
            '</div>' +
          '</div>' +
          '<span class="card-badge mono-text">EN -&gt; ID</span>' +
        '</div>' +
        '<div class="nc-translate-pair">' +
          '<div class="nc-lang-col">' +
            '<span class="nc-lang-tag">EN</span>' +
            '<span class="nc-lang-text">Thermal paste health optimal</span>' +
          '</div>' +
          '<span class="mono-text" aria-hidden="true">-&gt;</span>' +
          '<div class="nc-lang-col">' +
            '<span class="nc-lang-tag">ID</span>' +
            '<span class="nc-lang-text">Kondisi pasta termal optimal</span>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function renderNotchContent(animate) {
    if (!notchCapsule || !notchContent) {
      return;
    }

    notchCapsule.setAttribute('data-mode', activeMode);

    var html = '';
    if (activeMode === 'telemetry') {
      html = renderTelemetryMode();
    } else if (activeMode === 'lyrics') {
      html = renderLyricsMode();
    } else if (activeMode === 'worship') {
      html = renderWorshipMode();
    } else if (activeMode === 'hydration') {
      html = renderHydrationMode();
    } else if (activeMode === 'shelf') {
      html = renderShelfMode();
    } else if (activeMode === 'translate') {
      html = renderTranslateMode();
    }

    if (animate) {
      notchContent.style.animation = 'none';
      /* Trigger reflow only when user switches tab */
      void notchContent.offsetWidth;
      notchContent.style.animation = '';
    }

    notchContent.innerHTML = html;

    if (activeMode === 'hydration') {
      var hydrateBtn = document.getElementById('sandbox-hydrate-btn');
      if (hydrateBtn) {
        hydrateBtn.addEventListener('click', function () {
          hydrationMl = hydrationMl >= hydrationGoalMl ? 250 : hydrationMl + 250;
          renderNotchContent(false);
        });
      }
    }
  }

  var switcherCount = switcherBtns.length;

  function activateSwitcher(btn, moveFocus) {
    var mode = btn.getAttribute('data-mode');
    if (!mode) {
      return;
    }

    var changed = mode !== activeMode;
    activeMode = mode;

    switcherBtns.forEach(function (other) {
      var isTarget = other === btn;
      other.classList.toggle('is-active', isTarget);
      other.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      other.setAttribute('tabindex', isTarget ? '0' : '-1');
    });

    if (notchCapsule) {
      notchCapsule.setAttribute('aria-labelledby', btn.id);
    }
    if (moveFocus) {
      btn.focus();
    }
    if (changed) {
      renderNotchContent(true);
    }
  }

  switcherBtns.forEach(function (btn, index) {
    var mode = btn.getAttribute('data-mode');
    if (mode) {
      btn.id = 'notch-tab-' + mode;
      btn.setAttribute('aria-controls', 'notch-capsule');
      btn.setAttribute('tabindex', btn.classList.contains('is-active') ? '0' : '-1');
    }

    btn.addEventListener('click', function () {
      activateSwitcher(btn, false);
    });

    btn.addEventListener('keydown', function (event) {
      var next = -1;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (index + 1) % switcherCount;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (index - 1 + switcherCount) % switcherCount;
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = switcherCount - 1;
      }
      if (next >= 0) {
        event.preventDefault();
        activateSwitcher(switcherBtns[next], true);
      }
    });
  });

  if (notchCapsule) {
    notchCapsule.setAttribute('role', 'tabpanel');
    var initialTab = document.querySelector('.switcher-btn.is-active');
    if (initialTab) {
      notchCapsule.setAttribute('aria-labelledby', initialTab.id);
    }
  }

  /* Pause the 1500ms demo tick when the tab is hidden, the preview section
     is off-screen, or the user prefers reduced motion. Tab clicks still
     render on demand via activateSwitcher() -> renderNotchContent(true). */
  var notchIntervalId = null;
  var previewSection = document.getElementById('preview');
  var previewInView = true;
  var reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function notchTick() {
    telemetryTick += 1;
    if (worshipSecondsLeft > 0) {
      worshipSecondsLeft -= 1;
    } else {
      worshipSecondsLeft = 4425;
    }

    if (activeMode === 'lyrics') {
      lyricProgress = lyricProgress >= 96 ? 18 : lyricProgress + 4;
      if (telemetryTick % 2 === 0) {
        lyricStep += 1;
      }
      renderNotchContent(false);
    } else if (activeMode === 'worship' || activeMode === 'telemetry') {
      renderNotchContent(false);
    }
  }

  function shouldPauseNotch() {
    if (document.hidden) {
      return true;
    }
    if (!previewInView) {
      return true;
    }
    if (reducedMotionQuery && reducedMotionQuery.matches) {
      return true;
    }
    return false;
  }

  function syncNotchInterval() {
    if (shouldPauseNotch()) {
      if (notchIntervalId !== null) {
        window.clearInterval(notchIntervalId);
        notchIntervalId = null;
      }
    } else if (notchIntervalId === null) {
      notchIntervalId = window.setInterval(notchTick, 1500);
    }
  }

  document.addEventListener('visibilitychange', syncNotchInterval);

  if (previewSection && typeof window.IntersectionObserver === 'function') {
    var previewObserver = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.target === previewSection) {
          previewInView = entry.isIntersecting;
        }
      });
      syncNotchInterval();
    });
    previewObserver.observe(previewSection);
  }

  if (reducedMotionQuery) {
    if (reducedMotionQuery.addEventListener) {
      reducedMotionQuery.addEventListener('change', syncNotchInterval);
    } else if (reducedMotionQuery.addListener) {
      reducedMotionQuery.addListener(syncNotchInterval);
    }
  }

  syncNotchInterval();

  renderNotchContent(false);
  fetchLatestRelease();
})();
