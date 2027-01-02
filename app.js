/* Renders the page from data/stats.json (or the identical data/stats.js
   payload in window.SITE_STATS, which works from file:// too). */
(function () {
  'use strict';

  var LANG_COLORS = {
    'C#': '#178600', 'TypeScript': '#3178c6', 'JavaScript': '#c9a227',
    'PHP': '#4f5d95', 'T-SQL': '#e38c00', 'C++': '#d1517a', 'C': '#6b7280',
    'C/C++ Header': '#8a8f98', 'Kotlin': '#7f52ff', 'Python': '#3572a5',
    'HTML': '#e34c26', 'CSS': '#663399', 'SCSS': '#c6538c', 'XAML': '#2c7d8c',
    'Razor': '#5b8c5a', 'Shell': '#5da244', 'PowerShell': '#2b4a77',
    'Batch': '#8a8f3a', 'Java': '#b07219', 'Go': '#00add8', 'Rust': '#dea584',
    'Swift': '#f05138', 'Ruby': '#701516'
  };
  var FLAGSHIP_ORDER = ['durable-execution-dotnet', 'redis-csharp',
    'lsm-storage-engine'];
  var FLAGSHIP_KIND = {
    'durable-execution-dotnet': 'Durable execution',
    'redis-csharp': 'Redis-compatible server',
    'lsm-storage-engine': 'Storage engine'
  };
  var FEATURED_ORDER = ['memcached-csharp', 'eso-agent'];
  var DISPLAY_NAME = { 'eso-agent': 'EsoAgent' };
  var SUBSITE = { 'eso-agent': 'https://seneso.github.io/eso-agent/' };

  function fmt(n) { return n == null ? '—' : n.toLocaleString('en-US'); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function monthLabel(ym) {
    var names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var p = ym.split('-');
    return names[parseInt(p[1], 10) - 1] + ' ’' + p[0].slice(2);
  }
  function updatedLabel(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
  }

  function badge(p) {
    if (p.fork) return '<span class="badge badge--fork">Fork</span>';
    return p.visibility === 'Private'
      ? '<span class="badge badge--private">Private</span>'
      : '<span class="badge badge--public">Public</span>';
  }

  function langMix(p) {
    if (!p.topLanguages || !p.topLanguages.length || !p.codeLines) return '';
    var total = p.topLanguages.reduce(function (a, l) { return a + l.lines; }, 0);
    var bars = p.topLanguages.map(function (l) {
      var w = Math.max(2, (l.lines / total) * 100);
      return '<span style="width:' + w + '%;background:' + (LANG_COLORS[l.name] || '#b6ab8e') + '" title="' + esc(l.name) + '"></span>';
    }).join('');
    var line = p.topLanguages.map(function (l) { return esc(l.name); }).join(' · ');
    return '<div class="fcard__langs" aria-hidden="true">' + bars + '</div>' +
           '<p class="fcard__langline">' + line + '</p>';
  }

  function featuredCard(p, i) {
    var name = DISPLAY_NAME[p.name] || p.name;
    var link = SUBSITE[p.name] || p.url;
    var chips = [];
    if (p.tests) chips.push('<span class="chip chip--gold">' + fmt(p.tests) + ' tests passing</span>');
    if (p.license) chips.push('<span class="chip">' + esc(p.license) + '</span>');
    if (p.codeLines != null) chips.push('<span class="chip">' + fmt(p.codeLines) + ' lines</span>');
    if (p.treeLines && p.codeLines != null && p.treeLines > p.codeLines * 1.2) chips.push('<span class="chip">Full project tree: ' + fmt(p.treeLines) + ' lines incl. bundled libraries &amp; data</span>');
    if (p.primaryLanguage) chips.push('<span class="chip chip--sage">' + esc(p.primaryLanguage) + '</span>');
    chips.push(badge(p));
    var cta = SUBSITE[p.name]
      ? '<a class="fcard__cta" href="' + link + '">Visit the EsoAgent site →</a>'
      : '<a class="fcard__cta" href="' + p.url + '" target="_blank" rel="noopener">View on GitHub →</a>';
    return '<article class="fcard reveal' + (p.name === 'eso-agent' ? ' fcard--wide' : '') +
      '" data-project="' + esc(p.name) + '" tabindex="0" role="button" aria-label="Details for ' + esc(name) + '">' +
      '<div class="fcard__top"><h3 class="fcard__name"><a href="' + link + '"' +
        (SUBSITE[p.name] ? '' : ' target="_blank" rel="noopener"') + '>' + esc(name) + '</a></h3>' +
        '<span class="fcard__no">№ ' + (i + 1) + '</span></div>' +
      '<p class="fcard__summary">' + esc(p.summary) + '</p>' +
      langMix(p) +
      '<div class="fcard__meta">' + chips.join('') + '</div>' + cta +
      '</article>';
  }

  function flagshipCard(p) {
    return '<article class="flagcard reveal" data-project="' + esc(p.name) +
      '" tabindex="0" role="button" aria-label="Details for ' + esc(p.name) + '">' +
      '<p class="flagcard__kind">' + esc(FLAGSHIP_KIND[p.name] || 'Flagship') + '</p>' +
      '<h3 class="flagcard__name"><a href="' + p.url + '" target="_blank" rel="noopener">' +
        esc(p.name) + '</a></h3>' +
      '<p class="flagcard__summary">' + esc(p.summary) + '</p>' +
      (p.tests ? '<p class="flagcard__tests"><strong>' + fmt(p.tests) + '</strong>' +
        '<span>tests passing' + (p.license ? ' · ' + esc(p.license) : '') +
        (p.codeLines != null ? ' · ' + fmt(p.codeLines) + ' lines' : '') + '</span></p>' : '') +
      '<a class="flagcard__cta" href="' + p.url + '" target="_blank" rel="noopener">View on GitHub \u2192</a>' +
      '</article>';
  }

  function relTime(iso) {
    var then = new Date(iso).getTime();
    if (!then) return '';
    var mins = Math.max(1, Math.round((Date.now() - then) / 60000));
    if (mins < 60) return mins + 'm ago';
    var hrs = Math.round(mins / 60);
    if (hrs < 48) return hrs + 'h ago';
    var days = Math.round(hrs / 24);
    if (days < 60) return days + 'd ago';
    return new Date(iso).toLocaleDateString('en-GB',
      { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function renderLive(stats) {
    var list = document.getElementById('liveboard-list');
    var wrap = document.getElementById('liveboard');
    if (!list || !wrap) return;
    var items = stats.recentActivity || [];
    if (!items.length) { wrap.style.display = 'none'; return; }
    list.innerHTML = items.map(function (it) {
      var badge = it.type === 'pr'
        ? '<span class="liveboard__badge liveboard__badge--pr">PR' +
            (it.state ? ' · ' + esc(it.state) : '') + '</span>'
        : '<span class="liveboard__badge">Commit</span>';
      return '<li class="liveboard__row reveal">' + badge +
        '<div class="liveboard__main">' +
          '<a class="liveboard__title" href="' + esc(it.url) +
            '" target="_blank" rel="noopener">' + esc(it.title) + '</a>' +
          '<p class="liveboard__repo">' + esc(it.repo) + '</p>' +
        '</div>' +
        '<time class="liveboard__when" datetime="' + esc(it.date) + '">' +
          esc(relTime(it.date)) + '</time></li>';
    }).join('');
  }

  function rowFor(p) {
    var name = DISPLAY_NAME[p.name] || p.name;
    var nameHtml = p.visibility === 'Private'
      ? esc(name)
      : '<a href="' + p.url + '" target="_blank" rel="noopener">' + esc(name) + '</a>';
    var meta = [];
    if (p.primaryLanguage) meta.push(esc(p.primaryLanguage));
    if (p.codeLines != null) meta.push(fmt(p.codeLines) + ' lines');
    if (p.treeLines && p.codeLines != null && p.treeLines > p.codeLines * 1.2) meta.push('full project tree ' + fmt(p.treeLines) + ' lines incl. bundled libraries & data');
    if (p.updatedAt) meta.push('upd. ' + updatedLabel(p.updatedAt));
    return '<div class="row reveal" data-project="' + esc(p.name) + '" data-vis="' +
      (p.fork ? 'Fork' : esc(p.visibility)) + '" data-updated="' + esc(p.updatedAt || '') +
      '" data-lines="' + (p.codeLines || 0) + '" data-search="' +
      esc((name + ' ' + (p.summary || '') + ' ' + (p.primaryLanguage || '')).toLowerCase()) +
      '" tabindex="0" role="button" aria-label="Details for ' + esc(name) + '">' +
      '<div class="row__name">' + nameHtml + '</div>' +
      '<p class="row__summary">' + esc(p.summary || '—') + '</p>' +
      '<div class="row__meta"><span>' + meta.join(' · ') + '</span>' + badge(p) + '</div>' +
      '</div>';
  }

  function groupBlock(title, projects) {
    if (!projects.length) return '';
    return '<div class="group"><div class="group__head">' +
      '<h3 class="group__title">' + esc(title) + '</h3>' +
      '<span class="group__count">' + projects.length + '</span>' +
      '<span class="group__rule"></span></div>' +
      '<div class="rows">' + projects.map(rowFor).join('') + '</div></div>';
  }

  function renderMonthly(stats) {
    var board = document.getElementById('board');
    if (board) board.style.display = 'none';
    var fig = document.getElementById('monthly-chart');
    if (fig) fig.hidden = false;
    var byMonth = {};
    stats.activity.monthlyCommits.forEach(function (m) { byMonth[m.month] = m.commits; });
    var filled = [];
    if (stats.activity.firstMonth && stats.activity.lastMonth) {
      var cur = stats.activity.firstMonth.split('-').map(Number);
      var end = stats.activity.lastMonth.split('-').map(Number);
      while (cur[0] < end[0] || (cur[0] === end[0] && cur[1] <= end[1])) {
        var key = cur[0] + '-' + String(cur[1]).padStart(2, '0');
        filled.push({ month: key, commits: byMonth[key] || 0 });
        cur[1]++; if (cur[1] === 13) { cur[1] = 1; cur[0]++; }
      }
    }
    var months = filled.slice(-18);
    var max = Math.max.apply(null, months.map(function (m) { return m.commits; }).concat([1]));
    document.getElementById('chart').innerHTML = months.map(function (m) {
      var h = Math.max(2, (m.commits / max) * 100);
      return '<div class="chart__col" title="' + monthLabel(m.month) + ': ' + m.commits + ' commits">' +
        '<div class="chart__bar" style="height:' + h + '%"></div>' +
        '<span class="chart__label">' + monthLabel(m.month) + '</span></div>';
    }).join('');
    document.getElementById('chart-note').textContent =
      fmt(stats.activity.totalCommits) + ' commits counted from ' +
      monthLabel(stats.activity.firstMonth || '') + ' to ' +
      monthLabel(stats.activity.lastMonth || '') +
      ', across public repositories and local mirrors of the private ones.';
  }

  function renderBoard(stats) {
    var byDay = {};
    stats.activity.dailyCommits.forEach(function (d) { byDay[d.date] = d.commits; });

    function parseDay(s) {
      var p = s.split('-').map(Number);
      return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    }
    function dayKey(d) {
      return d.getUTCFullYear() + '-' +
        String(d.getUTCMonth() + 1).padStart(2, '0') + '-' +
        String(d.getUTCDate()).padStart(2, '0');
    }
    function fmtDay(d) {
      return d.toLocaleDateString('en-GB',
        { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    }
    var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    /* window: the last year, ending today, starting on a Sunday */
    var now = new Date();
    var end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    var lastDay = stats.activity.lastDay ? parseDay(stats.activity.lastDay) : null;
    if (lastDay && lastDay > end) end = lastDay;
    var start = new Date(end.getTime() - 364 * 86400000);
    start = new Date(start.getTime() - start.getUTCDay() * 86400000);
    var weeks = Math.round((end - start) / 86400000 / 7) + 1;

    /* level thresholds from the busiest day in the window */
    var max = 1, totalYear = 0, activeDays = 0;
    var probe = new Date(start);
    while (probe <= end) {
      var c0 = byDay[dayKey(probe)] || 0;
      if (c0 > max) max = c0;
      totalYear += c0;
      if (c0 > 0) activeDays++;
      probe = new Date(probe.getTime() + 86400000);
    }
    var t1 = Math.max(1, Math.ceil(max * 0.25));
    var t2 = Math.max(t1 + 1, Math.ceil(max * 0.5));
    var t3 = Math.max(t2 + 1, Math.ceil(max * 0.75));
    function level(c) {
      return c === 0 ? 0 : c <= t1 ? 1 : c <= t2 ? 2 : c <= t3 ? 3 : 4;
    }

    /* cells, column-major (weeks across, Sunday..Saturday down) + month labels */
    var cells = '', monthLabels = [], prevMonth = -1;
    for (var w = 0; w < weeks; w++) {
      var sunday = new Date(start.getTime() + w * 7 * 86400000);
      var mo = sunday.getUTCMonth();
      if (mo !== prevMonth) { monthLabels.push({ col: w, name: MONTHS[mo] }); prevMonth = mo; }
      for (var r = 0; r < 7; r++) {
        var day = new Date(sunday.getTime() + r * 86400000);
        if (day > end) { cells += '<i class="hm__cell hm__cell--future"></i>'; continue; }
        var c = byDay[dayKey(day)] || 0;
        var what = c === 0 ? 'No commits' : c === 1 ? '1 commit' : c + ' commits';
        cells += '<i class="hm__cell lg' + level(c) + '" title="' +
          what + ' on ' + fmtDay(day) + '"></i>';
      }
    }
    var monthsHtml = monthLabels.map(function (m) {
      return '<span class="hm__month" style="grid-column:' + (m.col + 1) + '">' + m.name + '</span>';
    }).join('');
    document.getElementById('heatmap').innerHTML =
      '<div class="hm__months" style="--weeks:' + weeks + '">' + monthsHtml + '</div>' +
      '<div class="hm__body">' +
        '<div class="hm__days" aria-hidden="true"><span></span><span>Mon</span><span></span>' +
          '<span>Wed</span><span></span><span>Fri</span><span></span></div>' +
        '<div class="hm__grid" role="img" aria-label="Contribution graph for the last year">' +
          cells + '</div>' +
      '</div>';

    /* streaks + busiest day across the full counted history */
    var longest = 0, run = 0, busiest = null;
    if (stats.activity.firstDay) {
      var d = parseDay(stats.activity.firstDay);
      while (d <= end) {
        var cc = byDay[dayKey(d)] || 0;
        run = cc > 0 ? run + 1 : 0;
        if (run > longest) longest = run;
        if (!busiest || cc > busiest.commits) busiest = { date: dayKey(d), commits: cc };
        d = new Date(d.getTime() + 86400000);
      }
    }

    document.getElementById('board-total').textContent = fmt(totalYear);
    document.getElementById('board-stats').innerHTML =
      '<span>Longest streak <strong>' + fmt(longest) + ' days</strong></span>' +
      '<span>Active days <strong>' + fmt(activeDays) + '</strong></span>' +
      (busiest && busiest.commits > 0
        ? '<span>Busiest day <strong>' + fmt(busiest.commits) + ' commits</strong> · ' +
          fmtDay(parseDay(busiest.date)) + '</span>' : '');
    document.getElementById('board-note').textContent =
      fmt(stats.activity.totalCommits) + ' commits counted from ' +
      (stats.activity.firstDay ? fmtDay(parseDay(stats.activity.firstDay)) : '—') + ' to ' +
      (stats.activity.lastDay ? fmtDay(parseDay(stats.activity.lastDay)) : '—') +
      ', across public repositories and local mirrors of the private ones.';

    /* on narrow screens the board scrolls sideways — start at the recent end */
    var scroller = document.getElementById('board-scroll');
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }

  var CURRENT = null;
  function render(stats) {
    CURRENT = stats;
    /* stat band */
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var key = el.getAttribute('data-stat');
      if (stats.totals[key] == null) return; /* keep the static fallback value */
      el.textContent = fmt(stats.totals[key]);
    });
    var stamp = document.getElementById('updated-stamp');
    if (stamp && stats.generatedAt) {
      stamp.textContent = 'Last refreshed ' + relTime(stats.generatedAt) +
        ' (' + new Date(stats.generatedAt).toLocaleDateString('en-GB',
          { day: 'numeric', month: 'long', year: 'numeric' }) +
        ') · auto-refresh every 6 hours.';
    }

    var byName = {};
    stats.projects.forEach(function (p) { byName[p.name] = p; });

    /* flagship trio */
    var flag = FLAGSHIP_ORDER.map(function (n) { return byName[n]; }).filter(Boolean);
    var flagEl = document.getElementById('flagship-cards');
    if (flagEl && flag.length) flagEl.innerHTML = flag.map(flagshipCard).join('');

    /* featured */
    var featured = FEATURED_ORDER.map(function (n) { return byName[n]; }).filter(Boolean);
    document.getElementById('featured').innerHTML =
      featured.map(featuredCard).join('');

    /* index groups */
    var rest = stats.projects.filter(function (p) {
      return FEATURED_ORDER.indexOf(p.name) === -1 && FLAGSHIP_ORDER.indexOf(p.name) === -1;
    });
    var sdks = rest.filter(function (p) {
      return /\.Net$/.test(p.name) ||
        ['sqlserver-query-toolbox', 'csharp-design-patterns',
         'aspnetcore-webapi-starter'].indexOf(p.name) !== -1;
    });
    var priv = rest.filter(function (p) { return p.group === 'private'; });
    var course = rest.filter(function (p) { return p.group === 'course'; });
    var used = {};
    sdks.concat(priv, course).forEach(function (p) { used[p.name] = 1; });
    var other = rest.filter(function (p) { return !used[p.name]; });
    var byUpdated = function (a, b) { return (b.updatedAt || '').localeCompare(a.updatedAt || ''); };
    document.getElementById('index-groups').innerHTML =
      groupBlock('.NET SDKs & libraries', sdks.sort(byUpdated)) +
      groupBlock('Private projects', priv.sort(byUpdated)) +
      groupBlock('Applications & other work', other.sort(byUpdated)) +
      groupBlock('Coursework — Route Academy', course.sort(byUpdated));

    /* languages */
    var lt = document.getElementById('langtable');
    var maxPct = stats.languages.length ? stats.languages[0].pct : 0;
    lt.innerHTML = stats.languages.map(function (l) {
      return '<div class="langrow reveal">' +
        '<div class="langrow__name"><span class="langrow__dot" style="background:' +
          (LANG_COLORS[l.name] || '#b6ab8e') + '"></span>' + esc(l.name) + '</div>' +
        '<div class="langrow__bar"><div class="langrow__fill" style="--w:' +
          Math.max(1.5, (l.pct / maxPct) * 100) + '%;background:' +
          (LANG_COLORS[l.name] || '#b6ab8e') + '"></div></div>' +
        '<div class="langrow__lines">' + fmt(l.lines) + '</div>' +
        '<div class="langrow__pct">' + l.pct.toFixed(1) + '%</div></div>';
    }).join('') +
      '<div class="langtable__total"><span>Total</span><span>' +
        fmt(stats.totals.codeLines) + ' lines</span></div>';

    /* open source — rendered live from the fetched merged-PR list when
       present; the static HTML list stays as the fallback */
    var prsList = document.getElementById('prs-list');
    if (prsList && stats.openSource && stats.openSource.length) {
      var PR_DISPLAY = { 'fluentassertions': 'FluentAssertions' };
      prsList.innerHTML = stats.openSource.map(function (pr) {
        var project = PR_DISPLAY[pr.project] || pr.project;
        var title = esc(pr.title) + (pr.note ? ' — ' + esc(pr.note) : '');
        return '<li class="prs__row">' +
          '<div class="prs__main">' +
            '<p class="prs__project">' + esc(project) +
              ' <span class="prs__repo">' + esc(pr.repo) + '</span></p>' +
            '<a class="prs__title" href="' + esc(pr.url) +
              '" target="_blank" rel="noopener">' + title + '</a>' +
          '</div>' +
          '<span class="prs__no">#' + pr.number + '</span>' +
          '<span class="badge badge--merged">Merged</span>' +
        '</li>';
      }).join('');
    }

    /* activity — GitHub-style contribution board from daily data,
       with the monthly bar chart as fallback for older data files */
    if (stats.activity.dailyCommits && stats.activity.dailyCommits.length) {
      renderBoard(stats);
    } else {
      renderMonthly(stats);
    }

    renderLive(stats);
    applyIndexTools();
    initReveal();
    animateCounters();
  }

  function animateCounters() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('[data-stat]').forEach(function (el) {
      var target = parseInt(el.textContent.replace(/[^\d]/g, ''), 10);
      if (!target || target < 100) return;
      var start = null;
      function step(ts) {
        if (!start) start = ts;
        var t = Math.min(1, (ts - start) / 900);
        el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
    /* Failsafe: nothing may stay hidden if observation misfires. */
    setTimeout(function () {
      els.forEach(function (e) { e.classList.add('is-in'); });
    }, 2500);
  }

  /* header menu — toggle the dropdown; close on link click, outside
     click, or Escape */
  var menuBtn = document.querySelector('.topbar__menu-btn');
  var menu = document.getElementById('topbar-menu');
  if (menuBtn && menu) {
    var hideTimer = null;
    var closeMenu = function () {
      if (menu.hidden) return;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.classList.remove('is-open');
      menu.classList.remove('is-open');
      menu.classList.add('is-closing');
      hideTimer = setTimeout(function () {
        menu.hidden = true;
        menu.classList.remove('is-closing');
        hideTimer = null;
      }, 190);
    };
    var openMenu = function () {
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      menu.classList.remove('is-closing');
      menu.hidden = false;
      void menu.offsetWidth; /* restart the entrance animation on rapid re-open */
      menu.classList.add('is-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      menuBtn.classList.add('is-open');
    };
    menuBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menu.hidden || menu.classList.contains('is-closing')) { openMenu(); }
      else { closeMenu(); }
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* header scrollspy — highlight the link of the section in view, in
     both the wide-screen nav and the small-screen menu */
  var spyLinks = document.querySelectorAll(
    '.topbar__nav a[href^="#"], .topbar__menu a[href^="#"]');
  if ('IntersectionObserver' in window && spyLinks.length) {
    var spyById = {};
    spyLinks.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      (spyById[id] = spyById[id] || []).push(a);
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        spyLinks.forEach(function (a) {
          a.classList.remove('is-active');
          a.removeAttribute('aria-current');
        });
        (spyById[en.target.id] || []).forEach(function (link) {
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'true');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(spyById).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) spy.observe(s);
    });
  }


  /* ================= polish systems ================= */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg; t.hidden = false;
    requestAnimationFrame(function () { t.classList.add('is-on'); });
    clearTimeout(t._h);
    t._h = setTimeout(function () {
      t.classList.remove('is-on');
      setTimeout(function () { t.hidden = true; }, 300);
    }, 2400);
  }

  /* theme toggle (persisted; initial value set pre-paint in <head>) */
  var themeBtn = document.getElementById('theme-toggle');
  function syncThemeBtn() {
    var dark = document.documentElement.dataset.theme === 'dark';
    if (themeBtn) themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#12100c' : '#faf6ee');
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('site-theme', next); } catch (e) {}
    syncThemeBtn();
    toast(next === 'dark' ? 'Dark theme — black & gold' : 'Light theme');
  });
  syncThemeBtn();

  /* scroll progress + back-to-top + topbar elevation */
  var progress = document.getElementById('scroll-progress');
  var backtop = document.getElementById('backtop');
  var topbar = document.querySelector('.topbar');
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform =
      'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
    if (backtop) backtop.hidden = scrollY < 700;
    if (topbar) topbar.classList.toggle('is-scrolled', scrollY > 8);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (backtop) backtop.addEventListener('click', function () {
    scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  /* copy email */
  document.querySelectorAll('[data-copy-email]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!navigator.clipboard) return; /* mailto still works */
      e.preventDefault();
      navigator.clipboard.writeText(a.getAttribute('data-copy-email'))
        .then(function () { toast('Email address copied'); })
        .catch(function () { location.href = a.href; });
    });
  });

  /* ---- project modal ---- */
  var modalWrap = document.getElementById('project-modal');
  var modalBody = document.getElementById('modal-body');
  var lastFocus = null;
  function projectByName(name) {
    if (!CURRENT) return null;
    for (var i = 0; i < CURRENT.projects.length; i++)
      if (CURRENT.projects[i].name === name) return CURRENT.projects[i];
    return null;
  }
  function openProject(name) {
    var p = projectByName(name);
    if (!p || !modalWrap) return;
    var disp = DISPLAY_NAME[p.name] || p.name;
    var chips = [];
    if (p.tests) chips.push('<span class="chip chip--gold">' + fmt(p.tests) + ' tests passing</span>');
    if (p.license) chips.push('<span class="chip">' + esc(p.license) + '</span>');
    if (p.codeLines != null) chips.push('<span class="chip">' + fmt(p.codeLines) + ' lines</span>');
    if (p.stars) chips.push('<span class="chip">★ ' + fmt(p.stars) + '</span>');
    if (p.forks) chips.push('<span class="chip">' + fmt(p.forks) + ' forks</span>');
    chips.push(badge(p));
    var dates = [];
    if (p.createdAt) dates.push('Created ' + updatedLabel(p.createdAt));
    if (p.updatedAt) dates.push('Updated ' + relTime(p.updatedAt));
    modalBody.innerHTML =
      '<p class="modal__kind">' + esc(FLAGSHIP_KIND[p.name] || p.primaryLanguage || 'Project') + '</p>' +
      '<h3 class="modal__name" id="modal-name">' + esc(disp) + '</h3>' +
      '<p class="modal__summary">' + esc(p.summary || '—') + '</p>' +
      langMix(p) +
      '<div class="fcard__meta modal__meta">' + chips.join('') + '</div>' +
      (dates.length ? '<p class="modal__dates">' + dates.join(' · ') + '</p>' : '') +
      '<div class="modal__actions">' +
        (p.visibility === 'Private'
          ? '<span class="modal__private">Private repository — listed by name, as I keep the full picture public.</span>'
          : '<a class="btn btn--solid" href="' + esc(p.url) + '" target="_blank" rel="noopener">View on GitHub →</a>') +
        (SUBSITE[p.name] ? '<a class="btn btn--ghost" href="' + SUBSITE[p.name] + '">Visit site</a>' : '') +
      '</div>';
    lastFocus = document.activeElement;
    modalWrap.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { modalWrap.classList.add('is-on'); });
    document.getElementById('modal-close').focus();
  }
  function closeProject() {
    if (!modalWrap || modalWrap.hidden) return;
    modalWrap.classList.remove('is-on');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { modalWrap.hidden = true; }, reduced ? 0 : 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (modalWrap) {
    modalWrap.addEventListener('click', function (e) {
      if (e.target === modalWrap) closeProject();
    });
    document.getElementById('modal-close').addEventListener('click', closeProject);
  }
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-project]');
    if (!card || e.target.closest('a,button')) return;
    openProject(card.getAttribute('data-project'));
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeProject(); closePalette(); }
    if ((e.key === 'Enter' || e.key === ' ') &&
        document.activeElement &&
        document.activeElement.hasAttribute &&
        document.activeElement.hasAttribute('data-project') &&
        !e.target.closest('a,button,input,select')) {
      e.preventDefault();
      openProject(document.activeElement.getAttribute('data-project'));
    }
  });

  /* ---- index search / filter / sort ---- */
  var idxState = { q: '', vis: 'all', sort: 'updated' };
  function applyIndexTools() {
    var groups = document.querySelectorAll('#index-groups .group');
    if (!groups.length) return;
    var shown = 0, total = 0;
    groups.forEach(function (g) {
      var rows = Array.prototype.slice.call(g.querySelectorAll('.row'));
      rows.sort(function (a, b) {
        if (idxState.sort === 'lines')
          return (+b.dataset.lines || 0) - (+a.dataset.lines || 0);
        if (idxState.sort === 'name')
          return a.dataset.project.localeCompare(b.dataset.project);
        return (b.dataset.updated || '').localeCompare(a.dataset.updated || '');
      });
      var visCount = 0;
      rows.forEach(function (r) {
        total++;
        var ok = (idxState.vis === 'all' || r.dataset.vis === idxState.vis) &&
          (!idxState.q || r.dataset.search.indexOf(idxState.q) !== -1);
        r.style.display = ok ? '' : 'none';
        if (ok) { visCount++; shown++; r.classList.add('is-in'); }
        g.querySelector('.rows').appendChild(r);
      });
      g.style.display = visCount ? '' : 'none';
      var c = g.querySelector('.group__count');
      if (c) c.textContent = visCount;
    });
    var count = document.getElementById('index-count');
    if (count) count.textContent = shown + ' of ' + total + ' projects';
    var empty = document.getElementById('index-empty');
    if (empty) empty.hidden = shown !== 0;
  }
  var searchInput = document.getElementById('index-search');
  if (searchInput) searchInput.addEventListener('input', function () {
    idxState.q = searchInput.value.trim().toLowerCase(); applyIndexTools();
  });
  document.querySelectorAll('.fchip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      document.querySelectorAll('.fchip').forEach(function (c) {
        c.classList.toggle('is-on', c === chip);
      });
      idxState.vis = chip.dataset.filter; applyIndexTools();
    });
  });
  var sortSel = document.getElementById('index-sort');
  if (sortSel) sortSel.addEventListener('change', function () {
    idxState.sort = sortSel.value; applyIndexTools();
  });
  var resetBtn = document.getElementById('index-reset');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    idxState = { q: '', vis: 'all', sort: 'updated' };
    if (searchInput) searchInput.value = '';
    if (sortSel) sortSel.value = 'updated';
    document.querySelectorAll('.fchip').forEach(function (c) {
      c.classList.toggle('is-on', c.dataset.filter === 'all');
    });
    applyIndexTools();
  });

  /* ---- command palette (Ctrl+K) ---- */
  var palette = document.getElementById('palette');
  var paletteInput = document.getElementById('palette-input');
  var paletteList = document.getElementById('palette-list');
  var paletteIdx = 0, paletteItems = [];
  function renderPalette(q) {
    if (!CURRENT) return;
    q = (q || '').toLowerCase();
    paletteItems = CURRENT.projects.filter(function (p) {
      return !q || (p.name + ' ' + (p.summary || '')).toLowerCase().indexOf(q) !== -1;
    }).slice(0, 9);
    paletteIdx = 0;
    paletteList.innerHTML = paletteItems.map(function (p, i) {
      return '<li class="palette__item' + (i === 0 ? ' is-on' : '') +
        '" data-name="' + esc(p.name) + '"><span>' + esc(DISPLAY_NAME[p.name] || p.name) +
        '</span><small>' + esc(p.primaryLanguage || '') +
        (p.visibility === 'Private' ? ' · Private' : '') + '</small></li>';
    }).join('') || '<li class="palette__none">No matching project</li>';
  }
  function openPalette() {
    if (!palette) return;
    palette.hidden = false;
    document.body.classList.add('no-scroll');
    paletteInput.value = ''; renderPalette('');
    requestAnimationFrame(function () {
      palette.classList.add('is-on'); paletteInput.focus();
    });
  }
  function closePalette() {
    if (!palette || palette.hidden) return;
    palette.classList.remove('is-on');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { palette.hidden = true; }, reduced ? 0 : 200);
  }
  var paletteBtn = document.getElementById('palette-open');
  if (paletteBtn) paletteBtn.addEventListener('click', openPalette);
  if (palette) {
    palette.addEventListener('click', function (e) {
      if (e.target === palette) closePalette();
      var item = e.target.closest('.palette__item');
      if (item) { closePalette(); openProject(item.dataset.name); }
    });
    paletteInput.addEventListener('input', function () {
      renderPalette(paletteInput.value.trim());
    });
    paletteInput.addEventListener('keydown', function (e) {
      var items = paletteList.querySelectorAll('.palette__item');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        paletteIdx = Math.max(0, Math.min(items.length - 1,
          paletteIdx + (e.key === 'ArrowDown' ? 1 : -1)));
        items.forEach(function (el, i) {
          el.classList.toggle('is-on', i === paletteIdx);
        });
      } else if (e.key === 'Enter' && paletteItems[paletteIdx]) {
        closePalette(); openProject(paletteItems[paletteIdx].name);
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      palette && palette.hidden ? openPalette() : closePalette();
    }
  });

  /* ---- flagship tilt + cursor spotlight (pointer only) ---- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest('.flagcard, .fcard');
      document.querySelectorAll('.flagcard,.fcard').forEach(function (c) {
        if (c !== card) c.style.transform = '';
      });
      if (!card) return;
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', (x * 100) + '%');
      card.style.setProperty('--my', (y * 100) + '%');
      if (card.classList.contains('flagcard'))
        card.style.transform = 'perspective(900px) rotateX(' +
          ((0.5 - y) * 5).toFixed(2) + 'deg) rotateY(' +
          ((x - 0.5) * 5).toFixed(2) + 'deg) translateY(-4px)';
    }, { passive: true });
  }

  if (window.SITE_STATS) {
    render(window.SITE_STATS);
    /* Repositories/activity auto-update: pull the freshest data file past
       any CDN cache and re-render if the automation has published newer
       numbers since this page was cached. */
    fetch('data/stats.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (fresh) {
        if (fresh && fresh.generatedAt &&
            fresh.generatedAt > (CURRENT.generatedAt || '')) render(fresh);
      }).catch(function () { /* cached data already rendered */ });
  } else {
    fetch('data/stats.json').then(function (r) { return r.json(); })
      .then(render).catch(function () { /* data file missing — static content still reads fine */ });
  }
})();

/* ---------- hero plate ---------- */
(function(){
  var plate=document.getElementById('pl-plate');
  var toggle=document.getElementById('pl-toggle');
  var btnNight=document.getElementById('pl-btnNight'), btnDay=document.getElementById('pl-btnDay');
  var sceneName=document.getElementById('pl-sceneName'), sceneIdx=document.getElementById('pl-sceneIdx');
  var disc=document.getElementById('pl-disc'), discHatch=document.getElementById('pl-discHatch'),
      discWarm=document.getElementById('pl-discWarm'), shadow=document.getElementById('pl-shadow'),
      rays=document.getElementById('pl-rays'), innerRing=document.getElementById('pl-innerRing'),
      discSunHatch=document.getElementById('pl-discSunHatch'), discOutline=document.getElementById('pl-discOutline'),
      discEdgeGold=document.getElementById('pl-discEdgeGold'), clipCircle=document.getElementById('pl-discClipCircle'), starGroup=document.getElementById('pl-stars'),
      glowDay=document.getElementById('pl-glowDayC'), glowNight=document.getElementById('pl-glowNightC');
  var backGroups=[].slice.call(document.querySelectorAll('#pl-back .pl-scene'));
  var frontGroups=[].slice.call(document.querySelectorAll('#pl-front .pl-scene'));
  var beams=document.querySelectorAll('#pl-beam');
  var lamps=document.querySelectorAll('#pl-lamp');
  var windows=document.querySelectorAll('#pl-windows');

  /* twenty-four tapered rays, built around the disc's base position (210,252) */
  (function(){
    var g=document.getElementById('pl-rays');
    for(var i=0;i<24;i++){
      var a=(i/24)*Math.PI*2, major=(i%6===0);
      var r1=63, r2=major?99:(i%2===0?88:77);
      var cx=210, cy=252;
      var p1=[cx+Math.cos(a-0.03)*r1, cy+Math.sin(a-0.03)*r1];
      var p2=[cx+Math.cos(a+0.03)*r1, cy+Math.sin(a+0.03)*r1];
      var tip=[cx+Math.cos(a)*r2, cy+Math.sin(a)*r2];
      var el=document.createElementNS('http://www.w3.org/2000/svg','path');
      el.setAttribute('d','M'+p1[0].toFixed(2)+' '+p1[1].toFixed(2)+'L'+tip[0].toFixed(2)+' '+tip[1].toFixed(2)+'L'+p2[0].toFixed(2)+' '+p2[1].toFixed(2)+'Z');
      el.setAttribute('class','goldfill');
      if(!major&&i%2) el.setAttribute('opacity','.7');
      g.appendChild(el);
    }
  })();

  var SCENES=[
    {name:'Tide',   x:210, yn:252, yd:176},
    {name:'Strata', x:150, yn:266, yd:186},
    {name:'Beacon', x:158, yn:214, yd:190},
    {name:'Cairo',  x:210, yn:150, yd:138},
    {name:'Ridges', x:210, yn:214, yd:186}
  ];

  /* the plate's own palette: night (p=0) and day (p=1) */
  var NIGHT={ink:'#d8d0bd', ink2:'#6b6250', gold:'#c8a75a', wat:'#8fa4bd', moon:'#8fa4bd', sun:'#e8cf8f', star:'#c6d6e6'};
  var DAY  ={ink:'#3b414d', ink2:'#b3a88e', gold:'#a97f2f', wat:'#6e84a3', moon:'#6e84a3', sun:'#c8a75a', star:'#8fa2b8'};

  function hex2rgb(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];}
  function mix(a,b,t){var A=hex2rgb(a),B=hex2rgb(b);return 'rgb('+Math.round(A[0]+(B[0]-A[0])*t)+','+Math.round(A[1]+(B[1]-A[1])*t)+','+Math.round(A[2]+(B[2]-A[2])*t)+')';}
  function clamp(v){return v<0?0:v>1?1:v}
  function lerp(a,b,t){return a+(b-a)*t}
  function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

  /* stars */
  var STARS=[[70,84,'x'],[104,132,'d'],[140,68,'x'],[176,112,'d'],[238,84,'x'],
             [272,142,'d'],[300,92,'x'],[334,152,'d'],[58,168,'d'],[124,188,'x'],
             [352,196,'d'],[206,58,'x'],[158,146,'d'],[292,182,'x'],[112,100,'d'],
             [322,64,'x'],[64,236,'d'],[356,240,'d']];
  var stars=[];
  STARS.forEach(function(s,i){
    var g=document.createElementNS('http://www.w3.org/2000/svg','g');
    g.setAttribute('data-k',(i%6)/6);
    var el;
    if(s[2]==='x'){
      el=document.createElementNS('http://www.w3.org/2000/svg','path');
      el.setAttribute('d','M'+(s[0]-3.2)+' '+s[1]+'h6.4M'+s[0]+' '+(s[1]-3.2)+'v6.4');
      el.setAttribute('stroke-width','1'); el.setAttribute('stroke','var(--s-star)');
      el.setAttribute('fill','none'); el.setAttribute('stroke-linecap','round');
    }else{
      el=document.createElementNS('http://www.w3.org/2000/svg','circle');
      el.setAttribute('cx',s[0]); el.setAttribute('cy',s[1]); el.setAttribute('r','1.25');
      el.setAttribute('fill','var(--s-star)');
    }
    el.setAttribute('opacity','.75');
    g.appendChild(el); starGroup.appendChild(g); stars.push(g);
  });

  var day=false;            /* mode */
  var P=0;                  /* mode progress 0 night .. 1 day */
  var from=0, to=0;         /* scene indices during a turn */
  var T=0;                  /* turn progress */
  var animMode=null, animTurn=null;

  function palette(p){
    plate.style.setProperty('--s-ink', mix(NIGHT.ink,DAY.ink,p));
    plate.style.setProperty('--s-ink2', mix(NIGHT.ink2,DAY.ink2,p));
    plate.style.setProperty('--s-gold', mix(NIGHT.gold,DAY.gold,p));
    plate.style.setProperty('--s-wat', mix(NIGHT.wat,DAY.wat,p));
    plate.style.setProperty('--s-moon', mix(NIGHT.moon,DAY.moon,p));
    plate.style.setProperty('--s-sun', mix(NIGHT.sun,DAY.sun,p));
    plate.style.setProperty('--s-star', mix(NIGHT.star,DAY.star,p));
  }

  function render(){
    palette(P);
    var a=SCENES[from], b=SCENES[to];
    var x=lerp(a.x,b.x,T);
    var y=lerp(lerp(a.yn,a.yd,P), lerp(b.yn,b.yd,P), T);
    var rise=lerp(0,-76,P);
    /* the disc travels to the new scene's sky, and rises inside the mode */
    disc.setAttribute('transform','translate('+(x-210).toFixed(2)+' '+(y-252).toFixed(2)+')');
    /* clipCircle lives inside the translated disc group: keep it local */
    glowDay.setAttribute('cx',x); glowDay.setAttribute('cy',y);
    glowNight.setAttribute('cx',x); glowNight.setAttribute('cy',y);
    /* crescent shadow: offset in the disc's own coordinates */
    shadow.setAttribute('cx',(210+18+lerp(0,58,P)).toFixed(1));
    shadow.setAttribute('cy','238');
    shadow.setAttribute('opacity',clamp(1-P*1.9).toFixed(3));
    discHatch.setAttribute('opacity',clamp(1-P*1.12).toFixed(3));
    discWarm.setAttribute('opacity',clamp((P-.06)/.72).toFixed(3));
    if(discSunHatch) discSunHatch.setAttribute('opacity',clamp((P-.3)/.6).toFixed(3));
    discOutline.setAttribute('opacity',(0.9-0.5*P).toFixed(3));
    discEdgeGold.setAttribute('opacity',clamp((P-.2)/.8).toFixed(3));
    innerRing.setAttribute('opacity',(clamp((P-.4)/.6)*.45).toFixed(3));
    rays.setAttribute('opacity',clamp((P-.28)/.6).toFixed(3));
    rays.setAttribute('transform','translate('+(x-210).toFixed(2)+' '+(y-252).toFixed(2)+') rotate('+(-8+16*P).toFixed(1)+' 210 252)');
    glowDay.setAttribute('opacity',clamp((P-.1)/.8).toFixed(3));
    glowNight.setAttribute('opacity',clamp(1-P*1.4).toFixed(3));
    /* stars sink and go out */
    for(var j=0;j<stars.length;j++){
      var fade=clamp((.62-P)/.62);
      stars[j].setAttribute('opacity',(.75*fade).toFixed(3));
      stars[j].setAttribute('transform','translate(0 '+(lerp(0,16,P)*(1+(j%3)*.2)).toFixed(1)+')');
    }
    /* scenes dissolve: the old one sinks away, the new one draws in */
    var out=clamp(1-T/.42), inn=clamp((T-.3)/.62);
    backGroups.forEach(function(g,i){
      g.style.opacity = (i===from?out:(i===to?inn:0));
      g.setAttribute('transform','translate(0 '+(i===from?(1-out)*-8:(1-inn)*10).toFixed(2)+')');
    });
    frontGroups.forEach(function(g,i){
      g.style.opacity = (i===from?out:(i===to?inn:0));
      g.setAttribute('transform','translate(0 '+(i===from?(1-out)*-8:(1-inn)*10).toFixed(2)+')');
    });
    /* night-only details */
    var nightF=clamp(1-P*1.6);
    for(var k=0;k<beams.length;k++) beams[k].setAttribute('opacity',(0.6*nightF).toFixed(3));
    for(var l=0;l<lamps.length;l++) lamps[l].setAttribute('opacity',nightF.toFixed(3));
    for(var w=0;w<windows.length;w++) windows[w].setAttribute('opacity',clamp(1-P*1.8).toFixed(3));
  }

  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tweenMode(target){
    var p0=P,t0=performance.now(),dur=reduce?1:900;
    if(animMode)cancelAnimationFrame(animMode);
    function step(now){
      var t=clamp((now-t0)/dur);
      P=lerp(p0,target,ease(t));
      render();
      animMode = t<1 ? requestAnimationFrame(step) : null;
    }
    animMode=requestAnimationFrame(step);
  }

  function tweenTurn(next){
    if(animTurn){cancelAnimationFrame(animTurn);animTurn=null;}
    from=to; T=0;
    to=next;
    var t0=performance.now(),dur=reduce?1:820;
    function step(now){
      var t=clamp((now-t0)/dur);
      T=ease(t);
      render();
      if(t<1){animTurn=requestAnimationFrame(step);}
      else{animTurn=null;from=to;T=0;render();}
    }
    animTurn=requestAnimationFrame(step);
  }


  /* ---------- wiring: the plate is the site's mode control ---------- */
  var root=document.documentElement;
  var toggleEl=document.getElementById('theme-toggle');
  function siteDark(){return root.getAttribute('data-theme')==='dark';}
  function paintMode(){
    day=!siteDark();
    btnNight.setAttribute('aria-pressed',day?'false':'true');
    btnDay.setAttribute('aria-pressed',day?'true':'false');
    if(typeof label==='function')label();
  }
  function applyMode(wantDay){
    var dark=!wantDay;
    if(siteDark()!==dark){
      root.setAttribute('data-theme',dark?'dark':'light');
      try{localStorage.setItem('site-theme',dark?'dark':'light');}catch(e){}
      if(toggleEl)toggleEl.setAttribute('aria-pressed',dark?'true':'false');
      var meta=document.querySelector('meta[name="theme-color"]');
      if(meta)meta.setAttribute('content',dark?'#12100c':'#faf6ee');
    }
    paintMode();
    tweenMode(wantDay?1:0);
  }
  /* the topbar button stays a second way to do the same thing */
  new MutationObserver(function(){
    var d=!siteDark();
    if(d!==day){paintMode();tweenMode(d?1:0);}
  }).observe(root,{attributes:true,attributeFilter:['data-theme']});

  function label(){
    var s=SCENES[to];
    sceneName.textContent=s.name;
    sceneIdx.textContent=(to+1)+' / '+SCENES.length;
    toggle.setAttribute('aria-label','Turn the plate. Showing '+s.name+', '+(day?'day':'night')+'. Next: '+SCENES[(to+1)%SCENES.length].name+'.');
  }
  function turn(){ tweenTurn((to+1)%SCENES.length); label(); }

  toggle.addEventListener('click',turn);
  btnNight.addEventListener('click',function(){applyMode(false);});
  btnDay.addEventListener('click',function(){applyMode(true);});

  /* preview deep link: ?plate=0..4&next=1&t=0.5 */
  var q=new URLSearchParams(location.search);
  var s0=parseInt(q.get('plate')||'0',10);
  if(isNaN(s0)||s0<0||s0>=SCENES.length)s0=0;
  from=to=s0;
  if(q.has('t')){
    var nx=parseInt(q.get('next')||String((s0+1)%SCENES.length),10);
    if(!isNaN(nx)&&nx>=0&&nx<SCENES.length){from=s0;to=nx;T=clamp(parseFloat(q.get('t')));}
  }
  P=siteDark()?0:1;
  paintMode();
  label();
  render();

})();
