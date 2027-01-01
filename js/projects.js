
    (function () {
      var overlay = document.getElementById('warningOverlay');
      if (!overlay) return;
      var KEY = 'tos_warning_acknowledged';

      function readAck() {
        try { if (window.localStorage.getItem(KEY) === 'true') return true; } catch (e) {}
        try { if (document.cookie.indexOf(KEY + '=1') !== -1) return true; } catch (e) {}
        return false;
      }
      function saveAck() {
        try { window.localStorage.setItem(KEY, 'true'); } catch (e) {}
        try { document.cookie = KEY + '=1; max-age=31536000; path=/; SameSite=Lax'; } catch (e) {}
      }
      function closeGate() {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
        document.body.classList.remove('warning-active');
      }

      if (readAck()) { closeGate(); return; }

      var check = document.getElementById('warningCheck');
      var btn = document.getElementById('warningOkBtn');
      var row = document.querySelector('.warning-check');
      if (!check || !btn) return;

      // Keep the button look in sync with the checkbox, however its state changed
      // (tap, keyboard, or the browser restoring it after a reload / back navigation).
      function sync() {
        btn.classList.toggle('is-locked', !check.checked);
        btn.setAttribute('aria-disabled', String(!check.checked));
      }
      sync();
      ['change', 'input', 'click'].forEach(function (ev) { check.addEventListener(ev, sync); });
      window.addEventListener('pageshow', sync);
      var watch = setInterval(function () {
        if (!document.body.contains(overlay)) { clearInterval(watch); return; }
        sync();
      }, 300);

      btn.addEventListener('click', function () {
        // Read the checkbox itself at click time, never a stale flag.
        if (!check.checked) {
          row.classList.remove('nudge');
          void row.offsetWidth;
          row.classList.add('nudge');
          return;
        }
        saveAck();
        clearInterval(watch);
        closeGate();
      });
    })();
  
;

    const projects = [
      {
        id: 'proj2',
        title: 'Fake Stream Script 24/7 ',
        description: 'An advanced tool for managing and creating fake streams using third-party servers.',
        icon: 'mi mi-github',
        repoUrl: 'https://github.com/SKRT7-0day/discord-24-7-rich-presence.git',
        manualTags: ['Node.js', 'Termux'],
        comingSoon: false
      },
      {
        id: 'proj4',
        title: 'SKRT7-Discord-24-7',
        description: 'Initial Release (v1.0.0) — A lightweight Node.js script to keep your Discord account online 24/7 with minimal resource usage. Features secure .env token handling and full compatibility with VPS, Replit, and mobile terminals. Warning: For educational purposes only; use at your own risk as self-botting violates Discord ToS.',
        icon: 'mi mi-github',
        repoUrl: 'https://github.com/SKRT7-0day/SKRT7-0day--discord-24-7-selfbot.git',
        manualTags: ['Node.js', 'Discord'],
        comingSoon: false
      },
      {
        id: 'proj3',
        title: 'Upcoming Project...',
        description: 'A reserved spot for your next project. Details and code coming soon.',
        icon: 'mi mi-code',
        repoUrl: '',
        manualTags: [],
        comingSoon: true
      }
    ];

    const PROJECT_SHAPES = ["M50 1.41506C53.64881 1.41506 57.29761 2.72595 60.18734 5.34774C63.12687 8.01471 66.99502 9.4226 70.96113 9.26908C78.75895 8.96723 85.51223 14.6339 86.56904 22.36567C87.10656 26.29818 89.16476 29.86309 92.30165 32.29484C98.46916 37.07596 100 45.7578 95.83968 52.35999C93.72367 55.71798 93.00887 59.77184 93.84876 63.65103C95.5001 71.27798 91.09222 78.91266 83.66142 81.29603C79.882 82.50825 76.72865 85.15422 74.87855 88.66573C71.24105 95.56977 62.95693 98.58494 55.73261 95.63428C52.0582 94.13353 47.9418 94.13353 44.26739 95.63428C37.04307 98.58494 28.75895 95.56977 25.12145 88.66573C23.27135 85.15422 20.118 82.50825 16.33858 81.29603C8.90778 78.91266 4.4999 71.27798 6.15124 63.65103C6.99113 59.77184 6.27633 55.71798 4.16032 52.35999C0 45.7578 1.53084 37.07596 7.69835 32.29484C10.83524 29.86309 12.89344 26.29818 13.43096 22.36567C14.48777 14.6339 21.24105 8.96723 29.03887 9.26908C33.00498 9.4226 36.87313 8.01471 39.81266 5.34774C42.70239 2.72595 46.35119 1.41506 50 1.41506Z", "M50 2.18241C54.87956 2.18241 59.75913 4.04001 63.48739 7.75521C66.53731 10.79446 70.52434 12.71451 74.80211 13.2041C85.2605 14.40105 92.78088 23.8313 91.62061 34.29383C91.14603 38.57329 92.13075 42.88761 94.41512 46.53736C100 55.46035 97.31601 67.21967 88.41266 72.83582C84.77095 75.13298 82.01184 78.59279 80.58263 82.65437C77.08848 92.5842 66.22122 97.81759 56.2792 94.35829C52.21263 92.94334 47.78737 92.94334 43.7208 94.35829C33.77878 97.81759 22.91152 92.5842 19.41737 82.65437C17.98816 78.59279 15.22905 75.13298 11.58734 72.83582C2.68399 67.21967 0 55.46035 5.58488 46.53736C7.86925 42.88761 8.85397 38.57329 8.37939 34.29383C7.21912 23.8313 14.7395 14.40105 25.19789 13.2041C29.47566 12.71451 33.46269 10.79446 36.51261 7.75521C40.24087 4.04001 45.12044 2.18241 50 2.18241Z", "M71.65248 87.28998C69.96478 88.26239 68.39561 89.44054 66.98289 90.80259C66.93294 90.85074 66.883 90.8989 66.83305 90.94705C57.44325 100 42.56941 99.9869 33.19557 90.91742C30.37493 88.18836 26.92722 86.19377 23.15537 85.10891C23.08869 85.08973 23.02202 85.07055 22.95534 85.05137C10.42035 81.44604 2.99478 68.55837 6.16226 55.90565C7.11537 52.09837 7.11888 48.11527 6.17248 44.30632C6.15575 44.23899 6.13902 44.17166 6.12229 44.10432C2.97711 31.44604 10.42537 18.57147 22.96669 14.98823C26.74045 13.91001 30.19166 11.9215 33.01711 9.19741C33.06706 9.14926 33.117 9.1011 33.16695 9.05295C42.55675 0 57.43059 0.0131 66.80443 9.08258C69.62507 11.81164 73.07278 13.80623 76.84463 14.89109C76.91131 14.91027 76.97798 14.92945 77.04466 14.94863C89.57965 18.55396 97.00522 31.44163 93.83774 44.09435C92.88463 47.90163 92.88112 51.88473 93.82752 55.69368C93.84425 55.76101 93.86098 55.82834 93.87771 55.89568C97.02289 68.55396 89.57463 81.42853 77.03331 85.01177C75.14643 85.55088 73.34019 86.31756 71.65248 87.28998Z"];
    const PROJECT_TONES = ['c-blue', 'c-red', 'c-green'];

    const COUNTER_BASE = 'https://countapi.mileshilliard.com/api/v1';
    const COUNTER_PREFIX = 'skrt7-bio-projects_';

    const LANG_STYLES = {
      'JavaScript':   { bg: '#f7df1e', color: '#000000', label: 'JS' },
      'TypeScript':   { bg: '#3178c6', color: '#ffffff', label: 'TS' },
      'HTML':         { bg: '#e34c26', color: '#ffffff', label: '</>' },
      'CSS':          { bg: '#264de4', color: '#ffffff', label: '{}' },
      'Python':       { bg: '#3776ab', color: '#ffd43b', label: 'PY' },
      'Node.js':      { bg: '#3c873a', color: '#ffffff', label: 'JS' },
      'Java':         { bg: '#5382a1', color: '#ffffff', label: 'JV' },
      'C++':          { bg: '#00599c', color: '#ffffff', label: 'C++' },
      'C':            { bg: '#555555', color: '#ffffff', label: 'C' },
      'C#':           { bg: '#68217a', color: '#ffffff', label: 'C#' },
      'PHP':          { bg: '#777bb4', color: '#ffffff', label: 'PHP' },
      'Ruby':         { bg: '#cc342d', color: '#ffffff', label: 'RB' },
      'Go':           { bg: '#00add8', color: '#ffffff', label: 'GO' },
      'Rust':         { bg: '#000000', color: '#f74c00', label: 'RS' },
      'Shell':        { bg: '#89e051', color: '#000000', label: 'SH' },
      'Dockerfile':   { bg: '#0db7ed', color: '#ffffff', icon: 'mi mi-docker' },
      'Vue':          { bg: '#41b883', color: '#ffffff', label: 'V' },
      'Swift':        { bg: '#f05138', color: '#ffffff', label: 'SW' },
      'Kotlin':       { bg: '#7f52ff', color: '#ffffff', label: 'KT' },
      'Lua':          { bg: '#000080', color: '#ffffff', label: 'LU' },

      'Discord':      { bg: '#5865F2', color: '#ffffff', icon: 'mi mi-discord' },
      'Termux':       { bg: '#000000', color: '#00e676', icon: 'mi mi-terminal' }
    };

    function extractGithubRepo(url) {
      if (!url) return null;
      const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/i);
      if (!match) return null;
      return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
    }

    async function fetchRepoLanguages(owner, repo) {
      try {
        const res = await fetch(`https://api.github.com/repos/${owner}/${repo}/languages`);
        if (!res.ok) return [];
        const data = await res.json();
        return Object.keys(data).sort((a, b) => data[b] - data[a]).slice(0, 3);
      } catch (err) {
        console.error('Failed to fetch languages for', owner, repo, err);
        return [];
      }
    }

    async function getStarCount(projectId) {
      try {
        const res = await fetch(`${COUNTER_BASE}/get/${COUNTER_PREFIX}${projectId}`);
        if (!res.ok) return 0;
        const data = await res.json();
        return parseInt(data.value, 10) || 0;
      } catch (err) {
        console.error('Failed to get star count for', projectId, err);
        return 0;
      }
    }

    async function incrementStarCount(projectId) {
      try {
        const res = await fetch(`${COUNTER_BASE}/hit/${COUNTER_PREFIX}${projectId}`);
        if (!res.ok) return null;
        const data = await res.json();
        return parseInt(data.value, 10);
      } catch (err) {
        console.error('Failed to increment star count for', projectId, err);
        return null;
      }
    }

    async function decrementStarCount(projectId) {
      try {
        const current = await getStarCount(projectId);
        const newValue = Math.max(0, current - 1);
        const res = await fetch(`${COUNTER_BASE}/set/${COUNTER_PREFIX}${projectId}?value=${newValue}`);
        if (!res.ok) return null;
        const data = await res.json();
        return parseInt(data.value, 10);
      } catch (err) {
        console.error('Failed to decrement star count for', projectId, err);
        return null;
      }
    }

    function createProjectCard(project, index) {
      const card = document.createElement('div');
      card.className = 'project-card' + (project.comingSoon ? ' coming-soon' : '');
      card.style.animation = `fadeSlideUp 0.8s ${0.1 * (index + 1)}s forwards`;

      const iconClass = project.icon + ' project-icon' + (project.comingSoon ? ' dimmed' : '');
      const titleClass = 'project-title' + (project.comingSoon ? ' dimmed' : '');
      const descClass = 'project-desc' + (project.comingSoon ? ' dimmed' : '');

      card.innerHTML = `
        <span class="f-ico ${project.comingSoon ? 'c-muted' : PROJECT_TONES[index % PROJECT_TONES.length]}"><svg class="f-shape" viewBox="0 0 100 100" aria-hidden="true"><path d="${PROJECT_SHAPES[index % PROJECT_SHAPES.length]}"/></svg><i class="${iconClass} f-glyph"></i></span>
        <h2 class="${titleClass}">${project.title}</h2>
        <p class="${descClass}">${project.description}</p>
        <div class="project-tags" id="tags-${project.id}"></div>
        <div class="actions">
          ${project.comingSoon
            ? `<a href="#" class="project-link disabled">Not Available Yet</a>`
            : `<a href="${project.repoUrl || '#'}" target="_blank" rel="noopener noreferrer" class="project-link">View Project</a>
               <button class="star-btn" id="star-btn-${project.id}" disabled>
                 <svg class="star-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.4l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.7l6-.8L12 3.4z"/></svg> <span class="star-count">-</span>
               </button>`
          }
        </div>
      `;
      return card;
    }

    function tagMarkup(name) {
      const style = LANG_STYLES[name];
      if (!style) {
        return `<span class="tag">${name}</span>`;
      }
      const swatchInner = style.icon ? `<i class="${style.icon}" style="font-size:0.85rem;"></i>` : style.label;
      return `<span class="lang-badge"><span class="lang-swatch" style="background:${style.bg};color:${style.color};">${swatchInner}</span>${name}</span>`;
    }

    function renderTags(project) {
      const tagsContainer = document.getElementById(`tags-${project.id}`);
      if (!tagsContainer) return;

      if (project.comingSoon) {
        tagsContainer.innerHTML = `<span class="tag dimmed">Coming Soon</span>`;
        return;
      }

      const repo = extractGithubRepo(project.repoUrl);
      if (!repo) {
        tagsContainer.innerHTML = project.manualTags.map(tagMarkup).join('');
        return;
      }

      tagsContainer.innerHTML = `<span class="tag loading">Detecting...</span>`;

      fetchRepoLanguages(repo.owner, repo.repo).then(languages => {
        if (languages.length === 0) {
          tagsContainer.innerHTML = project.manualTags.length
            ? project.manualTags.map(tagMarkup).join('')
            : `<span class="tag dimmed">Unknown</span>`;
          return;
        }
        tagsContainer.innerHTML = languages.map(tagMarkup).join('');
      });
    }

    async function setupStarButton(project, prefetchedCount) {
      if (project.comingSoon) return;

      const btn = document.getElementById(`star-btn-${project.id}`);
      if (!btn) return;

      const countSpan = btn.querySelector('.star-count');
      const icon = btn.querySelector('.star-icon');

      const currentCount = prefetchedCount !== undefined ? prefetchedCount : await getStarCount(project.id);
      countSpan.innerText = currentCount;
      btn.disabled = false;

      if (localStorage.getItem(project.id + '_starred') === 'true') {
        btn.classList.add('starred');
        icon.classList.remove('fa-regular');
        icon.classList.add('fa-solid');
      }

      btn.addEventListener('click', async () => {
        btn.disabled = true;
        const alreadyStarred = localStorage.getItem(project.id + '_starred') === 'true';

        if (alreadyStarred) {
          const newCount = await decrementStarCount(project.id);
          if (newCount !== null) {
            countSpan.innerText = newCount;
            localStorage.removeItem(project.id + '_starred');
            btn.classList.remove('starred');
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
          }
        } else {
          const newCount = await incrementStarCount(project.id);
          if (newCount !== null) {
            countSpan.innerText = newCount;
            localStorage.setItem(project.id + '_starred', 'true');
            btn.classList.add('starred');
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
          }
        }
        btn.disabled = false;
      });
    }

    async function init() {


      const grid = document.getElementById('projectsGrid');

      const realProjects = projects.filter(p => !p.comingSoon);
      const comingSoonProjects = projects.filter(p => p.comingSoon);

      const countsById = {};
      await Promise.all(
        realProjects.map(async project => {
          countsById[project.id] = await getStarCount(project.id);
        })
      );

      const sortedProjects = [...realProjects].sort(
        (a, b) => countsById[b.id] - countsById[a.id]
      );

      const orderedProjects = [...sortedProjects, ...comingSoonProjects];

      orderedProjects.forEach((project, index) => {
        const card = createProjectCard(project, index);
        grid.appendChild(card);
      });

      orderedProjects.forEach(project => {
        renderTags(project);
        setupStarButton(project, countsById[project.id]);
      });
    }

    document.addEventListener('DOMContentLoaded', init);

    const AI_INTERESTS = [
      { key: 'discord', label: 'Discord', matches: ['discord'] },
      { key: 'automation', label: 'Automation / 24-7', matches: ['node.js', 'termux', '24/7', 'online'] },
      { key: 'streaming', label: 'Streaming', matches: ['stream', 'fake stream'] },
      { key: 'webdev', label: 'Web Dev', matches: ['javascript', 'html', 'css', 'typescript'] },
      { key: 'bots', label: 'Bots & Scripts', matches: ['bot', 'script', 'selfbot'] }
    ];

    let aiSelected = new Set();

    function initAiRecommender() {
      const optionsWrap = document.getElementById('aiRecommenderOptions');
      const btn = document.getElementById('aiRecommenderBtn');
      const resultWrap = document.getElementById('aiRecommenderResult');

      AI_INTERESTS.forEach(interest => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'ai-option-chip';
        chip.textContent = interest.label;
        chip.addEventListener('click', () => {
          if (aiSelected.has(interest.key)) {
            aiSelected.delete(interest.key);
            chip.classList.remove('selected');
          } else {
            aiSelected.add(interest.key);
            chip.classList.add('selected');
          }
          btn.disabled = aiSelected.size === 0;
        });
        optionsWrap.appendChild(chip);
      });

      btn.addEventListener('click', () => {
        resultWrap.innerHTML = `
          <div class="ai-thinking">
            <span>Matching your picks</span>
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        `;
        setTimeout(runAiRecommendation, 700);
      });
    }

    function runAiRecommendation() {
      const resultWrap = document.getElementById('aiRecommenderResult');
      const realProjects = projects.filter(p => !p.comingSoon);

      const pickedKeywords = [];
      AI_INTERESTS.forEach(i => {
        if (aiSelected.has(i.key)) pickedKeywords.push(...i.matches);
      });

      const scored = realProjects.map(project => {
        const haystack = (project.title + ' ' + project.description + ' ' + project.manualTags.join(' ')).toLowerCase();
        const score = pickedKeywords.reduce((acc, kw) => acc + (haystack.includes(kw) ? 1 : 0), 0);
        return { project, score };
      }).sort((a, b) => b.score - a.score);

      const best = scored[0];

      if (!best || best.score === 0) {
        resultWrap.innerHTML = `
          <div class="ai-result-card">
            <p class="ai-result-title"><i class="mi mi-help-circle"></i> No strong match yet</p>
            <p class="ai-result-reason">Try picking a different combination, or just browse the projects below.</p>
          </div>
        `;
        return;
      }

      const matchedInterests = AI_INTERESTS
        .filter(i => aiSelected.has(i.key))
        .map(i => i.label)
        .join(', ');

      resultWrap.innerHTML = `
        <div class="ai-result-card">
          <p class="ai-result-title"><i class="mi mi-creation"></i> ${best.project.title}</p>
          <p class="ai-result-reason">Matches what you picked (${matchedInterests}) better than the others.</p>
          <a href="${best.project.repoUrl || '#'}" target="_blank" rel="noopener noreferrer" class="ai-result-link">
            View this project <i class="mi mi-arrow-right"></i>
          </a>
        </div>
      `;
    }

    document.addEventListener('DOMContentLoaded', initAiRecommender);

    document.addEventListener('DOMContentLoaded', () => {
      const tabBtnProjects = document.getElementById('tabBtnProjects');
      const tabBtnServers = document.getElementById('tabBtnServers');
      const panelProjects = document.getElementById('panelProjects');
      const panelServers = document.getElementById('panelServers');

      tabBtnProjects.addEventListener('click', () => {
        tabBtnProjects.classList.add('active');
        tabBtnServers.classList.remove('active');
        panelProjects.classList.add('active');
        panelServers.classList.remove('active');
      });

      tabBtnServers.addEventListener('click', () => {
        tabBtnServers.classList.add('active');
        tabBtnProjects.classList.remove('active');
        panelServers.classList.add('active');
        panelProjects.classList.remove('active');
        renderTurnstile();
        loadServers();
      });

      if (new URLSearchParams(window.location.search).get('openServers') === '1') {
        tabBtnServers.click();
        const input = document.getElementById('serverInviteInput');
        if (input) {
          setTimeout(() => {
            input.scrollIntoView({ behavior: 'smooth', block: 'center' });
            input.focus();
            input.classList.add('input-attention');
            setTimeout(() => input.classList.remove('input-attention'), 2200);
          }, 300);
        }
      }
    });

    const SUPABASE_URL = 'https://agorksddnpwhysojsmtu.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_6j06PssSHe4wTsv5PXp2JA_fKVS4DKa';
    const WORKER_URL = 'https://skrt7-servers-api.xdbronah.workers.dev/api/add-server';

    // Login token saved by the account page (supabase-js). Refreshed here when it is about to expire.
    const SB_TOKEN_KEY = 'sb-agorksddnpwhysojsmtu-auth-token';
    function loggedIn() {
      try { const s = JSON.parse(localStorage.getItem(SB_TOKEN_KEY) || 'null'); return !!(s && s.access_token); } catch (e) { return false; }
    }
    async function getAccessToken() {
      try {
        const s = JSON.parse(localStorage.getItem(SB_TOKEN_KEY) || 'null');
        if (!s || !s.access_token) return null;
        const now = Math.floor(Date.now() / 1000);
        if (s.expires_at && s.expires_at - 60 > now) return s.access_token;
        if (!s.refresh_token) return null;
        const r = await fetch(SUPABASE_URL + '/auth/v1/token?grant_type=refresh_token', {
          method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: s.refresh_token })
        });
        if (!r.ok) return null;
        const n = await r.json();
        if (!n || !n.access_token) return null;
        n.expires_at = n.expires_at || now + (n.expires_in || 3600);
        localStorage.setItem(SB_TOKEN_KEY, JSON.stringify(n));
        return n.access_token;
      } catch (e) { return null; }
    }

    // Cloudflare Turnstile (public site key; the secret lives only in the Worker)
    const TURNSTILE_SITE_KEY = '0x4AAAAAAGG01qiQqGcq-T2o';
    let turnstileWidgetId = null;
    let turnstileToken = null;
    let turnstileError = null;
    let turnstileScriptReady = false;
    let turnstileRendered = false;
    let pendingAdd = null;
    let onVerifyFailed = null;
    let verifyTimer = null;

    // Rendered only once the Servers tab is visible (a hidden container can stall the challenge).
    function renderTurnstile() {
      if (turnstileRendered || !turnstileScriptReady || !window.turnstile) return;
      const panel = document.getElementById('panelServers');
      if (!panel || !panel.classList.contains('active')) return;
      turnstileRendered = true;
      turnstileWidgetId = turnstile.render('#turnstileBox', {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        appearance: 'interaction-only',
        callback: (token) => {
          turnstileToken = token;
          turnstileError = null;
          if (pendingAdd) {
            const run = pendingAdd;
            pendingAdd = null;
            clearTimeout(verifyTimer);
            run();
          }
        },
        'expired-callback': () => { turnstileToken = null; },
        'error-callback': (code) => {
          turnstileToken = null;
          turnstileError = String(code || 'unknown');
          if (pendingAdd && onVerifyFailed) {
            pendingAdd = null;
            clearTimeout(verifyTimer);
            onVerifyFailed();
          }
        }
      });
    }

    function onTurnstileLoad() {
      turnstileScriptReady = true;
      renderTurnstile();
    }

    // Tokens are single-use, so every attempt needs a fresh one.
    function resetTurnstile() {
      turnstileToken = null;
      if (window.turnstile && turnstileWidgetId !== null) turnstile.reset(turnstileWidgetId);
    }

    // For the AI request: wait for a token, use it, then ask Turnstile for a new one.
    async function takeTurnstileToken(timeoutMs = 15000) {
      if (turnstileError) { turnstileError = null; resetTurnstile(); }
      renderTurnstile();
      const t0 = Date.now();
      while (Date.now() - t0 < timeoutMs) {
        if (turnstileToken) {
          const t = turnstileToken;
          resetTurnstile();
          return t;
        }
        if (turnstileError) return null;
        await new Promise(r => setTimeout(r, 200));
      }
      return null;
    }

    function supabaseHeaders(extra) {
      return Object.assign({
        'apikey': SUPABASE_KEY,
        'Authorization': `Bearer ${SUPABASE_KEY}`
      }, extra || {});
    }

    const animUrl = u => u ? String(u).replace(/(\/(?:icons|banners)\/\d+\/a_[0-9a-f]+)\.(?:png|webp|jpg|jpeg)/i, '$1.gif') : u;
    function normalizeServer(s) {
      if (!s) return s;
      return {
        name: s.name || s.server_name || s.title || 'Unknown Server',
        icon: animUrl(s.icon || s.icon_url || s.avatar || s.avatar_url || null),
        banner: animUrl(s.banner || s.banner_url || null),
        code: s.code || s.invite_code || s.invite || '',
        online: s.online ?? s.online_count ?? s.presence_count ?? s.approximate_presence_count ?? '?',
        total: s.total ?? s.member_count ?? s.total_members ?? s.approximate_member_count ?? '?',
        owner_verified: s.owner_verified === true,
        tag: s.tag || null,
        tag_badge: s.tag_badge || s.tagBadge || s.tag_badge_url || null,
        description: s.description || s.server_description || null
      };
    }

    async function loadServersList() {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/discord_servers?select=*&order=created_at.desc`,
          { headers: supabaseHeaders(), cache: 'no-store' }
        );
        if (!res.ok) {
          console.error('Servers list request failed:', res.status, await res.text());
          return [];
        }
        const rows = await res.json();
        return rows.map(normalizeServer);
      } catch (err) {
        console.error('Failed to load servers list:', err);
        return [];
      }
    }

    function extractInviteCode(input) {
      const trimmed = input.trim();
      const match = trimmed.match(/(?:discord\.gg\/|discord\.com\/invite\/)?([a-zA-Z0-9-]+)\/?$/);
      return match ? match[1] : trimmed;
    }

    function escapeHtml(str) {
      const div = document.createElement('div');
      div.textContent = str == null ? '' : String(str);
      return div.innerHTML.replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    let justAddedCode = null;

    const ROSETTE_PATH = "M23.05 12.00 L23.02 12.29 L22.92 12.57 L22.76 12.85 L22.55 13.11 L22.29 13.35 L21.99 13.58 L21.68 13.79 L21.35 13.99 L21.03 14.17 L20.72 14.34 L20.43 14.50 L20.19 14.66 L19.98 14.83 L19.82 15.00 L19.71 15.20 L19.66 15.41 L19.64 15.65 L19.67 15.91 L19.73 16.20 L19.82 16.51 L19.91 16.85 L20.02 17.21 L20.11 17.57 L20.18 17.95 L20.23 18.32 L20.24 18.67 L20.21 19.01 L20.13 19.32 L19.99 19.59 L19.81 19.81 L19.59 19.99 L19.32 20.13 L19.01 20.21 L18.67 20.24 L18.32 20.23 L17.95 20.18 L17.57 20.11 L17.21 20.02 L16.85 19.91 L16.51 19.82 L16.20 19.73 L15.91 19.67 L15.65 19.64 L15.41 19.66 L15.20 19.71 L15.00 19.82 L14.83 19.98 L14.66 20.19 L14.50 20.43 L14.34 20.72 L14.17 21.03 L13.99 21.35 L13.79 21.68 L13.58 21.99 L13.35 22.29 L13.11 22.55 L12.85 22.76 L12.57 22.92 L12.29 23.02 L12.00 23.05 L11.71 23.02 L11.43 22.92 L11.15 22.76 L10.89 22.55 L10.65 22.29 L10.42 21.99 L10.21 21.68 L10.01 21.35 L9.83 21.03 L9.66 20.72 L9.50 20.43 L9.34 20.19 L9.17 19.98 L9.00 19.82 L8.80 19.71 L8.59 19.66 L8.35 19.64 L8.09 19.67 L7.80 19.73 L7.49 19.82 L7.15 19.91 L6.79 20.02 L6.43 20.11 L6.05 20.18 L5.68 20.23 L5.33 20.24 L4.99 20.21 L4.68 20.13 L4.41 19.99 L4.19 19.81 L4.01 19.59 L3.87 19.32 L3.79 19.01 L3.76 18.67 L3.77 18.32 L3.82 17.95 L3.89 17.57 L3.98 17.21 L4.09 16.85 L4.18 16.51 L4.27 16.20 L4.33 15.91 L4.36 15.65 L4.34 15.41 L4.29 15.20 L4.18 15.00 L4.02 14.83 L3.81 14.66 L3.57 14.50 L3.28 14.34 L2.97 14.17 L2.65 13.99 L2.32 13.79 L2.01 13.58 L1.71 13.35 L1.45 13.11 L1.24 12.85 L1.08 12.57 L0.98 12.29 L0.95 12.00 L0.98 11.71 L1.08 11.43 L1.24 11.15 L1.45 10.89 L1.71 10.65 L2.01 10.42 L2.32 10.21 L2.65 10.01 L2.97 9.83 L3.28 9.66 L3.57 9.50 L3.81 9.34 L4.02 9.17 L4.18 9.00 L4.29 8.80 L4.34 8.59 L4.36 8.35 L4.33 8.09 L4.27 7.80 L4.18 7.49 L4.09 7.15 L3.98 6.79 L3.89 6.43 L3.82 6.05 L3.77 5.68 L3.76 5.33 L3.79 4.99 L3.87 4.68 L4.01 4.41 L4.19 4.19 L4.41 4.01 L4.68 3.87 L4.99 3.79 L5.33 3.76 L5.68 3.77 L6.05 3.82 L6.43 3.89 L6.79 3.98 L7.15 4.09 L7.49 4.18 L7.80 4.27 L8.09 4.33 L8.35 4.36 L8.59 4.34 L8.80 4.29 L9.00 4.18 L9.17 4.02 L9.34 3.81 L9.50 3.57 L9.66 3.28 L9.83 2.97 L10.01 2.65 L10.21 2.32 L10.42 2.01 L10.65 1.71 L10.89 1.45 L11.15 1.24 L11.43 1.08 L11.71 0.98 L12.00 0.95 L12.29 0.98 L12.57 1.08 L12.85 1.24 L13.11 1.45 L13.35 1.71 L13.58 2.01 L13.79 2.32 L13.99 2.65 L14.17 2.97 L14.34 3.28 L14.50 3.57 L14.66 3.81 L14.83 4.02 L15.00 4.18 L15.20 4.29 L15.41 4.34 L15.65 4.36 L15.91 4.33 L16.20 4.27 L16.51 4.18 L16.85 4.09 L17.21 3.98 L17.57 3.89 L17.95 3.82 L18.32 3.77 L18.67 3.76 L19.01 3.79 L19.32 3.87 L19.59 4.01 L19.81 4.19 L19.99 4.41 L20.13 4.68 L20.21 4.99 L20.24 5.33 L20.23 5.68 L20.18 6.05 L20.11 6.43 L20.02 6.79 L19.91 7.15 L19.82 7.49 L19.73 7.80 L19.67 8.09 L19.64 8.35 L19.66 8.59 L19.71 8.80 L19.82 9.00 L19.98 9.17 L20.19 9.34 L20.43 9.50 L20.72 9.66 L21.03 9.83 L21.35 10.01 L21.68 10.21 L21.99 10.42 L22.29 10.65 L22.55 10.89 L22.76 11.15 L22.92 11.43 L23.02 11.71Z";
    const CHECK_GLYPH = '<path d="M7.7 12.4l3 3 5.7-6.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
    const PARTNER_GLYPH = '<path d="M7.1 13.6c1.4 2.2 4.2 2.4 5.7.5l3.1-3.9M8.7 10.3l2.3 2.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';

    const CROWN_HTML = '<span class="owner-crown" title="Owner of this server" aria-label="Owner"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16 3 6l5.5 4L12 4l3.5 6L21 6l-2 10H5zm0 2h14v2H5z" fill="#F9C74F"/></svg></span>';
    function guildBadgeSVG(server, size) {
      if (!server.verified && !server.partnered) return '';
      const partner = !!server.partnered;
      const title = partner ? 'Discord Partner' : 'Verified';
      return `<span class="guild-badge" title="${title}" aria-label="${title}"><svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ROSETTE_PATH}" fill="#5865F2"/>${partner ? PARTNER_GLYPH : CHECK_GLYPH}</svg></span>`;
    }

    function fmtNum(n) {
      if (n === null || n === undefined || n === '' || n === '?') return '?';
      const v = Number(n);
      return Number.isFinite(v) ? v.toLocaleString('en-US') : '?';
    }

    function copyText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise((resolve, reject) => {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
        ta.remove();
      });
    }

    function openServerModal(server) {
      const overlay = document.getElementById('serverModalOverlay');
      const bannerWrap = document.getElementById('serverModalBannerWrap');
      const iconEl = document.getElementById('serverModalIcon');
      const nameEl = document.getElementById('serverModalName');
      const badgeEl = document.getElementById('serverModalBadge');
      const metaEl = document.getElementById('serverModalMeta');
      const descWrap = document.getElementById('serverModalDescWrap');
      const descEl = document.getElementById('serverModalDesc');
      const joinEl = document.getElementById('serverModalJoin');
      const copyBtn = document.getElementById('serverModalCopy');

      bannerWrap.querySelectorAll('img').forEach(i => i.remove());
      const addBanner = (src, cls) => {
        const img = document.createElement('img');
        img.className = 'server-modal-banner ' + cls;
        img.alt = '';
        img.onerror = () => img.remove();
        img.src = src;
        bannerWrap.insertBefore(img, bannerWrap.firstChild);
      };
      if (server.banner) addBanner(server.banner, '');
      else if (server.icon) addBanner(server.icon, 'is-blur');

      const iconFallback = () => {
        iconEl.innerHTML = '';
        iconEl.textContent = (server.name || '?').charAt(0).toUpperCase();
      };
      if (server.icon) {
        const iconImg = document.createElement('img');
        iconImg.alt = '';
        iconImg.onerror = iconFallback;
        iconImg.src = server.icon;
        iconEl.innerHTML = '';
        iconEl.appendChild(iconImg);
      } else {
        iconFallback();
      }

      nameEl.textContent = server.name;
      badgeEl.innerHTML = guildBadgeSVG(server, 24);

      const tagChip = (server.tag && server.tag_badge)
        ? `<span class="server-tag-chip"><img src="${escapeHtml(server.tag_badge)}" alt=""><span>${escapeHtml(server.tag)}</span></span>`
        : '';
      metaEl.innerHTML = `
        <span class="stat-pill"><span class="online-dot"></span>${fmtNum(server.online)} Online</span>
        <span class="stat-pill"><span class="member-dot"></span>${fmtNum(server.total)} Members</span>
        ${tagChip}
      `;

      if (server.description) {
        descWrap.style.display = '';
        descEl.textContent = server.description;
      } else {
        descWrap.style.display = 'none';
      }

      const link = `https://discord.gg/${server.code}`;
      joinEl.href = link;

      const copyLabel = copyBtn.querySelector('span');
      copyBtn.classList.remove('copied');
      copyLabel.textContent = 'Copy link';
      copyBtn.onclick = () => {
        copyText(link).then(() => {
          copyBtn.classList.add('copied');
          copyLabel.textContent = 'Copied!';
          setTimeout(() => { copyBtn.classList.remove('copied'); copyLabel.textContent = 'Copy link'; }, 1800);
        }).catch(() => { copyLabel.textContent = link; });
      };

      overlay.classList.add('open');
      requestAnimationFrame(() => overlay.classList.add('show'));
    }

    function closeServerModal() {
      const overlay = document.getElementById('serverModalOverlay');
      overlay.classList.remove('show');
      setTimeout(() => overlay.classList.remove('open'), 200);
    }

    document.addEventListener('DOMContentLoaded', () => {
      const overlay = document.getElementById('serverModalOverlay');
      document.getElementById('serverModalClose').addEventListener('click', closeServerModal);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeServerModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) closeServerModal();
      });
    });

    const freshCache = new Map();
    let skipCardAnim = false;

    async function fetchFresh(code) {
      const c = freshCache.get(code);
      if (c && Date.now() - c.t < 300000) return c.v;
      try {
        const r = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`);
        if (!r.ok) return null;
        const d = await r.json();
        const g = d.guild;
        if (!g) return null;
        const p = d.profile || {};
        const v = {
          name: g.name,
          icon: g.icon ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.${g.icon.startsWith('a_') ? 'gif' : 'png'}?size=128` : null,
          banner: g.banner ? `https://cdn.discordapp.com/banners/${g.id}/${g.banner}.${g.banner.startsWith('a_') ? 'gif' : 'png'}?size=600` : null,
          description: g.description || null,
          online: d.approximate_presence_count,
          total: d.approximate_member_count,
          verified: (g.features || []).includes('VERIFIED'),
          partnered: (g.features || []).includes('PARTNERED'),
          tag: p.tag || null,
          tag_badge: (p.badge_hash && g.id) ? `https://cdn.discordapp.com/guild-tag-badges/${g.id}/${p.badge_hash}.png` : null,
          tag_color_api: apiColorToHex(p.badge_color_primary)
        };
        freshCache.set(code, { t: Date.now(), v });
        return v;
      } catch (e) { return null; }
    }

    async function enrichServers(list) {
      await Promise.all(list.map(async s => {
        const f = await fetchFresh(s.code);
        if (f) Object.keys(f).forEach(k => { if (f[k] != null) s[k] = f[k]; });
        s.icon = animUrl(s.icon); s.banner = animUrl(s.banner);
      }));
    }

    function renderServerCard(server, index) {
      const card = document.createElement('div');
      card.className = 'server-card';
      if (justAddedCode && server.code === justAddedCode) {
        card.classList.add('server-card-new');
      }
      card.style.animationDelay = `${0.05 * index}s`;
      if (skipCardAnim) { card.style.animation = 'none'; }

      const fallbackLetter = (server.name || '?').charAt(0).toUpperCase();
      const iconHTML = server.icon
        ? `<img class="server-icon" src="${escapeHtml(server.icon)}" alt="" data-fallback="${fallbackLetter}">`
        : `<div class="server-icon">${fallbackLetter}</div>`;

      const tagHTML = (server.tag && server.tag_badge)
        ? `<div class="server-tag-chip"><img src="${escapeHtml(server.tag_badge)}" alt=""><span>${escapeHtml(server.tag)}</span></div>`
        : '';

      card.dataset.code = server.code;
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `${server.name} details`);

      card.innerHTML = `
        ${iconHTML}
        <div class="server-info">
          <div class="server-name-row">
            <p class="server-name">${escapeHtml(server.name)}</p>
            ${guildBadgeSVG(server, 18)}
            ${server.owner_verified ? CROWN_HTML : ''}
            ${tagHTML}
          </div>
          <div class="server-meta">
            <span class="stat"><span class="online-dot"></span>${fmtNum(server.online)} Online</span>
            <span class="stat"><span class="member-dot"></span>${fmtNum(server.total)} Members</span>
          </div>
        </div>
        <a href="https://discord.gg/${escapeHtml(server.code)}" target="_blank" rel="noopener noreferrer" class="server-join-btn"><i class="mi mi-discord"></i> Join</a>
      `;
      return card;
    }

    function fireConfetti() {
      const colors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#A142F4', '#A8D8FF'];
      const count = 90;

      const flash = document.createElement('div');
      flash.className = 'confetti-flash';
      document.body.appendChild(flash);
      setTimeout(() => flash.remove(), 750);

      for (let i = 0; i < count; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';

        const angle = Math.random() * Math.PI * 2;
        const distance = 140 + Math.random() * 340;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance * 0.75 + 120;
        const size = 7 + Math.random() * 9;
        const shape = Math.random();

        piece.style.width = `${size}px`;
        piece.style.height = shape > 0.66 ? `${size * 1.8}px` : `${size}px`;
        piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        piece.style.borderRadius = shape < 0.33 ? '50%' : '2px';
        piece.style.setProperty('--dx', `${dx}px`);
        piece.style.setProperty('--dy', `${dy}px`);
        piece.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);

        const duration = 1.5 + Math.random() * 0.9;
        piece.style.animationDuration = `${duration}s`;
        piece.style.animationDelay = `${Math.random() * 0.12}s`;

        document.body.appendChild(piece);
        setTimeout(() => piece.remove(), (duration + 0.3) * 1000);
      }
    }

    let allServersCache = [];

    async function renderServersGrid() {
      const grid = document.getElementById('serversGrid');
      grid.innerHTML = `<div class="servers-empty">Loading servers...</div>`;

      const servers = await loadServersList();
      allServersCache = servers;

      const q = () => document.getElementById('serverSearchInput').value;
      renderFilteredServers(q());
      await enrichServers(servers);
      setThinking(true, 'quick');
      await colorizeServers(servers);
      setThinking(false);
      skipCardAnim = true;
      renderFilteredServers(q());
      skipCardAnim = false;
    }

    setInterval(async () => {
      if (!document.getElementById('panelServers').classList.contains('active')) return;
      if (!allServersCache.length) return;
      await enrichServers(allServersCache);
      await colorizeServers(allServersCache);
      skipCardAnim = true;
      renderFilteredServers(document.getElementById('serverSearchInput').value);
      skipCardAnim = false;
    }, 300000);

    // ===== Smart tag search (fuzzy text + color) =====
    const tagFilter = { tag: null, bucket: null, custom: null };
    const COLOR_T = 32; // max Lab distance for "similar color"
    const BUCKETS = [
      { id: 'red', hex: '#ef4444' }, { id: 'orange', hex: '#f97316' }, { id: 'yellow', hex: '#eab308' },
      { id: 'green', hex: '#22c55e' }, { id: 'teal', hex: '#14b8a6' }, { id: 'blue', hex: '#3b82f6' },
      { id: 'purple', hex: '#a855f7' }, { id: 'pink', hex: '#ec4899' },
      { id: 'white', hex: '#f1f5f9' }, { id: 'gray', hex: '#94a3b8' }, { id: 'black', hex: '#1e293b' }
    ];

    function norm(str) {
      return String(str == null ? '' : str)
        .normalize('NFKD')
        .replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670]/g, '')
        .toLowerCase().trim();
    }

    const COLOR_WORDS = (() => {
      const raw = {
        red: ['red', 'أحمر', 'احمر'], orange: ['orange', 'برتقالي'], yellow: ['yellow', 'أصفر', 'اصفر'],
        green: ['green', 'أخضر', 'اخضر'], teal: ['teal', 'cyan', 'aqua', 'turquoise', 'سماوي', 'تركوازي'],
        blue: ['blue', 'أزرق', 'ازرق'], purple: ['purple', 'violet', 'بنفسجي', 'موف'],
        pink: ['pink', 'وردي', 'زهري'], white: ['white', 'أبيض', 'ابيض'],
        gray: ['gray', 'grey', 'رمادي'], black: ['black', 'أسود', 'اسود']
      };
      const out = [];
      Object.keys(raw).forEach(b => raw[b].forEach(w => out.push([norm(w), b])));
      return out;
    })();

    function colorWordBuckets(q) {
      const n = norm(q);
      if (n.length < 3) return [];
      const set = new Set();
      COLOR_WORDS.forEach(([w, b]) => { if (w === n || w.startsWith(n)) set.add(b); });
      return [...set];
    }

    function lev(a, b) {
      if (a === b) return 0;
      const m = a.length, n = b.length;
      if (!m) return n; if (!n) return m;
      let prev = Array.from({ length: n + 1 }, (_, j) => j);
      for (let i = 1; i <= m; i++) {
        const cur = [i];
        for (let j = 1; j <= n; j++) {
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        }
        prev = cur;
      }
      return prev[n];
    }

    // Higher = better match. 0 = no match.
    function fuzzyScore(query, text) {
      const q = norm(query), t = norm(text);
      if (!q) return 1;
      if (!t) return 0;
      if (t === q) return 1000;
      if (t.startsWith(q)) return 900 - Math.min(t.length - q.length, 50);
      const idx = t.indexOf(q);
      if (idx >= 0) return (idx === 0 || /[\s\-_.\/|:>]/.test(t[idx - 1]) ? 750 : 600) - Math.min(idx, 50);
      const toks = q.split(/\s+/).filter(Boolean);
      if (toks.length > 1 && toks.every(x => t.includes(x))) return 500;
      if (q.length >= 3 || (q.length === 2 && t.length <= 6)) {
        let qi = 0, gaps = 0, last = -2;
        for (let i = 0; i < t.length && qi < q.length; i++) {
          if (t[i] === q[qi]) { if (last >= 0 && i - last > 1) gaps++; last = i; qi++; }
        }
        if (qi === q.length) return Math.max(150, 320 - gaps * 25);
      }
      if (q.length >= 3) {
        const maxD = q.length >= 6 ? 2 : 1;
        const words = t.split(/[\s\-_.\/|:]+/).filter(Boolean);
        let best = 99;
        words.forEach(w => { best = Math.min(best, lev(q, w), lev(q, w.slice(0, q.length))); });
        if (best <= maxD) return 200 - best * 30;
      }
      return 0;
    }

    function hexToRgb(hex) {
      const h = String(hex || '').replace('#', '');
      if (!/^[0-9a-f]{6}$/i.test(h)) return null;
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    }
    function rgbToHex(rgb) { return '#' + rgb.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
    function apiColorToHex(v) {
      if (typeof v === 'number') return '#' + (v >>> 0).toString(16).padStart(6, '0').slice(-6);
      if (typeof v === 'string' && /^#?[0-9a-f]{6}$/i.test(v)) return '#' + v.replace('#', '').toLowerCase();
      return null;
    }
    function rgbToHsl(r, g, b) {
      r /= 255; g /= 255; b /= 255;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
      if (d === 0) return [0, 0, l];
      const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      let h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      return [h * 60, s, l];
    }
    function rgbToLab(r, g, b) {
      const f = v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; };
      const R = f(r), G = f(g), B = f(b);
      let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047;
      let y = R * 0.2126 + G * 0.7152 + B * 0.0722;
      let z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
      const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
      x = t(x); y = t(y); z = t(z);
      return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
    }
    const labDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

    function colorBucket(r, g, b) {
      const [h, s, l] = rgbToHsl(r, g, b);
      if (l < 0.16) return 'black';
      if (s < 0.14) return l > 0.82 ? 'white' : 'gray';
      if (l > 0.92) return 'white';
      if (h < 15 || h >= 345) return 'red';
      if (h < 45) return 'orange';
      if (h < 70) return 'yellow';
      if (h < 165) return 'green';
      if (h < 200) return 'teal';
      if (h < 255) return 'blue';
      if (h < 290) return 'purple';
      return 'pink';
    }

    // Dominant visible color of the tag badge image (what people actually see).
    const tagColorCache = new Map();
    function extractTagColor(url) {
      if (tagColorCache.has(url)) return tagColorCache.get(url);
      const promise = new Promise(resolve => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          try {
            const S = 32, c = document.createElement('canvas');
            c.width = c.height = S;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0, S, S);
            const d = ctx.getImageData(0, 0, S, S).data;
            const bins = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
            let tr = 0, tg = 0, tb = 0, tn = 0;
            for (let i = 0; i < d.length; i += 4) {
              const a = d[i + 3] / 255;
              if (a < 0.5) continue;
              const r = d[i], g = d[i + 1], b = d[i + 2];
              tr += r; tg += g; tb += b; tn++;
              const [h, s, l] = rgbToHsl(r, g, b);
              const w = s * (1 - Math.abs(2 * l - 1)) * a;
              if (w < 0.05) continue;
              const bin = bins[Math.floor(h / 30) % 12];
              bin.w += w; bin.r += r * w; bin.g += g * w; bin.b += b * w;
            }
            const best = bins.reduce((m, x) => (x.w > m.w ? x : m), bins[0]);
            if (best.w > 1.5) resolve([best.r / best.w, best.g / best.w, best.b / best.w].map(Math.round));
            else if (tn > 0) resolve([tr / tn, tg / tn, tb / tn].map(Math.round));
            else resolve(null);
          } catch (e) { resolve(null); }
        };
        img.onerror = () => resolve(null);
        img.src = url;
      });
      tagColorCache.set(url, promise);
      return promise;
    }

    async function colorizeServers(list) {
      await Promise.all(list.map(async s => {
        s.tag_rgb = null; s.tag_bucket = null;
        if (!s.tag) return;
        let rgb = s.tag_badge ? await extractTagColor(s.tag_badge) : null;
        if (!rgb && s.tag_color_api) rgb = hexToRgb(s.tag_color_api);
        if (rgb) { s.tag_rgb = rgb; s.tag_bucket = colorBucket(rgb[0], rgb[1], rgb[2]); }
      }));
    }

    function tagGroups() {
      const m = new Map();
      allServersCache.forEach(s => {
        if (!s.tag) return;
        const key = norm(s.tag);
        let g = m.get(key);
        if (!g) { g = { key, tag: s.tag, badge: s.tag_badge, rgb: s.tag_rgb, bucket: s.tag_bucket, count: 0 }; m.set(key, g); }
        g.count++;
        if (!g.rgb && s.tag_rgb) { g.rgb = s.tag_rgb; g.bucket = s.tag_bucket; }
      });
      return [...m.values()];
    }

    function computeColorMatch(groups) {
      const target = hexToRgb(tagFilter.custom);
      const tLab = rgbToLab(...target), tHsl = rgbToHsl(...target);
      const colored = groups.filter(g => g.rgb).map(g => {
        const d = labDist(rgbToLab(...g.rgb), tLab);
        const hsl = rgbToHsl(...g.rgb);
        let dh = Math.abs(tHsl[0] - hsl[0]); dh = Math.min(dh, 360 - dh);
        const bothChromatic = tHsl[1] >= 0.25 && hsl[1] >= 0.25;
        const hueClose = bothChromatic && dh <= 18 && Math.abs(tHsl[2] - hsl[2]) < 0.35;
        return { g, d, ok: d <= COLOR_T || hueClose };
      }).sort((a, b) => a.d - b.d);
      const sel = colored.filter(x => x.ok);
      return {
        keys: new Set(sel.map(x => x.g.key)),
        dist: new Map(sel.map(x => [x.g.key, x.d])),
        nearest: colored.length ? colored[0].g : null,
        none: !colored.length
      };
    }

    function getFilteredServers(query) {
      if (aiFilter) {
        const order = new Map(aiFilter.codes.map((c, i) => [c, i]));
        return allServersCache.filter(s => order.has(s.code)).sort((a, b) => order.get(a.code) - order.get(b.code));
      }
      const q = query.trim();
      const cm = tagFilter.custom ? computeColorMatch(tagGroups()) : null;
      const qBuckets = q ? colorWordBuckets(q) : [];
      let rows = allServersCache.map((s, i) => ({ s, i, score: 0, d: 0 }));
      if (q) {
        rows.forEach(o => {
          const ns = fuzzyScore(q, o.s.name) * 0.85;
          const ts = o.s.tag ? fuzzyScore(q, o.s.tag) : 0;
          const cs = o.s.tag_bucket && qBuckets.includes(o.s.tag_bucket) ? 700 : 0;
          o.score = Math.max(ns, ts, cs);
        });
        rows = rows.filter(o => o.score > 0);
      }
      if (tagFilter.tag) rows = rows.filter(o => o.s.tag && norm(o.s.tag) === tagFilter.tag);
      if (tagFilter.bucket) rows = rows.filter(o => o.s.tag_bucket === tagFilter.bucket);
      if (cm) {
        rows = rows.filter(o => o.s.tag && cm.keys.has(norm(o.s.tag)));
        rows.forEach(o => { o.d = cm.dist.get(norm(o.s.tag)); });
      }
      rows.sort((a, b) => q ? (b.score - a.score || a.i - b.i) : cm ? (a.d - b.d || a.i - b.i) : a.i - b.i);
      return rows.map(o => o.s);
    }

    let tfAnimateNext = false;

    function renderTagFinder() {
      const box = document.getElementById('tagFinder');
      if (!box) return;
      const groups = tagGroups();
      if (!groups.length) { box.hidden = true; return; }
      box.hidden = false;
      box.classList.toggle('tf-animate', tfAnimateNext);
      tfAnimateNext = false;

      const q = document.getElementById('serverSearchInput').value.trim();
      const counts = {};
      groups.forEach(g => { if (g.bucket) counts[g.bucket] = (counts[g.bucket] || 0) + g.count; });
      const sw = BUCKETS.filter(b => counts[b.id]).map((b, i) => {
        const rgb = hexToRgb(b.hex), on = tagFilter.bucket === b.id;
        const name = b.id.charAt(0).toUpperCase() + b.id.slice(1);
        return `<button type="button" class="tf-swatch${on ? ' active' : ''}" data-bucket="${b.id}" aria-pressed="${on}" style="--r:${rgb[0]};--g:${rgb[1]};--b:${rgb[2]};--i:${i}"><i class="tf-sw-dot"></i><span>${name}</span><em>${counts[b.id]}</em></button>`;
      }).join('');
      document.getElementById('tfSwatches').innerHTML = sw || '<span class="tf-skel"></span><span class="tf-skel"></span><span class="tf-skel"></span>';

      let note = '';
      if (!aiFilter && q) {
        const qb = colorWordBuckets(q);
        if (qb.length) note = `Matching the color ${qb.join(' / ')}`;
      }
      if (tagFilter.custom) {
        const cm = computeColorMatch(groups);
        const dot = `<i class="tf-dot" style="background:${tagFilter.custom}"></i>`;
        if (cm.none) {
          note = 'Colors are still loading, try again in a moment.';
        } else if (!cm.keys.size) {
          const nb = cm.nearest && BUCKETS.find(b => b.id === cm.nearest.bucket);
          let near = '';
          if (nb) {
            const rgb = hexToRgb(nb.hex);
            near = `<span class="tf-near">Closest: <button type="button" class="tf-swatch" data-bucket="${nb.id}" style="--r:${rgb[0]};--g:${rgb[1]};--b:${rgb[2]}"><i class="tf-sw-dot"></i><span>${nb.id.charAt(0).toUpperCase() + nb.id.slice(1)}</span></button></span>`;
          }
          note = `${dot}<span>No tags have a color like this.</span>${near}`;
        } else {
          note = `${dot}<span>Servers with tags closest to this color</span>`;
        }
      }
      document.getElementById('tfNote').innerHTML = note;

      const showAsk = q.length >= 2 && !aiFilter && !aiBusy;
      document.getElementById('tfAsk').hidden = !showAsk;
      document.getElementById('tfAskSub').hidden = !showAsk;
      if (showAsk) document.getElementById('tfAskText').textContent = `Ask AI about "${q.length > 22 ? q.slice(0, 22) + '…' : q}"`;
      const aiNote = document.getElementById('tfAiNote');
      if (aiFilter) {
        aiNote.hidden = false;
        aiNote.className = 'tf-ai-note';
        aiNote.innerHTML = `<span class="tf-ai-badge">AI</span><span>${escapeHtml(aiFilter.note || (aiFilter.codes.length ? 'Best matches for your search.' : 'No good match found.'))}</span>`;
      } else if (aiMsg) {
        aiNote.hidden = false;
        aiNote.className = 'tf-ai-note warn';
        aiNote.textContent = aiMsg;
      } else {
        aiNote.hidden = true;
        aiNote.innerHTML = '';
      }

      document.getElementById('tfClear').hidden = !(tagFilter.tag || tagFilter.bucket || tagFilter.custom || aiFilter);
      const picker = document.getElementById('tfPicker');
      picker.classList.toggle('has-color', !!tagFilter.custom);
      if (tagFilter.custom) picker.style.setProperty('--pc', tagFilter.custom);
      document.getElementById('tfPickerLabel').textContent = tagFilter.custom ? tagFilter.custom.toUpperCase() : 'Custom';
    }

    function updateTfSummary(count) {
      const el = document.getElementById('tfSummary');
      if (!el) return;
      const active = !!(document.getElementById('serverSearchInput').value.trim() || tagFilter.tag || tagFilter.bucket || tagFilter.custom || aiFilter);
      if (!active) { el.innerHTML = ''; return; }
      if (aiFilter) {
        el.innerHTML = count
          ? `<i class="tf-spark-dot"></i><span>AI picked <b>${count}</b> of ${allServersCache.length} servers</span>`
          : '<i class="tf-spark-dot warn"></i><span>AI found no matching server.</span>';
        return;
      }
      el.innerHTML = count
        ? `<i class="tf-spark-dot"></i><span><b>${count}</b> of ${allServersCache.length} servers match</span>`
        : '<i class="tf-spark-dot warn"></i><span>No matches. Try fewer letters or another color.</span>';
    }

    const TF_HINTS = [
      'Type a few letters from anywhere in a tag.',
      'Try a color name: red, blue, أحمر…',
      'Or pick any color with the picker.'
    ];
    let tfHintIdx = 0;
    setInterval(() => {
      const el = document.getElementById('tfHint'), box = document.getElementById('tagFinder');
      if (!el || !box || box.hidden || document.hidden || box.classList.contains('is-thinking')) return;
      tfHintIdx = (tfHintIdx + 1) % TF_HINTS.length;
      el.textContent = TF_HINTS[tfHintIdx];
      el.classList.remove('swap'); void el.offsetWidth; el.classList.add('swap');
    }, 3800);

// ===== Ask-AI loader: a spinning Google shape that changes every turn, with an emoji that fits the words =====
    const AI_SHAPES = ["M36.97482 18.63939C37.85384 16.00233 38.73286 13.36527 39.61188 10.72822C40.89663 6.87398 43.31206 3.49584 46.54368 1.03365C47.42094 0.36526 48.49308 0.00279 49.59596 0.00174C49.83341 0.00151 50.07087 0.00128 50.30833 0.00106C51.4112 0 52.48403 0.36042 53.36257 1.02713C56.5989 3.48312 59.02079 6.85663 60.31292 10.7084C61.19698 13.34377 62.08105 15.97914 62.96511 18.61451C65.45135 17.37139 67.9376 16.12827 70.42384 14.88515C74.05765 13.06824 78.15432 12.38751 82.18045 12.93158C83.27339 13.07927 84.28781 13.58108 85.06841 14.36019C85.23648 14.52793 85.40454 14.69568 85.57261 14.86343C86.35321 15.64253 86.85696 16.65599 87.00675 17.74864C87.55853 21.77372 86.88564 25.87169 85.07569 29.50898C83.83733 31.99759 82.59897 34.48621 81.36061 36.97482C83.99767 37.85384 86.63473 38.73286 89.27178 39.61188C93.12602 40.89663 96.50416 43.31206 98.96635 46.54368C99.63474 47.42094 99.99721 48.49308 99.99826 49.59596C99.99849 49.83341 99.99872 50.07087 99.99894 50.30833C100 51.4112 99.63958 52.48403 98.97287 53.36257C96.51688 56.5989 93.14337 59.02079 89.2916 60.31292C86.65623 61.19698 84.02086 62.08105 81.38549 62.96511C82.62861 65.45135 83.87173 67.9376 85.11485 70.42384C86.93176 74.05765 87.61249 78.15432 87.06842 82.18045C86.92073 83.27339 86.41892 84.28781 85.63981 85.06841C85.47207 85.23648 85.30432 85.40454 85.13657 85.57261C84.35747 86.35321 83.34401 86.85696 82.25136 87.00675C78.22628 87.55853 74.12831 86.88564 70.49102 85.07569C68.00241 83.83733 65.51379 82.59897 63.02518 81.36061C62.14616 83.99767 61.26714 86.63473 60.38812 89.27178C59.10337 93.12602 56.68794 96.50416 53.45632 98.96635C52.57906 99.63474 51.50692 99.99721 50.40404 99.99826C50.16659 99.99849 49.92913 99.99872 49.69167 99.99894C48.5888 100 47.51597 99.63958 46.63743 98.97287C43.4011 96.51688 40.97921 93.14337 39.68708 89.2916C38.80302 86.65623 37.91895 84.02086 37.03489 81.38549C34.54865 82.62861 32.0624 83.87173 29.57616 85.11485C25.94235 86.93176 21.84568 87.61249 17.81955 87.06842C16.72661 86.92073 15.71219 86.41892 14.93159 85.63981C14.76352 85.47207 14.59546 85.30432 14.42739 85.13657C13.64679 84.35747 13.14304 83.34401 12.99325 82.25136C12.44147 78.22628 13.11436 74.12831 14.92431 70.49102C16.16267 68.00241 17.40103 65.51379 18.63939 63.02518C16.00233 62.14616 13.36527 61.26714 10.72822 60.38812C6.87398 59.10337 3.49584 56.68794 1.03365 53.45632C0.36526 52.57906 0.00279 51.50692 0.00174 50.40404C0.00151 50.16659 0.00128 49.92913 0.00106 49.69167C0 48.5888 0.36042 47.51597 1.02713 46.63743C3.48312 43.4011 6.85663 40.97921 10.7084 39.68708C13.34377 38.80302 15.97914 37.91895 18.61451 37.03489C17.37139 34.54865 16.12827 32.0624 14.88515 29.57616C13.06824 25.94235 12.38751 21.84568 12.93158 17.81955C13.07927 16.72661 13.58108 15.71219 14.36019 14.93159C14.52793 14.76352 14.69568 14.59546 14.86343 14.42739C15.64253 13.64679 16.65599 13.14304 17.74864 12.99325C21.77372 12.44147 25.87169 13.11436 29.50898 14.92431C31.99759 16.16267 34.48621 17.40103 36.97482 18.63939Z", "M50 0.5154C52.56129 0.5154 55.12257 1.54619 57.00088 3.60779C59.49293 6.343 63.34969 7.37642 66.87547 6.25367C72.19039 4.5612 77.80961 7.80546 79.00135 13.25456C79.79192 16.86934 82.61526 19.69269 86.23005 20.48325C91.67914 21.67499 94.9234 27.29422 93.23093 32.60914C92.10819 36.13492 93.1416 39.99168 95.87682 42.48372C100 46.24034 100 52.72886 95.87682 56.48548C93.1416 58.97753 92.10819 62.83429 93.23093 66.36007C94.9234 71.67499 91.67914 77.29422 86.23005 78.48595C82.61526 79.27652 79.79192 82.09986 79.00135 85.71465C77.80961 91.16374 72.19039 94.408 66.87547 92.71553C63.34969 91.59279 59.49293 92.6262 57.00088 95.36142C53.24426 99.4846 46.75574 99.4846 42.99912 95.36142C40.50707 92.6262 36.65031 91.59279 33.12453 92.71553C27.80961 94.408 22.19039 91.16374 20.99865 85.71465C20.20808 82.09986 17.38474 79.27652 13.76995 78.48595C8.32086 77.29422 5.0766 71.67499 6.76907 66.36007C7.89181 62.83429 6.8584 58.97753 4.12318 56.48548C0 52.72886 0 46.24034 4.12318 42.48372C6.8584 39.99168 7.89181 36.13492 6.76907 32.60914C5.0766 27.29422 8.32086 21.67499 13.76995 20.48325C17.38474 19.69269 20.20808 16.86934 20.99865 13.25456C22.19039 7.80546 27.80961 4.5612 33.12453 6.25367C36.65031 7.37642 40.50707 6.343 42.99912 3.60779C44.87743 1.54619 47.43871 0.5154 50 0.5154Z", "M50 1.41506C53.64881 1.41506 57.29761 2.72595 60.18734 5.34774C63.12687 8.01471 66.99502 9.4226 70.96113 9.26908C78.75895 8.96723 85.51223 14.6339 86.56904 22.36567C87.10656 26.29818 89.16476 29.86309 92.30165 32.29484C98.46916 37.07596 100 45.7578 95.83968 52.35999C93.72367 55.71798 93.00887 59.77184 93.84876 63.65103C95.5001 71.27798 91.09222 78.91266 83.66142 81.29603C79.882 82.50825 76.72865 85.15422 74.87855 88.66573C71.24105 95.56977 62.95693 98.58494 55.73261 95.63428C52.0582 94.13353 47.9418 94.13353 44.26739 95.63428C37.04307 98.58494 28.75895 95.56977 25.12145 88.66573C23.27135 85.15422 20.118 82.50825 16.33858 81.29603C8.90778 78.91266 4.4999 71.27798 6.15124 63.65103C6.99113 59.77184 6.27633 55.71798 4.16032 52.35999C0 45.7578 1.53084 37.07596 7.69835 32.29484C10.83524 29.86309 12.89344 26.29818 13.43096 22.36567C14.48777 14.6339 21.24105 8.96723 29.03887 9.26908C33.00498 9.4226 36.87313 8.01471 39.81266 5.34774C42.70239 2.72595 46.35119 1.41506 50 1.41506Z", "M50 9.81295C50.48267 9.44183 50.96535 9.07071 51.44802 8.69958C62.76251 0 78.77426 1.04157 88.86635 11.13365C98.95843 21.22574 100 37.23749 91.30042 48.55198C90.92929 49.03465 90.55817 49.51733 90.18705 50C90.55817 50.48267 90.92929 50.96535 91.30042 51.44802C100 62.76251 98.95843 78.77426 88.86635 88.86635C78.77426 98.95843 62.76251 100 51.44802 91.30042C50.96535 90.92929 50.48267 90.55817 50 90.18705C49.51733 90.55817 49.03465 90.92929 48.55198 91.30042C37.23749 100 21.22574 98.95843 11.13365 88.86635C1.04157 78.77426 0 62.76251 8.69958 51.44802C9.07071 50.96535 9.44183 50.48267 9.81295 50C9.44183 49.51733 9.07071 49.03465 8.69958 48.55198C0 37.23749 1.04157 21.22574 11.13365 11.13365C21.22574 1.04157 37.23749 0 48.55198 8.69958C49.03465 9.07071 49.51733 9.44183 50 9.81295Z", "M50 7.12911C50.72633 6.74342 51.45266 6.35774 52.17899 5.97205C63.21642 0.11109 76.82952 6.11884 79.93858 18.22296C80.06382 18.71054 80.18906 19.19812 80.3143 19.6857C81.10061 19.92658 81.88692 20.16745 82.67324 20.40832C94.62221 24.06864 100 37.94267 93.63953 48.70001C93.38332 49.13334 93.1271 49.56667 92.87089 50C93.25658 50.72633 93.64226 51.45266 94.02795 52.17899C99.88891 63.21642 93.88116 76.82952 81.77704 79.93858C81.28946 80.06382 80.80188 80.18906 80.3143 80.3143C80.07342 81.10061 79.83255 81.88692 79.59168 82.67324C75.93136 94.62221 62.05733 100 51.29999 93.63953C50.86666 93.38332 50.43333 93.1271 50 92.87089C49.27367 93.25658 48.54734 93.64226 47.82101 94.02795C36.78358 99.88891 23.17048 93.88116 20.06142 81.77704C19.93618 81.28946 19.81094 80.80188 19.6857 80.3143C18.89939 80.07342 18.11308 79.83255 17.32676 79.59168C5.37779 75.93136 0 62.05733 6.36047 51.29999C6.61668 50.86666 6.8729 50.43333 7.12911 50C6.74342 49.27367 6.35774 48.54734 5.97205 47.82101C0.11109 36.78358 6.11884 23.17048 18.22296 20.06142C18.71054 19.93618 19.19812 19.81094 19.6857 19.6857C19.92658 18.89939 20.16745 18.11308 20.40832 17.32676C24.06864 5.37779 37.94267 0 48.70001 6.36047C49.13334 6.61668 49.56667 6.8729 50 7.12911Z", "M50 2.18241C54.87956 2.18241 59.75913 4.04001 63.48739 7.75521C66.53731 10.79446 70.52434 12.71451 74.80211 13.2041C85.2605 14.40105 92.78088 23.8313 91.62061 34.29383C91.14603 38.57329 92.13075 42.88761 94.41512 46.53736C100 55.46035 97.31601 67.21967 88.41266 72.83582C84.77095 75.13298 82.01184 78.59279 80.58263 82.65437C77.08848 92.5842 66.22122 97.81759 56.2792 94.35829C52.21263 92.94334 47.78737 92.94334 43.7208 94.35829C33.77878 97.81759 22.91152 92.5842 19.41737 82.65437C17.98816 78.59279 15.22905 75.13298 11.58734 72.83582C2.68399 67.21967 0 55.46035 5.58488 46.53736C7.86925 42.88761 8.85397 38.57329 8.37939 34.29383C7.21912 23.8313 14.7395 14.40105 25.19789 13.2041C29.47566 12.71451 33.46269 10.79446 36.51261 7.75521C40.24087 4.04001 45.12044 2.18241 50 2.18241Z", "M87.13652 87.07754C81.04821 93.17583 71.59356 95.91329 62.19771 91.85918C60.83771 91.27237 59.47771 90.68556 58.11771 90.09875C52.94811 87.86818 47.08656 87.87298 41.92062 90.11202C40.57553 90.69501 39.23045 91.278 37.88537 91.86099C19.10697 100 0.04889 80.97312 8.15711 62.18141C8.74393 60.82141 9.33074 59.46141 9.91755 58.10142C12.14812 52.93182 12.14332 47.07026 9.90428 41.90432C9.32129 40.55924 8.73829 39.21416 8.1553 37.86907C0.0163 19.09067 19.04318 0.03259 37.83489 8.14082C39.19488 8.72763 40.55488 9.31444 41.91488 9.90125C47.08448 12.13182 52.94604 12.12702 58.11197 9.88798C59.45706 9.30499 60.80214 8.722 62.14722 8.13901C80.92562 0 99.9837 19.02688 91.87548 37.81859C91.28867 39.17859 90.70186 40.53859 90.11505 41.89858C87.88447 47.06818 87.88927 52.92974 90.12832 58.09568C90.71131 59.44076 91.2943 60.78584 91.87729 62.13093C95.94679 71.52013 93.22482 80.97925 87.13652 87.07754Z", "M50.00084 0.05145C50.20512 0.05118 50.40954 0.15314 50.52415 0.35745C53.31118 5.32563 56.09821 10.2938 58.88523 15.26198C59.05027 15.55617 59.42552 15.65618 59.71508 15.48315C64.59112 12.56937 69.46717 9.65559 74.34322 6.74181C74.74541 6.50147 75.25541 6.79502 75.24962 7.26351C75.17917 12.95959 75.10871 18.65567 75.03826 24.35176C75.03409 24.68904 75.30906 24.96329 75.64634 24.95822C81.32601 24.87283 87.00568 24.78745 92.68535 24.70206C93.15383 24.69502 93.44873 25.20424 93.20947 25.60707C90.30041 30.50479 87.39136 35.40252 84.4823 40.30024C84.31005 40.59026 84.41106 40.96525 84.70568 41.12949C89.66712 43.89538 94.62855 46.66127 99.58998 49.42716C99.99922 49.6553 100 50.24375 99.59138 50.47298C94.6232 53.26 89.65502 56.04703 84.68684 58.83406C84.39266 58.99909 84.29264 59.37435 84.46567 59.6639C87.37945 64.53995 90.29323 69.416 93.20702 74.29204C93.44735 74.69423 93.15381 75.20424 92.68532 75.19844C86.98923 75.12799 81.29315 75.05754 75.59707 74.98708C75.25978 74.98291 74.98554 75.25789 74.99061 75.59516C75.07599 81.27483 75.16138 86.95451 75.24676 92.63418C75.25381 93.10265 74.74459 93.39756 74.34176 93.15829C69.44403 90.24924 64.54631 87.34018 59.64858 84.43113C59.35857 84.25887 58.98358 84.35988 58.81933 84.65451C56.05344 89.61594 53.28755 94.57737 50.52166 99.53881C50.29352 99.94804 49.70507 99.94882 49.47585 99.5402C46.68882 94.57202 43.90179 89.60384 41.11477 84.63567C40.94973 84.34148 40.57448 84.24147 40.28492 84.41449C35.40888 87.32828 30.53283 90.24206 25.65678 93.15584C25.25459 93.39618 24.74459 93.10263 24.75038 92.63414C24.82083 86.93806 24.89129 81.24198 24.96174 75.54589C24.96591 75.2086 24.69094 74.93436 24.35366 74.93943C18.67399 75.02482 12.99432 75.1102 7.31465 75.19559C6.84617 75.20263 6.55127 74.69341 6.79053 74.29058C9.69959 69.39286 12.60864 64.49513 15.5177 59.59741C15.68995 59.30739 15.58894 58.9324 15.29432 58.76816C10.33288 56.00227 5.37145 53.23638 0.41002 50.47049C0.00078 50.24235 0 49.6539 0.40862 49.42467C5.3768 46.63764 10.34498 43.85062 15.31316 41.06359C15.60734 40.89856 15.70736 40.5233 15.53433 40.23375C12.62055 35.3577 9.70677 30.48165 6.79298 25.6056C6.55265 25.20342 6.84619 24.69341 7.31468 24.69921C13.01077 24.76966 18.70685 24.84011 24.40293 24.91057C24.74022 24.91474 25.01446 24.63976 25.00939 24.30249C24.92401 18.62281 24.83862 12.94314 24.75324 7.26347C24.74619 6.79499 25.25541 6.50009 25.65824 6.73936C30.55597 9.64841 35.45369 12.55747 40.35142 15.46652C40.64143 15.63878 41.01642 15.53776 41.18067 15.24314C43.94656 10.28171 46.71245 5.32027 49.47834 0.35884C49.59241 0.15422 49.79655 0.05172 50.00084 0.05145Z", "M18.66366 27.24157C19.36237 26.2758 19.72933 25.07002 19.63259 23.80665C19.40337 20.81327 19.17414 17.81988 18.94492 14.82649C18.65075 10.98501 22.50072 8.176 26.06915 9.6285C28.86567 10.76681 31.66218 11.90511 34.45869 13.04341C36.80583 13.9988 39.49967 13.11752 40.82831 10.95962C42.40234 8.40318 43.97636 5.84675 45.55038 3.29031C47.57036 0.00959 52.33615 0 54.36931 3.27258C55.96266 5.83723 57.55601 8.40188 59.14935 10.96654C60.48667 13.11908 63.18403 13.98951 65.52731 13.02469C68.30335 11.88167 71.0794 10.73866 73.85545 9.59565C77.41801 8.1288 81.27925 10.9223 81.00054 14.76494C80.78212 17.77633 80.5637 20.78773 80.34528 23.79912C80.16195 26.32661 81.83254 28.61628 84.2954 29.21307C87.21311 29.92007 90.13083 30.62707 93.04854 31.33407C96.79291 32.24139 98.27474 36.77096 95.79061 39.71589C93.84385 42.02378 91.89709 44.33166 89.95033 46.63955C88.3164 48.57658 88.3221 51.4109 89.96382 53.34135C91.90873 55.62831 93.85364 57.91528 95.79856 60.20225C98.29451 63.13716 96.83092 67.67266 93.09023 68.59503C90.15873 69.31787 87.22723 70.04071 84.29572 70.76356C81.83528 71.37024 80.17392 73.66661 80.36741 76.19335C80.59663 79.18673 80.82586 82.18012 81.05508 85.17351C81.34925 89.01499 77.49928 91.824 73.93085 90.3715C71.13433 89.23319 68.33782 88.09489 65.54131 86.95659C63.19417 86.0012 60.50033 86.88248 59.17169 89.04038C57.59766 91.59682 56.02364 94.15325 54.44962 96.70969C52.42964 99.99041 47.66385 100 45.63069 96.72742C44.03734 94.16277 42.44399 91.59812 40.85065 89.03346C39.51333 86.88092 36.81597 86.01049 34.47269 86.97531C31.69665 88.11833 28.9206 89.26134 26.14455 90.40435C22.58199 91.8712 18.72075 89.0777 18.99946 85.23506C19.21788 82.22367 19.4363 79.21227 19.65472 76.20088C19.83805 73.67339 18.16746 71.38372 15.7046 70.78693C12.78689 70.07993 9.86917 69.37293 6.95146 68.66593C3.20709 67.75861 1.72526 63.22904 4.20939 60.28411C6.15615 57.97622 8.10291 55.66834 10.04967 53.36045C11.6836 51.42342 11.6779 48.5891 10.03618 46.65865C8.09127 44.37169 6.14636 42.08472 4.20144 39.79775C1.70549 36.86284 3.16908 32.32734 6.90977 31.40497C9.84127 30.68213 12.77277 29.95929 15.70428 29.23644C16.9345 28.9331 17.96495 28.20734 18.66366 27.24157Z", "M71.65248 87.28998C69.96478 88.26239 68.39561 89.44054 66.98289 90.80259C66.93294 90.85074 66.883 90.8989 66.83305 90.94705C57.44325 100 42.56941 99.9869 33.19557 90.91742C30.37493 88.18836 26.92722 86.19377 23.15537 85.10891C23.08869 85.08973 23.02202 85.07055 22.95534 85.05137C10.42035 81.44604 2.99478 68.55837 6.16226 55.90565C7.11537 52.09837 7.11888 48.11527 6.17248 44.30632C6.15575 44.23899 6.13902 44.17166 6.12229 44.10432C2.97711 31.44604 10.42537 18.57147 22.96669 14.98823C26.74045 13.91001 30.19166 11.9215 33.01711 9.19741C33.06706 9.14926 33.117 9.1011 33.16695 9.05295C42.55675 0 57.43059 0.0131 66.80443 9.08258C69.62507 11.81164 73.07278 13.80623 76.84463 14.89109C76.91131 14.91027 76.97798 14.92945 77.04466 14.94863C89.57965 18.55396 97.00522 31.44163 93.83774 44.09435C92.88463 47.90163 92.88112 51.88473 93.82752 55.69368C93.84425 55.76101 93.86098 55.82834 93.87771 55.89568C97.02289 68.55396 89.57463 81.42853 77.03331 85.01177C75.14643 85.55088 73.34019 86.31756 71.65248 87.28998Z", "M99.69052 50C99.69052 51.79457 99.07156 53.58914 97.83364 55.04177C95.30324 58.01104 92.77285 60.98032 90.24245 63.94959C89.1815 65.19456 88.54032 66.74249 88.4102 68.37303C88.09987 72.26188 87.78954 76.15073 87.47921 80.03958C87.17556 83.84459 84.15407 86.86608 80.34906 87.16973C76.46021 87.48006 72.57136 87.79039 68.68251 88.10072C67.05197 88.23084 65.50404 88.87202 64.25907 89.93297C61.2898 92.46337 58.32052 94.99376 55.35125 97.52416C52.446 100 48.17296 100 45.26771 97.52416C42.29844 94.99376 39.32916 92.46337 36.35989 89.93297C35.11492 88.87202 33.56699 88.23084 31.93645 88.10072C28.0476 87.79039 24.15875 87.48006 20.2699 87.16973C16.46489 86.86608 13.4434 83.84459 13.13975 80.03958C12.82942 76.15073 12.51909 72.26188 12.20876 68.37303C12.07864 66.74249 11.43746 65.19456 10.37651 63.94959C7.84611 60.98032 5.31572 58.01104 2.78532 55.04177C0.30948 52.13652 0.30948 47.86348 2.78532 44.95823C5.31572 41.98896 7.84611 39.01968 10.37651 36.05041C11.43746 34.80544 12.07864 33.25751 12.20876 31.62697C12.51909 27.73812 12.82942 23.84927 13.13975 19.96042C13.4434 16.15541 16.46489 13.13392 20.2699 12.83027C24.15875 12.51994 28.0476 12.20961 31.93645 11.89928C33.56699 11.76916 35.11492 11.12798 36.35989 10.06703C39.32916 7.53663 42.29844 5.00624 45.26771 2.47584C48.17296 0 52.446 0 55.35125 2.47584C58.32052 5.00624 61.2898 7.53663 64.25907 10.06703C65.50404 11.12798 67.05197 11.76916 68.68251 11.89928C72.57136 12.20961 76.46021 12.51994 80.34906 12.83027C84.15407 13.13392 87.17556 16.15541 87.47921 19.96042C87.78954 23.84927 88.09987 27.73812 88.4102 31.62697C88.54032 33.25751 89.1815 34.80544 90.24245 36.05041C92.77285 39.01968 95.30324 41.98896 97.83364 44.95823C99.07156 46.41086 99.69052 48.20543 99.69052 50Z"];
    const AI_COLORS = ['#4285F4', '#EA4335', '#FBBC05', '#34A853', '#A142F4'];
    const AI_GLYPHS = {"bot": "M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2M7.5 13A2.5 2.5 0 0 0 5 15.5 2.5 2.5 0 0 0 7.5 18a2.5 2.5 0 0 0 2.5-2.5A2.5 2.5 0 0 0 7.5 13m9 0a2.5 2.5 0 0 0-2.5 2.5 2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0 2.5-2.5 2.5 2.5 0 0 0-2.5-2.5", "cat": "m12 8-1.33.09C9.81 7.07 7.4 4.5 5 4.5c0 0-1.97 2.96-.04 6.91-.55.83-.89 1.26-.96 2.25l-1.93.29.21.98 1.76-.26.14.71-1.57.94.47.89 1.45-.89C5.68 18.76 8.59 20 12 20s6.32-1.24 7.47-3.68l1.45.89.47-.89-1.57-.94.14-.71 1.76.26.21-.98-1.93-.29c-.07-.99-.41-1.42-.96-2.25C20.97 7.46 19 4.5 19 4.5c-2.4 0-4.81 2.57-5.67 3.59zm-3 3a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m6 0a1 1 0 0 1 1 1 1 1 0 0 1-1 1 1 1 0 0 1-1-1 1 1 0 0 1 1-1m-4 3h2l-.7 1.39c.2.64.76 1.11 1.45 1.11a1.5 1.5 0 0 0 1.5-1.5h.5a2 2 0 0 1-2 2c-.75 0-1.4-.41-1.75-1-.35.59-1 1-1.75 1a2 2 0 0 1-2-2h.5a1.5 1.5 0 0 0 1.5 1.5c.69 0 1.25-.47 1.45-1.11z", "dog": "M18 4c-1.71 0-2.75.33-3.35.61C13.88 4.23 13 4 12 4s-1.88.23-2.65.61C8.75 4.33 7.71 4 6 4c-3 0-5 8-5 10 0 .83 1.32 1.59 3.14 1.9.64 2.24 3.66 3.95 7.36 4.1v-4.28c-.59-.37-1.5-1.04-1.5-1.72 0-1 2-1 2-1s2 0 2 1c0 .68-.91 1.35-1.5 1.72V20c3.7-.15 6.72-1.86 7.36-4.1C21.68 15.59 23 14.83 23 14c0-2-2-10-5-10M4.15 13.87c-.5-.12-.89-.26-1.15-.37.25-2.77 2.2-7.1 3.05-7.5.54 0 .95.06 1.32.11-2.1 2.31-2.93 5.93-3.22 7.76M9 12a1 1 0 0 1-1-1c0-.54.45-1 1-1a1 1 0 0 1 1 1c0 .56-.45 1-1 1m6 0a1 1 0 0 1-1-1c0-.54.45-1 1-1a1 1 0 0 1 1 1c0 .56-.45 1-1 1m4.85 1.87c-.29-1.83-1.12-5.45-3.22-7.76.37-.05.78-.11 1.32-.11.85.4 2.8 4.73 3.05 7.5-.25.11-.64.25-1.15.37", "game": "M7 6h10a6 6 0 0 1 6 6 6 6 0 0 1-6 6c-1.78 0-3.37-.77-4.47-2h-1.06c-1.1 1.23-2.69 2-4.47 2a6 6 0 0 1-6-6 6 6 0 0 1 6-6M6 9v2H4v2h2v2h2v-2h2v-2H8V9zm9.5 3a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5 1.5 1.5 0 0 0-1.5-1.5m3-3a1.5 1.5 0 0 0-1.5 1.5 1.5 1.5 0 0 0 1.5 1.5 1.5 1.5 0 0 0 1.5-1.5A1.5 1.5 0 0 0 18.5 9", "music": "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3z", "flower": "M3 13a9 9 0 0 0 9 9c0-5-4.03-9-9-9m9-7.5A2.5 2.5 0 0 1 14.5 8a2.5 2.5 0 0 1-2.5 2.5A2.5 2.5 0 0 1 9.5 8 2.5 2.5 0 0 1 12 5.5m-6.4 4.75a2.5 2.5 0 0 0 2.5 2.5c.53 0 1.02-.17 1.4-.44v.19A2.5 2.5 0 0 0 12 15a2.5 2.5 0 0 0 2.5-2.5v-.19c.38.27.87.44 1.4.44a2.5 2.5 0 0 0 2.5-2.5c0-1-.59-1.85-1.43-2.25.84-.4 1.43-1.26 1.43-2.25a2.5 2.5 0 0 0-2.5-2.5c-.53 0-1.02.16-1.4.44V3.5A2.5 2.5 0 0 0 12 1a2.5 2.5 0 0 0-2.5 2.5v.19c-.38-.28-.87-.44-1.4-.44a2.5 2.5 0 0 0-2.5 2.5c0 .99.59 1.85 1.43 2.25-.84.4-1.43 1.25-1.43 2.25M12 22a9 9 0 0 0 9-9c-5 0-9 4-9 9", "art": "M17.5 12a1.5 1.5 0 0 1-1.5-1.5A1.5 1.5 0 0 1 17.5 9a1.5 1.5 0 0 1 1.5 1.5 1.5 1.5 0 0 1-1.5 1.5m-3-4A1.5 1.5 0 0 1 13 6.5 1.5 1.5 0 0 1 14.5 5 1.5 1.5 0 0 1 16 6.5 1.5 1.5 0 0 1 14.5 8m-5 0A1.5 1.5 0 0 1 8 6.5 1.5 1.5 0 0 1 9.5 5 1.5 1.5 0 0 1 11 6.5 1.5 1.5 0 0 1 9.5 8m-3 4A1.5 1.5 0 0 1 5 10.5 1.5 1.5 0 0 1 6.5 9 1.5 1.5 0 0 1 8 10.5 1.5 1.5 0 0 1 6.5 12M12 3a9 9 0 0 0-9 9 9 9 0 0 0 9 9 1.5 1.5 0 0 0 1.5-1.5c0-.39-.15-.74-.39-1-.23-.27-.38-.62-.38-1a1.5 1.5 0 0 1 1.5-1.5H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8", "book": "m19 2-5 4.5v11l5-4.5zM6.5 5C4.55 5 2.45 5.4 1 6.5v14.66c0 .25.25.5.5.5.1 0 .15-.07.25-.07 1.35-.65 3.3-1.09 4.75-1.09 1.95 0 4.05.4 5.5 1.5 1.35-.85 3.8-1.5 5.5-1.5 1.65 0 3.35.31 4.75 1.06.1.05.15.03.25.03.25 0 .5-.25.5-.5V6.5c-.6-.45-1.25-.75-2-1V19c-1.1-.35-2.3-.5-3.5-.5-1.7 0-4.15.65-5.5 1.5V6.5C10.55 5.4 8.45 5 6.5 5", "code": "M4 6h16v10H4m16 2a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H4c-1.11 0-2 .89-2 2v10a2 2 0 0 0 2 2H0v2h24v-2z", "money": "M3 6h18v12H3zm9 3a3 3 0 0 1 3 3 3 3 0 0 1-3 3 3 3 0 0 1-3-3 3 3 0 0 1 3-3M7 8a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2v-4a2 2 0 0 1-2-2z", "gift": "M9.06 1.93C7.17 1.92 5.33 3.74 6.17 6H3a2 2 0 0 0-2 2v2a1 1 0 0 0 1 1h9V8h2v3h9a1 1 0 0 0 1-1V8a2 2 0 0 0-2-2h-3.17C19 2.73 14.6.42 12.57 3.24L12 4l-.57-.78c-.63-.89-1.5-1.28-2.37-1.29M9 4c.89 0 1.34 1.08.71 1.71S8 5.89 8 5a1 1 0 0 1 1-1m6 0c.89 0 1.34 1.08.71 1.71S14 5.89 14 5a1 1 0 0 1 1-1M2 12v8a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-8h-9v8h-2v-8z", "food": "M12 15a2 2 0 0 1-2-2 2 2 0 0 1 2-2 2 2 0 0 1 2 2 2 2 0 0 1-2 2M7 7c0-1.11.89-2 2-2a2 2 0 0 1 2 2 2 2 0 0 1-2 2 2 2 0 0 1-2-2m5-5C8.43 2 5.23 3.54 3 6l9 16 9-16c-2.22-2.46-5.43-4-9-4", "sport": "m16.93 17.12-.8-1.36 1.46-4.37 1.41-.47 1 .75v.14c0 .07.03.13.03.19 0 1.97-.66 3.71-1.97 5.21zM9.75 15l-1.37-4.03L12 8.43l3.62 2.54L14.25 15zM12 20.03c-.88 0-1.71-.14-2.5-.42l-.69-1.51.66-1.1h5.11l.61 1.1-.69 1.51c-.79.28-1.62.42-2.5.42m-6.06-2.82c-.53-.62-.99-1.45-1.38-2.46-.39-1.02-.59-1.94-.59-2.75 0-.06.03-.12.03-.19v-.14l1-.75 1.41.47 1.46 4.37-.8 1.36zM11 5.29v1.4L7 9.46l-1.34-.42-.42-1.36C5.68 7 6.33 6.32 7.19 5.66s1.68-1.09 2.46-1.31zm3.35-.94c.78.22 1.6.65 2.46 1.31S18.32 7 18.76 7.68l-.42 1.36-1.34.43-4-2.77V5.29zm-9.42.58C3 6.89 2 9.25 2 12s1 5.11 2.93 7.07S9.25 22 12 22s5.11-1 7.07-2.93S22 14.75 22 12s-1-5.11-2.93-7.07S14.75 2 12 2 6.89 3 4.93 4.93", "movie": "m20.84 2.18-3.93.78 2.74 3.54 1.97-.4zm-6.87 1.36L12 3.93l2.75 3.53 1.96-.39zm-4.9.96-1.97.41 2.75 3.53 1.96-.39zm-4.91 1-.98.19a2 2 0 0 0-1.57 2.35L2 10l4.9-.97zM2 10v10a2 2 0 0 0 2 2h16c1.11 0 2-.89 2-2V10z", "heart": "m12 21.35-1.45-1.32C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53z", "laugh": "M6 11v1.5h1.5V14H9v-3m3.5-5H11v3h3V7.5h-1.5M9.8 17A5.5 5.5 0 0 0 17 9.8M6.34 6.34a8 8 0 0 1 8.74-1.72 4.1 4.1 0 0 1 .65-1.9 10 10 0 0 0-13 13 4.1 4.1 0 0 1 1.9-.65 8 8 0 0 1 1.71-8.73m11.32 11.32a8 8 0 0 1-8.74 1.72 4.1 4.1 0 0 1-.65 1.9 10 10 0 0 0 13-13 4.1 4.1 0 0 1-1.9.65 8 8 0 0 1-1.71 8.73M6 11v1.5h1.5V14H9v-3m.8 6A5.5 5.5 0 0 0 17 9.8M12.5 6H11v3h3V7.5h-1.5M6 11v1.5h1.5V14H9v-3m3.5-5H11v3h3V7.5h-1.5M9.8 17A5.5 5.5 0 0 0 17 9.8M4.93 21a2 2 0 0 1-2-2 2 2 0 0 1 2-2h2v2a2 2 0 0 1-2 2.07M19.07 2.93a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-2v-2a2 2 0 0 1 2-2", "chat": "M12 3c5.5 0 10 3.58 10 8s-4.5 8-10 8c-1.24 0-2.43-.18-3.53-.5C5.55 21 2 21 2 21c2.33-2.33 2.7-3.9 2.75-4.5C3.05 15.07 2 13.13 2 11c0-4.42 4.5-8 10-8", "brain": "M21.33 12.91c.09 1.55-.62 3.04-1.89 3.95l.77 1.49c.23.45.26.98.06 1.45-.19.47-.58.84-1.06 1l-.79.25a1.687 1.687 0 0 1-1.86-.55L14.44 18c-.89-.15-1.73-.53-2.44-1.1-.5.15-1 .23-1.5.23-.88 0-1.76-.27-2.5-.79-.53.16-1.07.23-1.62.22-.79.01-1.57-.15-2.3-.45a4.1 4.1 0 0 1-2.43-3.61c-.08-.72.04-1.45.35-2.11-.29-.75-.32-1.57-.07-2.33C2.3 7.11 3 6.32 3.87 5.82c.58-1.69 2.21-2.82 4-2.7 1.6-1.5 4.05-1.66 5.83-.37.42-.11.86-.17 1.3-.17 1.36-.03 2.65.57 3.5 1.64 2.04.53 3.5 2.35 3.58 4.47.05 1.11-.25 2.2-.86 3.13.07.36.11.72.11 1.09m-5-1.41c.57.07 1.02.5 1.02 1.07a1 1 0 0 1-1 1h-.63c-.32.9-.88 1.69-1.62 2.29.25.09.51.14.77.21 5.13-.07 4.53-3.2 4.53-3.25a2.59 2.59 0 0 0-2.69-2.49 1 1 0 0 1-1-1 1 1 0 0 1 1-1c1.23.03 2.41.49 3.33 1.3.05-.29.08-.59.08-.89-.06-1.24-.62-2.32-2.87-2.53-1.25-2.96-4.4-1.32-4.4-.4-.03.23.21.72.25.75a1 1 0 0 1 1 1c0 .55-.45 1-1 1-.53-.02-1.03-.22-1.43-.56-.48.31-1.03.5-1.6.56-.57.05-1.04-.35-1.07-.9a.97.97 0 0 1 .88-1.1c.16-.02.94-.14.94-.77 0-.66.25-1.29.68-1.79-.92-.25-1.91.08-2.91 1.29C6.75 5 6 5.25 5.45 7.2 4.5 7.67 4 8 3.78 9c1.08-.22 2.19-.13 3.22.25.5.19.78.75.59 1.29-.19.52-.77.78-1.29.59-.73-.32-1.55-.34-2.3-.06-.32.27-.32.83-.32 1.27 0 .74.37 1.43 1 1.83.53.27 1.12.41 1.71.4q-.225-.39-.39-.81a1.038 1.038 0 0 1 1.96-.68c.4 1.14 1.42 1.92 2.62 2.05 1.37-.07 2.59-.88 3.19-2.13.23-1.38 1.34-1.5 2.56-1.5m2 7.47-.62-1.3-.71.16 1 1.25zm-4.65-8.61a1 1 0 0 0-.91-1.03c-.71-.04-1.4.2-1.93.67-.57.58-.87 1.38-.84 2.19a1 1 0 0 0 1 1c.57 0 1-.45 1-1 0-.27.07-.54.23-.76.12-.1.27-.15.43-.15.55.03 1.02-.38 1.02-.92"};
    const GLYPH_RULES = [
      [/بوت|\bbot/i, 'bot'],
      [/قط|كيتي|مياو|\bcat|kitt|meow|neko/i, 'cat'],
      [/كلب|\bdog|puppy|woof/i, 'dog'],
      [/لعب|قيم|جيمز|game|gaming|gamer|fps|valorant|minecraft|roblox|fortnite/i, 'game'],
      [/موسيق|اغان|أغان|music|song|beats|lofi|\bdj\b/i, 'music'],
      [/انمي|أنمي|anime|manga|مانجا/i, 'flower'],
      [/رسم|\bفن\b|ارت|\bart\b|draw|design|تصميم/i, 'art'],
      [/دراس|مذاكر|study|school|exam|امتحان|تعلم|learn/i, 'book'],
      [/برمج|كود|code|coding|\bdev|developer|programming|script|سكربت/i, 'code'],
      [/كريبتو|crypto|bitcoin|فلوس|money|تداول|trading/i, 'money'],
      [/مجان|free|هدايا|gift|giveaway/i, 'gift'],
      [/اكل|أكل|طبخ|وصف|food|cook|pizza|برجر|coffee|قهوة/i, 'food'],
      [/كرة|رياض|sport|football|soccer|gym/i, 'sport'],
      [/فيلم|افلام|أفلام|مسلسل|movie|film|series|netflix/i, 'movie'],
      [/حب|غرام|love|dating|romance/i, 'heart'],
      [/ميم|ضحك|meme|funny|مضحك|نكت/i, 'laugh'],
      [/دردش|سوالف|chat|talk|friends|اصدقاء|أصدقاء|صحاب/i, 'chat'],
      [/احمر|أحمر|\bred\b|حمر|ازرق|أزرق|blue|زرق|اخضر|أخضر|green|اصفر|أصفر|yellow|بنفسج|purple|violet|موف|وردي|زهري|pink|برتقال|orange|اسود|أسود|black|ابيض|أبيض|white/i, 'heart']
    ];
    let aiShapeIdx = 0;
    function pickGlyph(q) {
      for (const [re, g] of GLYPH_RULES) if (re.test(q || '')) return AI_GLYPHS[g];
      return AI_GLYPHS.brain;
    }
    function applyAiShape() {
      const svg = document.querySelector('#aiLoader svg');
      if (!svg) return;
      svg.querySelector('path').setAttribute('d', AI_SHAPES[aiShapeIdx % AI_SHAPES.length]);
      svg.style.setProperty('--ai-c', AI_COLORS[aiShapeIdx % AI_COLORS.length]);
      const ld = document.getElementById('aiLoader');
      if (ld) ld.style.setProperty('--ai-cf', AI_COLORS[aiShapeIdx % AI_COLORS.length] === '#FBBC05' ? '#4A3500' : '#fff');
    }
    function startAiLoader(query) {
      const gl = document.querySelector('#aiGlyph path');
      if (gl) gl.setAttribute('d', pickGlyph(query));
      aiShapeIdx = Math.floor(Math.random() * AI_SHAPES.length);
      applyAiShape();
    }

    // ===== Ask AI (Gemini via the Worker) =====
    let aiFilter = null;   // { query, codes, note }
    let aiMsg = null;
    let aiBusy = false;
    let lastAiAt = 0;
    const AI_CLIENT_TIMEOUT_MS = 45000;

    function aiErrorMessage(e) {
      const k = e && e.kind;
      if (k === 'ai_not_configured') return 'AI search is not set up yet. Normal search still works.';
      if (k === 'ai_daily_limit') return 'AI reached its daily limit. Normal search still works.';
      if (k === 'captcha') return 'Could not verify you are human. Wait a few seconds and try again.';
      const why = e && e.detail ? ` (${e.detail})` : '';
      return `AI is busy right now${why}. Normal search still works.`;
    }

    async function askAI() {
      if (aiBusy || Date.now() - lastAiAt < 2000) return;
      const input = document.getElementById('serverSearchInput');
      const query = input.value.trim();
      const servers = allServersCache.filter(s => s.code).map(s => ({ c: s.code, n: s.name || '', t: s.tag || '', col: s.tag_bucket || '', b: s.tag_badge || '' }));
      if (query.length < 2 || !servers.length) return;

      lastAiAt = Date.now();
      aiBusy = true;
      aiMsg = null;
      clearTimeout(thinkTimer);
      startAiLoader(query);
      setThinking(true, 'ai', ['Asking Gemini…', 'Looking at the tag badges…', 'Picking the best matches…']);
      document.getElementById('tfAsk').hidden = true;
      document.getElementById('tfAskSub').hidden = true;

      try {
        const token = await takeTurnstileToken();
        if (!token) throw { kind: 'captcha' };
        let res;
        const ctl = new AbortController();
        const killTimer = setTimeout(() => ctl.abort(), AI_CLIENT_TIMEOUT_MS);
        try {
          res = await fetch(WORKER_URL.replace(/\/add-server$/, '/smart-search'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query, servers, turnstileToken: token }),
            signal: ctl.signal
          });
        } catch (netErr) {
          throw { kind: 'network', detail: netErr && netErr.name === 'AbortError' ? 'timeout' : 'network error' };
        } finally {
          clearTimeout(killTimer);
        }
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw { kind: data.error || 'http', detail: data.detail || data.error || `http ${res.status}` };
        aiFilter = { query, codes: Array.isArray(data.codes) ? data.codes : [], note: data.note || '' };
      } catch (e) {
        console.error('Ask AI failed:', e);
        aiFilter = null;
        aiMsg = aiErrorMessage(e);
      } finally {
        aiBusy = false;
        setThinking(false);
        tfAnimateNext = true;
        skipCardAnim = true;
        renderFilteredServers(input.value);
        skipCardAnim = false;
        // happy when it found servers, sad when it found nothing or failed
        if (aiFilter && aiFilter.codes.length) setMood('happy', 3000);
        else setMood('sad', 3400);
      }
    }

        // ===== "Thinking" state: brief AI-style pause before results update =====
    let thinkTimer = null, thinkTick = null;

// ===== Mascot mood: idle / thinking / happy / sad =====
    let moodTimer = null;
    let lastFilteredCount = -1;
    function setMood(mood, holdMs) {
      const orb = document.getElementById('tfOrb');
      if (!orb) return;
      clearTimeout(moodTimer);
      orb.dataset.mood = mood;
      if (holdMs) {
        moodTimer = setTimeout(() => {
          const box = document.getElementById('tagFinder');
          orb.dataset.mood = box && box.classList.contains('is-thinking') ? 'thinking' : 'idle';
        }, holdMs);
      }
    }

        // Two looks only:
    //  'quick' = search / color pick / color detection -> just the orb + the thin light line (no layout change)
    //  'ai'    = Gemini call -> the status row with calm phases, dimmed results, shimmering chips
    function setThinking(on, kind, messages) {
      const box = document.getElementById('tagFinder');
      const grid = document.getElementById('serversGrid');
      const textEl = document.getElementById('tfThinkText');
      clearInterval(thinkTick);
      if (!box) return;
      const ai = on && kind === 'ai';
      setMood(on ? 'thinking' : 'idle');
      box.classList.toggle('is-thinking', on);
      box.classList.toggle('think-ai', ai);
      grid.classList.toggle('think-ai', ai);
      if (!ai || !messages || !textEl) return;
      // Move through the phases once, slowly, and stay on the last one (no fast flicker).
      let i = 0;
      const show = () => {
        textEl.textContent = messages[Math.min(i, messages.length - 1)];
        textEl.style.animation = 'none'; void textEl.offsetWidth; textEl.style.animation = '';
        i++;
      };
      show();
      thinkTick = setInterval(() => {
        if (i >= messages.length) { clearInterval(thinkTick); return; }
        show();
      }, 2400);
    }

    function renderWithThinking(delay) {
      const input = document.getElementById('serverSearchInput');
      const box = document.getElementById('tagFinder');
      const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      clearTimeout(thinkTimer);
      const finish = () => {
        setThinking(false);
        tfAnimateNext = true;
        skipCardAnim = true;
        renderFilteredServers(input.value);
        skipCardAnim = false;
        if (input.value.trim().length >= 2 && lastFilteredCount === 0 && !aiFilter) setMood('sad', 2600);
      };
      if (reduce || !box || box.hidden) { finish(); return; }

      setThinking(true, 'quick');
      thinkTimer = setTimeout(finish, delay);
    }

    function initTagFinder() {
      const box = document.getElementById('tagFinder');
      if (!box) return;
      const refresh = () => renderWithThinking(450);
      const setFilter = (patch) => { aiFilter = null; aiMsg = null; tagFilter.tag = null; tagFilter.bucket = null; tagFilter.custom = null; Object.assign(tagFilter, patch); refresh(); };

      box.addEventListener('click', (e) => {
        const sw = e.target.closest('.tf-swatch');
        if (sw) { setFilter(tagFilter.bucket === sw.dataset.bucket ? {} : { bucket: sw.dataset.bucket }); return; }
        if (e.target.closest('#tfClear')) setFilter({});
      });
      document.getElementById('tfColorInput').addEventListener('input', (e) => setFilter({ custom: e.target.value }));
      document.getElementById('tfAsk').addEventListener('click', askAI);
      const loaderSvg = document.querySelector('#aiLoader svg');
      if (loaderSvg) loaderSvg.addEventListener('animationiteration', () => { aiShapeIdx++; applyAiShape(); });
      document.getElementById('serversGrid').addEventListener('click', (e) => { if (e.target.closest('[data-ai]')) askAI(); });
    }
    document.addEventListener('DOMContentLoaded', initTagFinder);

    function renderFilteredServers(query) {
      const grid = document.getElementById('serversGrid');
      renderTagFinder();

      if (allServersCache.length === 0) {
        grid.innerHTML = `<div class="servers-empty">No servers added yet. Be the first!</div>`;
        return;
      }

      const filtered = getFilteredServers(query);
      lastFilteredCount = filtered.length;
      updateTfSummary(filtered.length);

      if (filtered.length === 0) {
        const canAsk = query.trim().length >= 2 && !aiFilter && !aiBusy;
        grid.innerHTML = aiFilter
          ? `<div class="servers-empty">AI could not find a matching server. Try different words.</div>`
          : query.trim()
            ? `<div class="servers-empty">No servers match "${escapeHtml(query)}".${canAsk ? ' <button type="button" class="tf-ask-inline" data-ai>Ask AI</button>' : ''}</div>`
            : `<div class="servers-empty">No servers match this filter.</div>`;
        return;
      }

      grid.innerHTML = '';
      filtered.forEach((server, index) => {
        grid.appendChild(renderServerCard(server, index));
      });
    }

    async function loadServers() {
      await renderServersGrid();
    }

    document.addEventListener('DOMContentLoaded', () => {
      const input = document.getElementById('serverInviteInput');
      const addBtn = document.getElementById('addServerBtn');
      const statusEl = document.getElementById('addServerStatus');
      const searchInput = document.getElementById('serverSearchInput');

      searchInput.addEventListener('input', () => {
        aiFilter = null; aiMsg = null;
        renderWithThinking(350);
      });

      const gridEl = document.getElementById('serversGrid');
      const openFromCard = (e) => {
        if (e.target.closest('a')) return;
        const card = e.target.closest('.server-card');
        if (!card) return;
        const server = allServersCache.find(s => s.code === card.dataset.code);
        if (server) openServerModal(server);
      };
      gridEl.addEventListener('click', openFromCard);
      gridEl.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('server-card')) {
          e.preventDefault();
          openFromCard(e);
        }
      });

      const failVerification = () => {
        addBtn.disabled = false;
        statusEl.className = 'add-server-status error';
        const hint = turnstileError === '110200' ? ' This domain is not allowed in the Turnstile settings.' : '';
        statusEl.textContent = 'Human verification failed' + (turnstileError ? ` (code ${turnstileError}).` : ' (timed out).') + hint + ' Try again.';
        turnstileError = null;
        resetTurnstile();
      };

      let picked = null;   // { id, name, token, owner } after choosing a server from the Discord list
      const MAX_TRIES = 3;
      const sleep = (ms) => new Promise(r => setTimeout(r, ms));
      const post = async (code, token) => {
        const at = await getAccessToken();
        if (!at) return { res: { ok: false, status: 401 }, data: { error: 'login_required' } };
        const res = await fetch(WORKER_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at },
          body: JSON.stringify({ code, turnstileToken: token, guildToken: picked ? picked.token : undefined })
        });
        const data = await res.json().catch(() => ({}));
        return { res, data };
      };

      const submit = async (code) => {
        addBtn.disabled = true;
        statusEl.className = 'add-server-status loading';
        statusEl.textContent = 'Looking up server...';

        try {
          let { res, data } = await post(code, turnstileToken);

          // Discord rate-limits the server now and then: retry on our own, with a fresh token each time.
          for (let n = 2; n <= MAX_TRIES && res.status === 503; n++) {
            resetTurnstile();
            statusEl.className = 'add-server-status warn';
            statusEl.textContent = `Discord is busy, retrying (${n}/${MAX_TRIES})...`;
            await sleep(4000);
            const tok = await takeTurnstileToken(15000);
            if (!tok) break;
            statusEl.className = 'add-server-status loading';
            statusEl.textContent = `Looking up server (try ${n}/${MAX_TRIES})...`;
            ({ res, data } = await post(code, tok));
          }

          if (res.ok && data.success) {
            statusEl.className = 'add-server-status success';
            statusEl.innerHTML = `<span class="success-check"><i class="mi mi-check"></i></span> ${escapeHtml(data.server.name)} added successfully!`;
            const newServer = normalizeServer(data.server);
            justAddedCode = newServer.code;
            fireConfetti();
            input.value = '';
            picked = null; pickList.hidden = true; pickList.textContent = '';
            loadMine();

            allServersCache = allServersCache.filter(s => s.code !== newServer.code);
            allServersCache.unshift(newServer);
            renderFilteredServers(searchInput.value);

            setTimeout(async () => {
              const freshList = await loadServersList();
              if (freshList.length) {
                allServersCache = freshList;
                renderFilteredServers(searchInput.value);   // saved data first
                justAddedCode = null;
                // The reloaded list has no live Discord data (tags, badges, counts): fetch it again,
                // otherwise tags and verified badges would vanish until the next refresh.
                await enrichServers(allServersCache);
                await colorizeServers(allServersCache);
                skipCardAnim = true;
                renderFilteredServers(searchInput.value);
                skipCardAnim = false;
              } else {
                justAddedCode = null;
              }
            }, 1500);
          } else if (res.status === 401) {
            statusEl.className = 'add-server-status error';
            statusEl.innerHTML = 'Your login expired. <a class="ms-login-link" href="' + LOGIN_URL + '">Log in again</a>';
          } else if (data.error === 'already_have_one') {
            statusEl.className = 'add-server-status error';
            statusEl.textContent = 'You already have a server. Edit or remove it first.';
            loadMine();
          } else if (res.status === 409 || data.error === 'duplicate') {
            statusEl.className = 'add-server-status error';
            statusEl.textContent = 'This server is already in the list.';
          } else if (res.status === 429) {
            statusEl.className = 'add-server-status error';
            statusEl.textContent = data.error || 'Too many requests. Try again later.';
          } else if (res.status === 503) {
            statusEl.className = 'add-server-status error';
            statusEl.textContent = 'Discord is still busy after 3 tries. Wait a minute, then press Add again.';
          } else {
            statusEl.className = 'add-server-status error';
            statusEl.textContent = data.error || 'Could not add that server. Check the invite link and try again.';
          }
        } catch (err) {
          statusEl.className = 'add-server-status error';
          statusEl.textContent = 'Network error. Try again.';
        }

        resetTurnstile();
        addBtn.disabled = false;
      };

      // ── account: one server per account ──
      const LOGIN_URL = 'account.html?next=' + encodeURIComponent('projects.html');
      const addRow = document.querySelector('.add-server-row');
      const mine = document.getElementById('myServer');
      const msForm = document.getElementById('msForm');
      const msStatus = document.getElementById('msStatus');
      const apiUrl = (p) => WORKER_URL.replace(/\/add-server$/, '/' + p);
      const authPost = async (p, body) => {
        const at = await getAccessToken();
        if (!at) return { res: { ok: false, status: 401 }, data: { error: 'login_required' } };
        const res = await fetch(apiUrl(p), { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + at }, body: JSON.stringify(body || {}) });
        const data = await res.json().catch(() => ({}));
        return { res, data };
      };
      const setMsg = (el, cls, text) => { el.className = 'add-server-status ' + cls; el.textContent = text; };
      const refreshList = async () => {
        const fresh = await loadServersList();
        if (!fresh.length) return;
        allServersCache = fresh;
        renderFilteredServers(searchInput.value);
        await enrichServers(allServersCache);
        await colorizeServers(allServersCache);
        skipCardAnim = true; renderFilteredServers(searchInput.value); skipCardAnim = false;
      };
      let myCode = '';
      window.loadMine = async function () {
        if (!loggedIn()) { mine.hidden = true; addRow.hidden = false; pickRow.hidden = false; return; }
        const { res, data } = await authPost('my-server');
        if (!res.ok || !data.server) { mine.hidden = true; addRow.hidden = false; pickRow.hidden = false; return; }
        const sv = data.server;
        myCode = sv.code || '';
        document.getElementById('msName').textContent = sv.name || '';
        document.getElementById('msMeta').textContent = [sv.total != null ? sv.total + ' members' : '', sv.online != null ? sv.online + ' online' : ''].filter(Boolean).join(' · ');
        const ic = document.getElementById('msIcon');
        if (sv.icon && /^https:\/\/cdn\.discordapp\.com\//.test(sv.icon)) { ic.src = sv.icon; ic.hidden = false; } else { ic.hidden = true; }
        document.getElementById('msDesc').value = sv.description || '';
        document.getElementById('msCode').value = 'https://discord.gg/' + myCode;
        mine.hidden = false; addRow.hidden = true; pickRow.hidden = true; pickList.hidden = true; statusEl.textContent = ''; statusEl.className = 'add-server-status';
      };

      // ── choose from my Discord servers (needs the "guilds" permission; the list is shown once and never stored) ──
      const pickBtn = document.getElementById('pickBtn'), pickList = document.getElementById('pickList'), pickRow = document.getElementById('pickRow');
      const DC_ICON = /^[a-zA-Z0-9_]{1,40}$/;
      const startPick = () => {
        const back = location.origin + location.pathname + '?openServers=1';
        location.href = SUPABASE_URL + '/auth/v1/authorize?provider=discord&scopes=' + encodeURIComponent('identify email guilds') + '&redirect_to=' + encodeURIComponent(back);
      };
      const showPickList = (guilds, token) => {
        pickList.textContent = ''; pickList.hidden = false;
        const head = document.createElement('p'); head.className = 'pick-head'; head.textContent = 'Pick your server, then paste its permanent invite link.'; pickList.appendChild(head);
        guilds.sort((a, b) => (b.owner - a.owner) || String(a.name).localeCompare(String(b.name)));
        guilds.forEach((g) => {
          const b = document.createElement('button'); b.type = 'button'; b.className = 'pick-item';
          const ic = document.createElement(g.icon && DC_ICON.test(g.icon) ? 'img' : 'span'); ic.className = 'pick-ic';
          if (ic.tagName === 'IMG') { ic.alt = ''; ic.loading = 'lazy'; ic.src = 'https://cdn.discordapp.com/icons/' + g.id + '/' + g.icon + '.png?size=64'; } else ic.textContent = String(g.name || '?').charAt(0).toUpperCase();
          const nm = document.createElement('span'); nm.className = 'pick-name'; nm.textContent = g.name;
          const meta = document.createElement('span'); meta.className = 'pick-meta';
          meta.textContent = Number.isFinite(g.approximate_member_count) ? g.approximate_member_count.toLocaleString('en-US') + ' members' : '';
          const txt = document.createElement('span'); txt.className = 'pick-txt'; txt.append(nm, meta);
          b.append(ic, txt);
          if (g.owner) { const c = document.createElement('span'); c.innerHTML = CROWN_HTML; b.appendChild(c.firstChild); }
          b.addEventListener('click', () => {
            picked = { id: g.id, name: g.name, token, owner: !!g.owner };
            pickList.querySelectorAll('.pick-item').forEach(x => x.classList.toggle('on', x === b));
            statusEl.className = 'add-server-status success'; statusEl.textContent = 'Picked ' + g.name + (g.owner ? ' (you own it)' : '') + '. Now paste its invite link and press Add.';
            input.placeholder = 'Invite link for ' + g.name; input.focus();
          });
          pickList.appendChild(b);
        });
      };
      pickBtn.addEventListener('click', () => { if (!loggedIn()) { location.href = LOGIN_URL; return; } startPick(); });
      (async () => {
        const m = location.hash.match(/provider_token=([^&]+)/); if (!m) return;
        const token = decodeURIComponent(m[1]);
        history.replaceState(null, '', location.pathname + '?openServers=1');   // never leave the token in the address bar
        try {
          const r = await fetch('https://discord.com/api/v10/users/@me/guilds?with_counts=true', { headers: { Authorization: 'Bearer ' + token } });
          if (!r.ok) throw new Error(r.status);
          const list = await r.json();
          if (Array.isArray(list)) showPickList(list.filter(g => g && /^\d{5,25}$/.test(String(g.id))), token);
        } catch (e) { statusEl.className = 'add-server-status error'; statusEl.textContent = 'Could not load your Discord servers. Try again.'; }
      })();

      document.getElementById('msEdit').addEventListener('click', () => { msForm.hidden = !msForm.hidden; setMsg(msStatus, '', ''); });
      document.getElementById('msCancel').addEventListener('click', () => { msForm.hidden = true; });
      msForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const body = { description: document.getElementById('msDesc').value };
        const code = extractInviteCode(document.getElementById('msCode').value);
        if (code && code !== myCode) body.code = code;
        setMsg(msStatus, 'loading', 'Saving...');
        const { res, data } = await authPost('update-server', body);
        if (res.ok && data.success) {
          setMsg(msStatus, 'success', 'Saved.');
          await loadMine(); msForm.hidden = true;
          refreshList();
        } else if (res.status === 401) {
          msStatus.className = 'add-server-status error';
          msStatus.innerHTML = 'Your login expired. <a class="ms-login-link" href="' + LOGIN_URL + '">Log in again</a>';
        } else {
          setMsg(msStatus, 'error', data.error || 'Could not save. Try again.');
        }
      });
      document.getElementById('msDelete').addEventListener('click', async () => {
        if (!confirm('Remove your server from the list? You can add one again later.')) return;
        const { res, data } = await authPost('delete-server');
        if (res.ok && data.success) {
          allServersCache = allServersCache.filter(s => s.code !== myCode);
          renderFilteredServers(searchInput.value);
          await loadMine();
          refreshList();
        } else {
          alert(data.error || 'Could not remove it. Try again.');
        }
      });
      if (!loggedIn()) {
        addBtn.textContent = 'Log in';
        input.placeholder = 'Log in to add your server';
      } else {
        loadMine();
      }

      addBtn.addEventListener('click', () => {
        if (!loggedIn()) { location.href = LOGIN_URL; return; }
        const raw = input.value;
        if (!raw.trim() || addBtn.disabled) return;
        const code = extractInviteCode(raw);

        if (turnstileToken) { submit(code); return; }

        // No token yet: wait for it and submit automatically (no second click needed).
        addBtn.disabled = true;
        statusEl.className = 'add-server-status loading';
        statusEl.textContent = 'Verifying that you are human...';
        onVerifyFailed = failVerification;
        renderTurnstile();
        if (turnstileError) { failVerification(); return; }
        pendingAdd = () => submit(code);
        clearTimeout(verifyTimer);
        verifyTimer = setTimeout(() => { pendingAdd = null; failVerification(); }, 20000);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addBtn.click();
      });
    });

    const translations = {
      en: {
        pageTitle: 'My Projects',
        backBtn: 'Back to Home',
        warningTitle: 'Important Notice Before Continuing',
        warningText1: 'Some projects listed on this page (such as <strong>Selfbots</strong>) <strong>violate Discord\'s Terms of Service</strong>, specifically the section prohibiting automation of personal accounts (Self-Bots).',
        warningText2: 'Using these projects on your personal account may result in a permanent Discord ban. These projects are provided for educational/experimental purposes only, and you are fully responsible for any use of them.',
        warningLink: 'Read Discord\'s Terms of Service',
        warningOkBtn: 'Continue',
        warningBadge: 'Notice',
        warningCheck: 'I have read the notice and I accept full responsibility for how I use these projects.',
        warningBackBtn: 'Go back',
        viewProjectBtn: 'View Project',
        notAvailableBtn: 'Not Available Yet',
        comingSoonTag: 'Coming Soon',
        detectingTag: 'Detecting...',
        unknownTag: 'Unknown'
      },
      ar: {
        pageTitle: 'مشاريعي',
        backBtn: 'العودة للرئيسية',
        warningTitle: 'تنبيه هام قبل المتابعة',
        warningText1: 'بعض المشاريع المعروضة في هذه الصفحة (مثل <strong>Selfbots</strong>) <strong>تخالف شروط استخدام Discord</strong>، وتحديداً القسم الخاص بمنع أتمتة الحسابات الشخصية (Self-Bots).',
        warningText2: 'استخدام هذه المشاريع على حسابك الشخصي قد يعرضك لحظر دائم من Discord. هذه المشاريع مطروحة لأغراض تعليمية/تجريبية فقط، وأنت مسؤول بالكامل عن أي استخدام لها.',
        warningLink: 'اقرأ شروط استخدام Discord (Terms of Service)',
        warningOkBtn: 'متابعة',
        warningBadge: 'تنبيه',
        warningCheck: 'قرأت التنبيه وأتحمل كامل المسؤولية عن استخدامي لهذه المشاريع.',
        warningBackBtn: 'رجوع',
        viewProjectBtn: 'عرض المشروع',
        notAvailableBtn: 'غير متاح بعد',
        comingSoonTag: 'قريباً',
        detectingTag: 'جارِ الكشف...',
        unknownTag: 'غير معروف'
      }
    };

    function getCurrentLang() {
      return localStorage.getItem('site_lang') || 'en';
    }

    const flagUrls = {
      en: 'https://flagcdn.com/w40/gb.png',
      ar: 'https://flagcdn.com/w40/sa.png'
    };

    function updateToggleButtons(currentLang) {
      const nextLang = currentLang === 'en' ? 'ar' : 'en';
      const nextCode = nextLang === 'ar' ? 'AR' : 'EN';

      document.querySelectorAll('.lang-toggle').forEach(btn => {
        const flagImg = btn.querySelector('.flag img');
        const codeSpan = btn.querySelector('.lang-code');

        btn.classList.add('spin', 'fading');
        setTimeout(() => {
          flagImg.src = flagUrls[nextLang];
          codeSpan.textContent = nextCode;
          btn.classList.remove('fading');
        }, 180);
        setTimeout(() => btn.classList.remove('spin'), 400);
      });
    }

    function applyTextTranslations(lang) {
      const dict = translations[lang];

      const warningCard = document.querySelector('.warning-card');
      if (warningCard) {
        warningCard.dir = lang === 'ar' ? 'rtl' : 'ltr';
      }

      document.querySelectorAll('.warning-card [data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key] !== undefined) {
          el.innerHTML = dict[key];
        }
      });

      localStorage.setItem('site_lang', lang);
    }

    function applyLanguage(lang, animate) {
      updateToggleButtons(lang);

      if (!animate) {
        applyTextTranslations(lang);
        return;
      }

      const warningCard = document.querySelector('.warning-card');
      if (!warningCard) {
        applyTextTranslations(lang);
        return;
      }
      warningCard.classList.add('lang-transition-target', 'lang-fading');

      setTimeout(() => {
        applyTextTranslations(lang);
        warningCard.classList.remove('lang-fading');
      }, 200);
    }

    function toggleLanguage() {
      const current = getCurrentLang();
      const next = current === 'en' ? 'ar' : 'en';
      applyLanguage(next, true);
    }

    document.addEventListener('DOMContentLoaded', () => {
      applyLanguage(getCurrentLang(), false);
      const langBtn = document.getElementById('langToggleModal');
      if (langBtn) langBtn.addEventListener('click', toggleLanguage);
    });

    function initRotatingText() {
      const el = document.getElementById('rotatingText');
      if (!el) return;

      const texts = ['Projects', 'Scripts', 'Bots', 'Automation', 'Tools'];
      let index = 0;
      const rotationInterval = 2200;
      const staggerDuration = 30;
      const exitDuration = 380;

      function renderChars(text) {
        el.innerHTML = '';
        Array.from(text).forEach((ch, i) => {
          const span = document.createElement('span');
          span.className = 'text-rotate-element';
          span.textContent = ch === ' ' ? '\u00A0' : ch;
          span.style.transitionDelay = (i * staggerDuration) + 'ms';
          el.appendChild(span);
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.querySelectorAll('.text-rotate-element').forEach(span => span.classList.add('enter'));
          });
        });
      }

      function next() {
        index = (index + 1) % texts.length;
        const current = el.querySelectorAll('.text-rotate-element');
        current.forEach((span, i) => {
          span.style.transitionDelay = (i * staggerDuration) + 'ms';
          span.classList.remove('enter');
          span.classList.add('exit');
        });
        setTimeout(() => renderChars(texts[index]), exitDuration);
      }

      renderChars(texts[index]);
      setInterval(next, rotationInterval);
    }

    document.addEventListener('DOMContentLoaded', initRotatingText);
  
;document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('server-icon')&&t.dataset.fallback){t.outerHTML='<div class="server-icon">'+t.dataset.fallback+'</div>';}},true);
