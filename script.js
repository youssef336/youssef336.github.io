(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Boot intro: a fake `flutter run`, once per browser session */
  var boot = document.getElementById('boot');
  if (root.classList.contains('booting')) {
    var cmdEl = document.getElementById('boot-cmd');
    var out = document.getElementById('boot-out');
    var cmd = 'flutter run --release -d portfolio';
    var timers = [];
    var finished = false;
    var finish = function () {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      sessionStorage.setItem('booted', '1');
      boot.classList.add('done');
      setTimeout(function () {
        root.classList.add('hero-in');
      }, 180);
      setTimeout(function () {
        root.classList.remove('booting');
      }, 600);
    };
    var line = function (html, cls, at) {
      timers.push(
        setTimeout(function () {
          var p = document.createElement('p');
          if (cls) p.className = cls;
          p.innerHTML = html;
          out.appendChild(p);
        }, at)
      );
    };
    for (var c = 0; c <= cmd.length; c++) {
      (function (n) {
        timers.push(
          setTimeout(function () {
            cmdEl.textContent = cmd.slice(0, n);
          }, n * 28)
        );
      })(c);
    }
    var t0 = cmd.length * 28 + 200;
    line('Launching lib/main.dart on portfolio in release mode...', 'dim', t0);
    line('Running Gradle task \'assembleRelease\'... <span class="boot-bar"><i></i></span>', '', t0 + 300);
    line('✓ Built build/app/youssef-belal.apk (20+ apps, 12 tools)', 'ok', t0 + 1050);
    line('Hello, I\'m Youssef 👋', 'big', t0 + 1350);
    timers.push(setTimeout(finish, t0 + 2200));
    boot.addEventListener('click', finish);
    document.addEventListener('keydown', function onKey() {
      finish();
      document.removeEventListener('keydown', onKey);
    });
  }

  if (!root.classList.contains('booting')) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        root.classList.add('hero-in');
      });
    });
  }

  /* Theme toggle (saved between visits) */
  var themeBtn = document.getElementById('theme-toggle');
  themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
  });

  /* Mobile menu */
  var menuBtn = document.getElementById('menu-toggle');
  var nav = document.getElementById('nav');
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
    }
  });

  /* Header border + reading progress */
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress span');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Active nav link */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
  var sections = links
    .map(function (a) {
      return document.querySelector(a.getAttribute('href'));
    })
    .filter(Boolean);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id);
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
  }

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            var el = en.target;
            el.classList.add('in');
            io.unobserve(el);
            setTimeout(function () {
              el.style.transitionDelay = '';
            }, 1200);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach(function (el, i) {
      // Small stagger for siblings in the same grid.
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(idx, 6) * 60 + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add('in');
    });
  }

  /* Rotating hero word */
  var words = ['live-streaming', 'AI-powered', 'e-commerce', 'real-time', 'pixel-perfect', 'right-to-left'];
  var rot = document.getElementById('rotator');
  var w = 0;
  if (rot && !reduce) {
    setInterval(function () {
      rot.classList.add('out');
      setTimeout(function () {
        w = (w + 1) % words.length;
        rot.textContent = words[w];
        rot.classList.remove('out');
      }, 350);
    }, 2600);
  }

  /* Hot reload on the code card: swaps the stack line and the hero word */
  var reloadBtn = document.getElementById('hot-reload');
  var reloadLog = document.getElementById('reload-log');
  var editor = document.querySelector('.editor');
  var stacks = [
    ['Flutter', 'Riverpod', 'BLoC', 'Firebase', 'Supabase', 'Gemini'],
    ['Dart', 'go_router', 'Dio', 'Hive', 'ML Kit', 'TFLite'],
    ['Clean Arch', 'SOLID', 'Tests', 'CI/CD', 'RTL', 'a11y']
  ];
  var stackIdx = 0;
  var logTimer;
  if (reloadBtn) {
    reloadBtn.addEventListener('click', function () {
      stackIdx = (stackIdx + 1) % stacks.length;
      var strs = editor.querySelectorAll('.code .s');
      // strings 1..6 are the stack list (0 is the location)
      for (var i = 0; i < 6; i++) {
        if (strs[i + 1]) strs[i + 1].textContent = "'" + stacks[stackIdx][i] + "'";
      }
      if (rot) {
        w = (w + 1) % words.length;
        rot.textContent = words[w];
      }
      editor.classList.remove('flash');
      void editor.offsetWidth;
      editor.classList.add('flash');
      var ms = 180 + Math.floor(Math.random() * 220);
      reloadLog.textContent = 'Reloaded 1 of 1 libraries in ' + ms + 'ms.';
      reloadLog.classList.add('show');
      clearTimeout(logTimer);
      logTimer = setTimeout(function () {
        reloadLog.classList.remove('show');
      }, 2200);
    });
  }

  /* Count-up stats */
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var target = +el.dataset.count;
    var suffix = el.dataset.suffix || '';
    var start = performance.now();
    var dur = 1400;
    function tick(now) {
      var t = Math.min((now - start) / dur, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          countUp(en.target);
          co.unobserve(en.target);
        }
      });
    });
    counters.forEach(function (c) {
      co.observe(c);
    });
  }

  /* Cursor spotlight on cards */
  document.addEventListener(
    'pointermove',
    function (e) {
      var card = e.target.closest && e.target.closest('.spot');
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', e.clientX - r.left + 'px');
      card.style.setProperty('--my', e.clientY - r.top + 'px');
    },
    { passive: true }
  );

  /* 3D tilt on the code card */
  var tilt = document.querySelector('.tilt');
  if (tilt && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', function (e) {
      if (window.innerWidth <= 880) return;
      var r = hero.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = 'rotateY(' + (x * 14 - 4) + 'deg) rotateX(' + (-y * 10 + 2) + 'deg)';
    });
    hero.addEventListener('pointerleave', function () {
      tilt.style.transform = '';
    });
  }

  /* Cursor glow that follows the pointer */
  var glow = document.querySelector('.cursor-glow');
  if (glow && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var gx = 0, gy = 0, tx = 0, ty = 0, glowing = false;
    document.addEventListener('pointermove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      if (!glowing) {
        glowing = true;
        gx = tx;
        gy = ty;
        glow.classList.add('on');
        requestAnimationFrame(follow);
      }
    }, { passive: true });
    document.addEventListener('pointerleave', function () {
      glow.classList.remove('on');
    });
    var follow = function () {
      gx += (tx - gx) * 0.15;
      gy += (ty - gy) * 0.15;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      requestAnimationFrame(follow);
    };
  }

  /* Hero particles: a constellation that reaches for the cursor */
  var canvas = document.getElementById('hero-canvas');
  if (canvas && canvas.getContext && !reduce) {
    var ctx = canvas.getContext('2d');
    var heroEl = canvas.parentNode;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = 0, H = 0, pts = [], mouse = { x: -9999, y: -9999 }, running = true;
    var resize = function () {
      var r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(W < 700 ? 40 : 90, (W * H) / 16000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.6 + 0.6
        });
      }
    };
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var was = running;
        running = en[0].isIntersecting;
        if (running && !was) requestAnimationFrame(draw);
      }).observe(heroEl);
    }
    var draw = function () {
      if (!running) return;
      var light = root.dataset.theme === 'light';
      var rgb = light ? '2,132,199' : '19,185,253';
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var dx = mouse.x - p.x, dy = mouse.y - p.y;
        var dm = Math.sqrt(dx * dx + dy * dy);
        if (dm < 180) {
          // gently pulled toward the cursor
          p.vx += (dx / dm) * 0.012;
          p.vy += (dy / dm) * 0.012;
        }
        p.vx *= 0.99;
        p.vy *= 0.99;
        if (Math.abs(p.vx) < 0.05) p.vx += (Math.random() - 0.5) * 0.05;
        if (Math.abs(p.vy) < 0.05) p.vy += (Math.random() - 0.5) * 0.05;
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + rgb + ',0.7)';
        ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j];
          var ex = p.x - q.x, ey = p.y - q.y;
          var d = ex * ex + ey * ey;
          if (d < 12000) {
            ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.18 * (1 - d / 12000)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        if (dm < 160) {
          ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.45 * (1 - dm / 160)).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* Project filters */
  var chips = document.querySelectorAll('[data-filter]');
  var items = document.querySelectorAll('.projects [data-tags]');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) {
        c.classList.toggle('is-active', c === chip);
      });
      items.forEach(function (it) {
        var show = f === 'all' || it.dataset.tags.split(' ').indexOf(f) !== -1;
        it.classList.toggle('is-hidden', !show);
        if (show) it.classList.add('in');
      });
    });
  });

  /* Copy buttons + toast */
  var toast = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 1800);
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      document.body.removeChild(ta);
    }
    return Promise.resolve();
  }
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      copy(btn.dataset.copy).then(function () {
        btn.classList.add('copied');
        setTimeout(function () {
          btn.classList.remove('copied');
        }, 1600);
        showToast('Copied: ' + btn.dataset.copy);
      });
    });
  });

  /* Command palette (⌘K / Ctrl K) */
  var palette = document.getElementById('palette');
  var input = document.getElementById('palette-input');
  var list = document.getElementById('palette-list');
  var entries = [
    { label: 'Selected work', hint: '#01', go: '#work' },
    { label: 'Experience', hint: '#02', go: '#experience' },
    { label: 'Open-source tools', hint: '#03', go: '#open-source' },
    { label: 'Skills & education', hint: '#04', go: '#skills' },
    { label: 'Learning roadmaps', hint: '#05', go: '#roadmaps' },
    { label: 'Contact', hint: '#06', go: '#contact' },
    { label: 'Download CV', hint: 'pdf', href: 'cv/Youssef_Belal_CV.pdf' },
    { label: 'GitHub', hint: 'youssef336', href: 'https://github.com/youssef336' },
    { label: 'LinkedIn', hint: 'profile', href: 'https://www.linkedin.com/in/youssef-belal-509385294/' },
    { label: 'Copy email', hint: 'mail', copy: 'youssefbelal2004@gmail.com' },
    { label: 'Toggle theme', hint: 'light/dark', run: function () { themeBtn.click(); } },
    { label: 'All roadmaps', hint: 'page', href: 'roadmaps/' }
  ];
  var shown = entries;
  var sel = 0;

  function render() {
    var q = input.value.trim().toLowerCase();
    shown = entries.filter(function (e) {
      return !q || (e.label + ' ' + e.hint).toLowerCase().indexOf(q) !== -1;
    });
    if (sel >= shown.length) sel = 0;
    list.innerHTML = '';
    shown.forEach(function (e, i) {
      var li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === sel));
      var span = document.createElement('span');
      span.textContent = e.label;
      var small = document.createElement('small');
      small.textContent = e.hint;
      li.appendChild(span);
      li.appendChild(small);
      li.addEventListener('click', function () {
        choose(e);
      });
      li.addEventListener('mousemove', function () {
        if (sel !== i) {
          sel = i;
          mark();
        }
      });
      list.appendChild(li);
    });
  }
  function mark() {
    Array.prototype.forEach.call(list.children, function (li, i) {
      li.setAttribute('aria-selected', String(i === sel));
      if (i === sel) li.scrollIntoView({ block: 'nearest' });
    });
  }
  function openPalette() {
    palette.hidden = false;
    input.value = '';
    sel = 0;
    render();
    input.focus();
  }
  function closePalette() {
    palette.hidden = true;
  }
  function choose(e) {
    closePalette();
    if (e.go) {
      document.querySelector(e.go).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', e.go);
    } else if (e.href) {
      window.location.href = e.href;
    } else if (e.copy) {
      copy(e.copy).then(function () {
        showToast('Copied: ' + e.copy);
      });
    } else if (e.run) {
      e.run();
    }
  }
  document.querySelectorAll('[data-open-palette]').forEach(function (b) {
    b.addEventListener('click', openPalette);
  });
  document.querySelectorAll('[data-close-palette]').forEach(function (b) {
    b.addEventListener('click', closePalette);
  });
  input.addEventListener('input', function () {
    sel = 0;
    render();
  });
  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (palette.hidden) openPalette();
      else closePalette();
      return;
    }
    if (palette.hidden) return;
    if (e.key === 'Escape') {
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      sel = (sel + 1) % Math.max(shown.length, 1);
      mark();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      sel = (sel - 1 + shown.length) % Math.max(shown.length, 1);
      mark();
    } else if (e.key === 'Enter' && shown[sel]) {
      e.preventDefault();
      choose(shown[sel]);
    }
  });

  /* Show Ctrl instead of ⌘ outside Apple devices */
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    document.querySelectorAll('.kbd-btn kbd').forEach(function (k) {
      k.textContent = 'Ctrl K';
    });
  }

  /* ═════════ Motion pack ═════════ */
  var fine = window.matchMedia('(pointer: fine)').matches;

  /* External links open in a new tab */
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* Whole cards are clickable: they open their main link */
  document.querySelectorAll('.project, .app, .tool').forEach(function (card) {
    var main = card.querySelector('h3 a') || card.querySelector('.links a:not(.apk)');
    if (main) card.dataset.href = main.href;
  });
  document.addEventListener('click', function (e) {
    var card = e.target.closest('[data-href]');
    if (!card || e.target.closest('a, button')) return;
    if (window.getSelection && String(window.getSelection()).length) return;
    window.open(card.dataset.href, '_blank', 'noopener');
  });

  /* Ink ripple, like Flutter's InkWell */
  if (!reduce) {
    document.addEventListener('pointerdown', function (e) {
      var host = e.target.closest('.btn, .chip, .cmd, .icon-btn, .dock a, [data-href], .roadmap');
      if (!host) return;
      var r = host.getBoundingClientRect();
      var size = Math.max(r.width, r.height) * 2.2;
      var ink = document.createElement('span');
      ink.className = 'ink';
      ink.style.width = ink.style.height = size + 'px';
      ink.style.left = e.clientX - r.left - size / 2 + 'px';
      ink.style.top = e.clientY - r.top - size / 2 + 'px';
      host.appendChild(ink);
      setTimeout(function () {
        ink.remove();
      }, 700);
    });
  }

  /* Small haptic tick on supported phones */
  function buzz() {
    if (navigator.vibrate && !fine) navigator.vibrate(8);
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('.dock a, [data-copy], .chip, #hot-reload')) buzz();
  });

  /* Mobile dock: active tab follows the section, hides while scrolling down fast */
  var dock = document.getElementById('dock');
  if (dock) {
    var dockLinks = Array.prototype.slice.call(dock.querySelectorAll('a'));
    var dockTargets = dockLinks.map(function (a) {
      return a.getAttribute('href') === '#top'
        ? document.querySelector('.hero')
        : document.querySelector(a.getAttribute('href'));
    });
    var lastDockY = window.scrollY;
    var setDock = function () {
      var mid = window.innerHeight * 0.45;
      var current = 0;
      dockTargets.forEach(function (t, i) {
        if (t && t.getBoundingClientRect().top <= mid) current = i;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = dockLinks.length - 1;
      }
      dockLinks.forEach(function (a, i) {
        a.classList.toggle('on', i === current);
      });
      var y = window.scrollY;
      if (y > lastDockY + 12 && y > 400) dock.classList.add('away');
      else if (y < lastDockY - 6) dock.classList.remove('away');
      lastDockY = y;
    };
    window.addEventListener('scroll', setDock, { passive: true });
    setDock();
  }

  /* Custom cursor: dot + lagging ring that grows and shows a label */
  var cursor = document.querySelector('.cursor');
  if (cursor && fine && !reduce) {
    root.classList.add('has-cursor');
    var dot = cursor.querySelector('.cursor-dot');
    var ring = cursor.querySelector('.cursor-ring');
    var label = cursor.querySelector('.cursor-label');
    var cx = -100, cy = -100, rx = -100, ry = -100;
    document.addEventListener('pointermove', function (e) {
      cx = e.clientX;
      cy = e.clientY;
      dot.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';
      cursor.classList.remove('is-hidden');
      var t = e.target.closest ? e.target : null;
      var lab = t && t.closest('[data-cursor]');
      var inner = t && t.closest('a, button, input, .chip');
      // A plain link inside a labelled card keeps the small link ring.
      if (lab && !(inner && lab.contains(inner) && inner !== lab)) {
        label.textContent = lab.dataset.cursor;
        cursor.classList.add('is-label');
        cursor.classList.remove('is-link');
      } else {
        cursor.classList.remove('is-label');
        cursor.classList.toggle('is-link', !!inner);
      }
    }, { passive: true });
    document.addEventListener('pointerdown', function () { cursor.classList.add('is-down'); });
    document.addEventListener('pointerup', function () { cursor.classList.remove('is-down'); });
    document.documentElement.addEventListener('pointerleave', function () {
      cursor.classList.add('is-hidden');
    });
    (function loop() {
      rx += (cx - rx) * 0.18;
      ry += (cy - ry) * 0.18;
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(loop);
    })();
  }

  /* Magnetic buttons */
  if (fine && !reduce) {
    document.querySelectorAll('.magnetic, .header-actions .icon-btn, .socials a').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - (r.left + r.width / 2);
        var y = e.clientY - (r.top + r.height / 2);
        el.classList.add('magnetic', 'pulling');
        el.style.transform = 'translate(' + x * 0.3 + 'px,' + y * 0.4 + 'px)';
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('pulling');
        el.style.transform = '';
      });
    });
  }

  /* Scramble text on hover */
  var GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  function scramble(el) {
    if (el._scr) return;
    var final = el.dataset.text || (el.dataset.text = el.textContent);
    var frame = 0;
    var total = Math.min(28, 10 + final.length);
    el._scr = true;
    (function step() {
      var out = '';
      for (var i = 0; i < final.length; i++) {
        var settle = (i / final.length) * total;
        if (final[i] === ' ' || frame >= settle) out += final[i];
        else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (frame++ < total) requestAnimationFrame(step);
      else {
        el.textContent = final;
        el._scr = false;
      }
    })();
  }
  if (!reduce && fine) {
    document.querySelectorAll('[data-scramble]').forEach(function (el) {
      var host = el.closest('.card') || el;
      host.addEventListener('pointerenter', function () {
        scramble(el);
      });
    });
  }

  /* Manifesto: split into words that light up with scroll */
  var man = document.getElementById('manifesto');
  if (man) {
    var hl = ['60', 'fps,', 'fast,', 'Arabic', 'right,', "don't", 'crash.'];
    var wordsM = man.textContent.trim().split(/\s+/);
    man.innerHTML = '';
    var spans = wordsM.map(function (wd) {
      var sp = document.createElement('span');
      sp.className = 'mw' + (hl.indexOf(wd) !== -1 ? ' hl' : '');
      sp.textContent = wd;
      man.appendChild(sp);
      man.appendChild(document.createTextNode(' '));
      return sp;
    });
    var paint = function () {
      var r = man.getBoundingClientRect();
      var vh = window.innerHeight;
      // 0 when the text top reaches 85% of the screen, 1 when its bottom reaches 45%
      var p = (vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.45 + r.height);
      p = Math.max(0, Math.min(1, p));
      var lit = Math.round(p * spans.length);
      for (var i = 0; i < spans.length; i++) spans[i].classList.toggle('lit', i < lit);
    };
    if (reduce) spans.forEach(function (sp) { sp.classList.add('lit'); });
    else {
      window.addEventListener('scroll', paint, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    }
  }

  /* Marquee: speeds up and leans with scroll velocity */
  var track = document.querySelector('.marquee-track');
  if (track && !reduce) {
    track.classList.add('driven');
    var off = 0, lastY = window.scrollY, vel = 0, half = 0;
    var measure = function () {
      half = track.scrollWidth / 2;
    };
    measure();
    window.addEventListener('resize', measure);
    (function run() {
      var y = window.scrollY;
      var dy = y - lastY;
      lastY = y;
      vel += (dy - vel) * 0.1;
      off -= 0.6 + Math.min(Math.abs(vel) * 0.6, 18);
      if (half && -off >= half) off += half;
      var skew = Math.max(-10, Math.min(10, vel * 0.25));
      track.style.transform = 'translateX(' + off + 'px) skewX(' + -skew + 'deg)';
      requestAnimationFrame(run);
    })();
  }

  /* 3D tilt on project cards */
  if (fine && !reduce) {
    document.querySelectorAll('.projects .card, .flagship').forEach(function (card) {
      var max = card.classList.contains('flagship') ? 3 : 7;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'transform 0.1s linear, border-color 0.3s';
        card.style.transform =
          'perspective(900px) rotateX(' + (-y * max) + 'deg) rotateY(' + (x * max) + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () {
        card.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.3s';
        card.style.transform = '';
      });
    });
  }
})();
