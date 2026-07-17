/* =====================================================================
   script.js
   Digvijay Varute — portfolio behaviour.
   Organised so every section is a good interview talking point:
   closures, event delegation, array methods, IIFEs, Web APIs.
   ===================================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------------------
     0. DATA — single source of truth, consumed by several UI parts
     --------------------------------------------------------------- */
  const PROJECTS = [
    {
      id: 'carfest',
      name: 'CarFest',
      tag: 'Event · Automotive',
      category: 'event',
      featured: true,
      desc: 'Responsive event website with integrated ticket-booking and car-showcase APIs. Interactive galleries, schedules and booking forms, tuned for a 30% load-speed gain through image optimization and clean code.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'REST APIs', 'GSAP'],
      concepts: ['Async/await + fetch', 'Debounced search filters', 'Lazy-loaded galleries'],
      url: 'https://carfest.org'
    },
    {
      id: 'londoncardshow',
      name: 'London Card Show',
      tag: 'Event · Exhibitions',
      category: 'event',
      featured: true,
      desc: 'Official event website with responsive ticket booking, exhibitor showcases, card galleries, search filters and registration forms — optimized for performance and accessibility across devices.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Forms'],
      concepts: ['Form validation', 'Array.filter search', 'Responsive <picture> imagery'],
      url: 'https://londoncardshow.co.uk'
    },
    {
      id: 'khybercement',
      name: 'Khyber Cement',
      tag: 'Corporate · Industrial',
      category: 'corporate',
      featured: false,
      desc: 'Responsive corporate website and internal dashboards for an industrial manufacturer, built with a focus on clarity and cross-device consistency.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap', 'GSAP'],
      concepts: ['Component-based sections', 'GSAP scroll reveals'],
      url: 'https://khybercement.com'
    },
    {
      id: 'varietyindia',
      name: 'Variety India',
      tag: 'Corporate · Dashboard',
      category: 'corporate',
      featured: false,
      desc: 'Responsive websites and internal dashboards, maintained with clean, scalable CSS and JS so non-dev teammates could safely extend it.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Bootstrap'],
      concepts: ['Maintainable BEM-ish CSS', 'Progressive enhancement'],
      url: 'https://varietyindia.com'
    },
    {
      id: 'madhavagasti',
      name: 'Madhav Agasti',
      tag: 'Portfolio · Design',
      category: 'portfolio',
      featured: false,
      desc: 'A design portfolio built around GSAP animation, lazy-loaded interactive galleries and custom components, tuned for speed and SEO.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'GSAP'],
      concepts: ['GSAP timelines', 'IntersectionObserver lazy-load'],
      url: 'https://madhavagasti.com'
    },
    {
      id: 'tishdesign',
      name: 'Tish Design',
      tag: 'Portfolio · Design',
      category: 'portfolio',
      featured: false,
      desc: 'Animated, interactive galleries and custom components built from UI/UX mockups into pixel-perfect functional pages, in close collaboration with the design team.',
      stack: ['HTML5', 'CSS3', 'JavaScript'],
      concepts: ['Custom gallery components', 'Pixel-perfect XD → HTML'],
      url: 'https://tishdesign.com'
    },
    {
      id: 'inoxair',
      name: 'Inox Air Products',
      tag: 'Content · Maintenance',
      category: 'content',
      featured: false,
      desc: 'Ongoing content updates, blog and news additions, and social post changes for a live corporate site — the unglamorous, high-trust work of keeping a real business site current.',
      stack: ['HTML5', 'CSS3', 'CMS Editing'],
      concepts: ['Content workflows', 'Zero-downtime edits'],
      url: 'https://inoxairproducts.com'
    }
  ];

  const SKILL_METERS = [
    { label: 'JavaScript / DOM', value: 92 },
    { label: 'CSS3 / SASS',      value: 90 },
    { label: 'Shopify (Liquid)', value: 85 },
    { label: 'GSAP animation',   value: 80 },
    { label: 'Bootstrap / Tailwind', value: 88 },
    { label: 'Performance tuning', value: 84 }
  ];

  /* ---------------------------------------------------------------
     1. SMALL UTILITIES (closures & higher-order functions)
     --------------------------------------------------------------- */

  // debounce: classic closure — keeps `timer` alive between calls
  function debounce(fn, wait = 200) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  }

  // tiny helper so we don't repeat document.querySelector everywhere
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  /* ---------------------------------------------------------------
     2. THEME TOGGLE — localStorage persistence
     --------------------------------------------------------------- */
  (function initTheme() {
    const saved = localStorage.getItem('dv-theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);

    $('#themeToggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'light' ? 'dark' : 'light';
      if (next === 'dark') {
        document.documentElement.removeAttribute('data-theme');
      } else {
        document.documentElement.setAttribute('data-theme', next);
      }
      localStorage.setItem('dv-theme', next);
    });
  })();

  /* ---------------------------------------------------------------
     3. TABS + FILE EXPLORER — event delegation
        One listener on a shared ancestor handles clicks from both
        the sidebar file tree AND the tab bar, since they drive the
        same piece of state (`activeTab`).
     --------------------------------------------------------------- */
  const STATUS_LANG = {
    about: 'JavaScript', experience: 'JavaScript', projects: 'JavaScript',
    skills: 'CSS', contact: 'HTML'
  };

  function activateTab(tabName) {
    $$('.tab').forEach(t => {
      const active = t.dataset.tab === tabName;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('.tree__file').forEach(f => f.classList.toggle('is-active', f.dataset.tab === tabName));
    $$('.pane').forEach(p => p.classList.toggle('is-active', p.dataset.pane === tabName));
    $('#statusLang').textContent = STATUS_LANG[tabName] || 'Plain Text';

    // close the mobile sidebar drawer after picking a file
    $('#sidebar').classList.remove('is-open');
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-tab]');
    if (trigger) activateTab(trigger.dataset.tab);
  });

  /* ---------------------------------------------------------------
     4. ACTIVITY BAR — explorer / search / terminal toggle
     --------------------------------------------------------------- */
  function openSidebarPanel(panel) {
    const sidebar = $('#sidebar');
    const isMobile = window.innerWidth <= 700;
    const wasActivePanel = $('.nav-btn[data-panel].is-active')?.dataset.panel === panel;
    const wasOpen = sidebar.classList.contains('is-open');

    $$('.nav-btn[data-panel]').forEach(b => b.classList.toggle('is-active', b.dataset.panel === panel));
    $$('.side-view').forEach(v => v.hidden = v.dataset.viewPanel !== panel);

    if (isMobile) {
      // tapping the same, already-open panel icon again collapses the drawer;
      // any other tap (new panel, or drawer currently closed) opens it
      if (wasActivePanel && wasOpen) sidebar.classList.remove('is-open');
      else sidebar.classList.add('is-open');
    }
  }

  $$('.nav-btn[data-panel]').forEach(btn => {
    btn.addEventListener('click', () => openSidebarPanel(btn.dataset.panel));
  });

  /* ---------------------------------------------------------------
     5. TYPEWRITER EFFECT for about.js — core JS timer/recursion demo
     --------------------------------------------------------------- */
  function buildAboutSource() {
    const summary = "Frontend Developer with 3+ years of experience building responsive, high-performance websites using HTML5, CSS3, JavaScript, Bootstrap, GSAP and Shopify Liquid. Improved load times by up to 30% on live projects through image optimization, lazy loading and clean, maintainable code.";
    return [
      { t: 'comment', v: '/**' },
      { t: 'comment', v: ' * about.js — quick intro, in the language I think in' },
      { t: 'comment', v: ' */' },
      { t: 'code',    v: 'const developer = {' },
      { t: 'code',    v: `  name: "Digvijay Varute",` },
      { t: 'code',    v: `  role: "Frontend Developer",` },
      { t: 'code',    v: `  base: "Mumbai, India",` },
      { t: 'code',    v: `  experience: "3+ years",` },
      { t: 'code',    v: `  languages: ["English", "Hindi", "Marathi"],` },
      { t: 'code',    v: `  summary: "${summary}",` },
      { t: 'code',    v: '};' },
      { t: 'code',    v: '' },
      { t: 'code',    v: 'export default developer;' }
    ];
  }

  function syntaxColor(line) {
    if (line.t === 'comment') return `<span class="c-com">${escapeHtml(line.v)}</span>`;
    // light touch highlighting for the object literal lines
    let v = escapeHtml(line.v);
    v = v.replace(/"(.*?)"/g, '<span class="c-str">"$1"</span>');
    v = v.replace(/\b(const|export default)\b/g, '<span class="c-kw">$1</span>');
    v = v.replace(/^(\s*)([a-zA-Z]+)(:)/, '$1<span class="c-key">$2</span><span class="c-punc">$3</span>');
    return `<span class="c-punc">${v}</span>`;
  }

  function typewriteAbout() {
    const el = $('#aboutTyped');
    const lines = buildAboutSource();
    el.innerHTML = '';
    let lineIndex = 0;

    function typeLine() {
      if (lineIndex >= lines.length) {
        el.insertAdjacentHTML('beforeend', '<span class="typed-cursor">&nbsp;</span>');
        return;
      }
      const raw = lines[lineIndex].v;
      const lineWrapper = document.createElement('div');
      el.appendChild(lineWrapper);
      let charIndex = 0;

      function typeChar() {
        if (charIndex <= raw.length) {
          const partial = { t: lines[lineIndex].t, v: raw.slice(0, charIndex) };
          lineWrapper.innerHTML = syntaxColor(partial);
          charIndex++;
          // vary speed a little so it doesn't feel robotic
          setTimeout(typeChar, raw.length ? 8 + Math.random() * 10 : 0);
        } else {
          lineWrapper.innerHTML = syntaxColor(lines[lineIndex]);
          lineIndex++;
          setTimeout(typeLine, 55);
        }
      }
      typeChar();
    }
    typeLine();
  }
  typewriteAbout();

  /* ---------------------------------------------------------------
     6. CAROUSEL — featured projects, autoplay with pause-on-hover
        Demonstrates: setInterval + closures, template literals
     --------------------------------------------------------------- */
  (function initCarousel() {
    const featured = PROJECTS.filter(p => p.featured);
    const track = $('#sliderTrack');
    const dotsWrap = $('#sliderDots');

    track.innerHTML = featured.map(p => `
      <div class="swiper-slide slide">
        <span class="slide-eyebrow">${escapeHtml(p.tag)}</span>
        <h3 class="slide-title">${escapeHtml(p.name)}</h3>
        <p class="slide-desc">${escapeHtml(p.desc)}</p>
        <a class="slide-link" href="${p.url}" target="_blank" rel="noopener">${p.url.replace('https://', '')} &#8594;</a>
      </div>`).join('');

    dotsWrap.innerHTML = featured.map((_, i) => `<button data-i="${i}" aria-label="Go to slide ${i + 1}"></button>`).join('');

    const swiper = new Swiper('#sliderWrap', {
      loop: true,
      autoplay: { delay: 4500, disableOnInteraction: false },
      navigation: {
        nextEl: '#slideNext',
        prevEl: '#slidePrev'
      },
      pagination: {
        el: '#sliderDots',
        clickable: true,
        bulletClass: 'dot-btn',
        bulletActiveClass: 'is-active',
        renderBullet: (_, className) => `<button class="${className}" aria-label="Go to slide"></button>`
      },
      on: {
        init: function () {
          $$('#sliderDots button').forEach((btn, i) => btn.dataset.i = i);
        }
      }
    });

    dotsWrap.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const index = Number(btn.dataset.i);
      if (!Number.isNaN(index)) swiper.slideToLoop(index);
    });
  })();

  /* ---------------------------------------------------------------
     7. PROJECT GRID + FILTER CHIPS — Array.filter driving the DOM
     --------------------------------------------------------------- */
  function renderProjectGrid(filter = 'all') {
    const grid = $('#projectGrid');
    const visible = filter === 'all' ? PROJECTS : PROJECTS.filter(p => p.category === filter);

    grid.innerHTML = visible.map(p => `
      <article class="project-card" data-id="${p.id}">
        <span class="project-card__tag">${escapeHtml(p.tag)}</span>
        <h4>${escapeHtml(p.name)}</h4>
        <p>${escapeHtml(p.desc.slice(0, 96))}${p.desc.length > 96 ? '…' : ''}</p>
        <button data-open="${p.id}">View details</button>
      </article>`).join('');
  }
  renderProjectGrid();

  $('#filterChips').addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    $$('.chip').forEach(c => c.classList.toggle('is-active', c === chip));
    renderProjectGrid(chip.dataset.filter);
  });

  /* ---------------------------------------------------------------
     8. MODAL — open/close, backdrop click, Escape key
     --------------------------------------------------------------- */
  const overlay = $('#modalOverlay');

  function openModal(id) {
    const p = PROJECTS.find(proj => proj.id === id); // Array.find
    if (!p) return;
    $('#modalBadge').textContent = p.tag;
    $('#modalTitle').textContent = p.name;
    $('#modalDesc').textContent = p.desc;
    $('#modalStack').innerHTML = p.stack.map(s => `<span>${escapeHtml(s)}</span>`).join('');
    $('#modalConcepts').innerHTML = p.concepts.map(c => `<span>${escapeHtml(c)}</span>`).join('');
    $('#modalLink').href = p.url;
    overlay.hidden = false;
    $('.modal').scrollTop = 0; // always start at the top, even if a previous project was left scrolled down
    document.body.style.overflow = 'hidden';
    $('#modalClose').focus();
  }
  function closeModal() {
    overlay.hidden = true;
    document.body.style.overflow = '';
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[data-open]');
    if (opener) openModal(opener.dataset.open);
  });
  $('#modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeModal();
  });

  /* ---------------------------------------------------------------
     9. SKILL METERS — IntersectionObserver animates bars into view
     --------------------------------------------------------------- */
  (function initMeters() {
    const wrap = $('#meterList');
    wrap.innerHTML = SKILL_METERS.map(m => `
      <div class="meter">
        <span class="meter__label">${escapeHtml(m.label)}</span>
        <span class="meter__track"><span class="meter__fill" data-value="${m.value}"></span></span>
        <span class="meter__pct">0%</span>
      </div>`).join('');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const fill = entry.target;
        const value = Number(fill.dataset.value);
        fill.style.width = value + '%';
        const pctEl = fill.closest('.meter').querySelector('.meter__pct');
        // animate the number alongside the bar (rAF loop — another core-JS concept)
        const start = performance.now();
        function step(now) {
          const progress = Math.min((now - start) / 1100, 1);
          pctEl.textContent = Math.round(progress * value) + '%';
          if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        observer.unobserve(fill);
      });
    }, { threshold: 0.4 });

    $$('.meter__fill').forEach(f => observer.observe(f));
  })();

  /* ---------------------------------------------------------------
     10. SKILLS SEARCH — filters skills.css content, debounced input
     --------------------------------------------------------------- */
  const SEARCHABLE_SKILLS = [
    'HTML5', 'CSS3', 'SASS', 'JavaScript', 'jQuery', 'Bootstrap 5', 'Tailwind CSS', 'GSAP',
    'Shopify Liquid', 'WordPress', 'Webflow', 'Git', 'Lazy loading', 'Image optimization',
    'Responsive picture/srcset imagery', 'Cross-browser testing', 'Photoshop', 'Adobe XD', 'Figma'
  ];

  function renderSkillResults(query) {
    const results = $('#skillResults');
    if (!query) { results.innerHTML = ''; return; }
    const q = query.toLowerCase();
    const matches = SEARCHABLE_SKILLS.filter(s => s.toLowerCase().includes(q));
    if (!matches.length) {
      results.innerHTML = `<div class="search__empty">No matches for "${escapeHtml(query)}"</div>`;
      return;
    }
    results.innerHTML = matches.map(s => {
      const idx = s.toLowerCase().indexOf(q);
      const highlighted = s.slice(0, idx) + '<mark>' + s.slice(idx, idx + q.length) + '</mark>' + s.slice(idx + q.length);
      return `<div class="search__result">${highlighted}</div>`;
    }).join('');
  }

  $('#skillSearch').addEventListener('input', debounce((e) => renderSkillResults(e.target.value.trim()), 150));

  /* ---------------------------------------------------------------
     11. CONTACT — copy to clipboard + client-side form validation
     --------------------------------------------------------------- */
  function copyToClipboard(text, rowEl) {
    navigator.clipboard.writeText(text).then(() => {
      rowEl.classList.add('is-copied');
      const hint = rowEl.querySelector('.copy-hint');
      const original = hint.textContent;
      hint.textContent = 'copied!';
      setTimeout(() => { hint.textContent = original; rowEl.classList.remove('is-copied'); }, 1600);
    });
  }
  $('#copyEmail').addEventListener('click', function () { copyToClipboard('digmbervarute2826@gmail.com', this); });
  $('#copyPhone').addEventListener('click', function () { copyToClipboard('+91 9372692408', this); });

  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  $('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#cf-name');
    const email = $('#cf-email');
    const message = $('#cf-message');
    let valid = true;

    [ [name, name.value.trim().length > 1, 'Please share your name.'],
      [email, emailRe.test(email.value.trim()), 'Enter a valid email address.'],
      [message, message.value.trim().length > 4, 'Say a little about the project.']
    ].forEach(([field, ok, msg]) => {
      const errEl = $('#err-' + field.id.replace('cf-', ''));
      field.classList.toggle('is-invalid', !ok);
      errEl.textContent = ok ? '' : msg;
      if (!ok) valid = false;
    });

    if (!valid) return;

    const subject = encodeURIComponent(`Portfolio enquiry from ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\n— ${name.value.trim()} (${email.value.trim()})`);
    window.location.href = `mailto:digmbervarute2826@gmail.com?subject=${subject}&body=${body}`;
    $('#formNote').textContent = 'Opening your email client…';
  });

  /* ---------------------------------------------------------------
     12. TERMINAL — command parser, history via ArrowUp/Down, localStorage
     --------------------------------------------------------------- */
  (function initTerminal() {
    const term = $('#terminal');
    const output = $('#terminalOutput');
    const input = $('#terminalInput');
    let history = JSON.parse(localStorage.getItem('dv-term-history') || '[]');
    let historyPos = history.length;

    function print(text, cls = '') {
      const line = document.createElement('div');
      if (cls) line.className = cls;
      line.textContent = text;
      output.appendChild(line);
      output.scrollTop = output.scrollHeight;
    }
    function printHTML(html, cls = '') {
      const line = document.createElement('div');
      if (cls) line.className = cls;
      line.innerHTML = html;
      output.appendChild(line);
      output.scrollTop = output.scrollHeight;
    }

    const COMMANDS = {
      help: () => print('Commands: help, about, skills, experience, projects, contact, whoami, date, theme [dark|light], history, clear, sudo'),
      about: () => { activateTab('about'); print('Opened about.js', 'term-info'); },
      skills: () => { activateTab('skills'); print('Opened skills.css', 'term-info'); },
      experience: () => { activateTab('experience'); print('Opened experience.js', 'term-info'); },
      projects: () => { activateTab('projects'); print('Opened projects.js', 'term-info'); },
      contact: () => { activateTab('contact'); print('Opened contact.html', 'term-info'); },
      whoami: () => print('digvijay — frontend developer, 3+ years, Mumbai'),
      date: () => print(new Date().toString()),
      history: () => history.length ? history.forEach((h, i) => print(`${i + 1}  ${h}`)) : print('No history yet.', 'term-dim'),
      clear: () => { output.innerHTML = ''; },
      theme: (args) => {
        const mode = args[0];
        if (mode !== 'dark' && mode !== 'light') { print('Usage: theme [dark|light]', 'term-error'); return; }
        if (mode === 'dark') document.documentElement.removeAttribute('data-theme');
        else document.documentElement.setAttribute('data-theme', 'light');
        localStorage.setItem('dv-theme', mode);
        print(`Theme set to ${mode}.`, 'term-info');
      },
      sudo: () => print("Nice try — you don't need root to hire a frontend dev. ☕", 'term-dim'),
      exit: () => term.classList.add('is-collapsed')
    };

    function runCommand(raw) {
      const trimmed = raw.trim();
      if (!trimmed) return;

      printHTML(`<span class="term-prompt-echo">digvijay@portfolio:~$</span> ${escapeHtml(trimmed)}`);

      history.push(trimmed);
      if (history.length > 50) history.shift();
      localStorage.setItem('dv-term-history', JSON.stringify(history));
      historyPos = history.length;

      const [cmd, ...args] = trimmed.split(/\s+/);
      const handler = COMMANDS[cmd.toLowerCase()];
      if (handler) handler(args);
      else print(`command not found: ${cmd} — try "help"`, 'term-error');
    }

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        runCommand(input.value);
        input.value = '';
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyPos > 0) { historyPos--; input.value = history[historyPos] || ''; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyPos < history.length) {
          historyPos++;
          input.value = history[historyPos] || '';
        }
      }
    });

    $('#terminalClose').addEventListener('click', () => term.classList.toggle('is-collapsed'));
    $('#sidebarTerminalBtn').addEventListener('click', () => term.classList.toggle('is-collapsed'));

    print('Welcome — this terminal is a real (tiny) command parser, not decoration.', 'term-info');
    print('Type "help" to see what it can do.', 'term-dim');
  })();

})();