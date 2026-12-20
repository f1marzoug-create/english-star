/* English Star — core: state, speech, sound, focus navigation, path, songs, parents */
(function () {
  'use strict';
  var ART = window.ART, DATA = window.DATA;
  var main = document.getElementById('main');
  var barTitle = document.getElementById('bar-title');
  var btnBack = document.getElementById('btn-back');
  var burstEl = document.getElementById('burst');
  var streakNum = document.getElementById('streak-num');
  var xpNum = document.getElementById('xp-num');

  /* ---------------- state ---------------- */
  var KEY = 'enstar_v2';
  var S = {
    xp: 0, streak: 0, lastDay: '', lessons: {}, words: {},
    seenIntro: false, hintAr: true, slow: true, sound: true, mic: false
  };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { var o = JSON.parse(raw); for (var k in S) if (o[k] !== undefined) S[k] = o[k]; }
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function touchStreak() {
    var today = dayKey(new Date());
    if (S.lastDay === today) return S.streak;
    var y = new Date(); y.setDate(y.getDate() - 1);
    S.streak = (S.lastDay === dayKey(y)) ? S.streak + 1 : 1;
    S.lastDay = today;
    save();
    return S.streak;
  }
  function addXP(n) { S.xp += n; save(); paintStats(); return S.xp; }
  function levelInfo() {
    var per = 60;
    var lvl = Math.floor(S.xp / per) + 1;
    return { level: lvl, inLevel: S.xp % per, need: per, pct: Math.round(((S.xp % per) / per) * 100) };
  }
  function paintStats() {
    if (streakNum) streakNum.textContent = String(S.streak);
    if (xpNum) xpNum.textContent = String(S.xp);
  }
  paintStats();

  /* ---------------- tv detection ---------------- */
  function detectTV() {
    var ua = navigator.userAgent || '';
    if (/Android ?TV|Google ?TV|SMART-?TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|NetCast/i.test(ua)) return true;
    var w = window.innerWidth, h = window.innerHeight;
    if (w >= 960 && w / h >= 1.45 && window.matchMedia('(hover: none)').matches) return true;
    if (w >= 1100 && !('ontouchstart' in window)) return true;
    return false;
  }
  function applyMode() { document.body.classList.toggle('tv', detectTV()); }
  applyMode();
  window.addEventListener('resize', applyMode);
  window.addEventListener('orientationchange', applyMode);
  function isTV() { return document.body.classList.contains('tv'); }

  /* ---------------- sounds ---------------- */
  var actx = null;
  function ac() {
    if (!actx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { actx = new C(); } catch (e) { return null; }
    }
    if (actx.state === 'suspended') { try { actx.resume(); } catch (e) {} }
    return actx;
  }
  function tone(freq, start, dur, type, gain) {
    var a = ac();
    if (!a || !S.sound) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    var t0 = a.currentTime + (start || 0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.16, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function sfxGood() { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.085, 0.3, 'triangle', 0.14); }); }
  function sfxSoft() { tone(660, 0, 0.12, 'sine', 0.09); }
  function sfxWrong() { tone(300, 0, 0.16, 'sine', 0.09); tone(240, 0.13, 0.22, 'sine', 0.08); }
  function sfxTap() { tone(880, 0, 0.06, 'square', 0.05); }
  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) { tone(f, i * 0.1, 0.35, 'triangle', 0.13); });
    setTimeout(function () { [783.99, 1046.5, 1318.5].forEach(function (f, i) { tone(f, i * 0.08, 0.4, 'sine', 0.11); }); }, 520);
  }

  /* ---------------- speech ---------------- */
  var Speak = {
    en: null, ar: null, tried: 0,
    init: function () {
      if (!('speechSynthesis' in window)) return;
      this.pick();
      var self = this;
      window.speechSynthesis.onvoiceschanged = function () { self.pick(); };
      setTimeout(function () { self.pick(); }, 600);
      setTimeout(function () { self.pick(); }, 1800);
    },
    pick: function () {
      if (!('speechSynthesis' in window)) return;
      var vs = window.speechSynthesis.getVoices() || [];
      if (!vs.length) return;
      var en = null, ar = null;
      var prefer = ['Google US English', 'Samantha', 'Microsoft Aria', 'Microsoft Zira', 'Google UK English Female', 'Karen', 'Moira'];
      for (var p = 0; p < prefer.length && !en; p++) {
        for (var i = 0; i < vs.length; i++) if (vs[i].name.indexOf(prefer[p]) >= 0) { en = vs[i]; break; }
      }
      if (!en) for (var j = 0; j < vs.length; j++) { var l = (vs[j].lang || '').toLowerCase(); if (l.indexOf('en-us') === 0 || l.indexOf('en_us') === 0) { en = vs[j]; break; } }
      if (!en) for (var k = 0; k < vs.length; k++) if ((vs[k].lang || '').toLowerCase().indexOf('en') === 0) { en = vs[k]; break; }
      for (var m = 0; m < vs.length; m++) { var la = (vs[m].lang || '').toLowerCase(); if (la.indexOf('ar') === 0) { ar = vs[m]; if (la.indexOf('ar-ma') === 0 || la.indexOf('ar-sa') === 0) break; } }
      this.en = en; this.ar = ar;
    },
    stop: function () { if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch (e) {} } },
    say: function (text, opts) {
      opts = opts || {};
      if (!('speechSynthesis' in window)) { warnNoVoice(); return; }
      if (!this.en && !this.ar) this.pick();
      var u = new SpeechSynthesisUtterance(text);
      var lang = opts.lang || 'en';
      var v = lang === 'ar' ? this.ar : this.en;
      if (v) u.voice = v;
      u.lang = v ? v.lang : (lang === 'ar' ? 'ar-SA' : 'en-US');
      u.rate = opts.rate || (lang === 'ar' ? 0.85 : (S.slow ? 0.78 : 0.95));
      u.pitch = opts.pitch || 1.05;
      u.volume = 1;
      if (opts.onend) u.onend = opts.onend;
      try { window.speechSynthesis.speak(u); this.tried++; if (!v && this.tried > 1) warnNoVoice(); } catch (e) { warnNoVoice(); }
    },
    saySeq: function (text, opts) {
      this.stop();
      var self = this;
      setTimeout(function () { self.say(text, opts); }, 60);
    }
  };
  Speak.init();
  window.Speak = Speak;

  var interacted = false;
  document.addEventListener('click', function () { interacted = true; }, { once: true });
  var voiceBannerTimer = null;
  function voiceBanner() {
    if (document.getElementById('voice-warn')) return;
    var b = el('div', 'instr warn');
    b.id = 'voice-warn';
    b.innerHTML = icon('i-speaker') + '<span>ما كاينش صوت إنجليزي فهاد الجهاز. إلا كنت فالتلفاز، حل التطبيق فالتليفون، ولا فعّل Google Text-to-Speech من الإعدادات.</span>' + '<b class="warn-x" aria-hidden="true">×</b>';
    b.setAttribute('role', 'status');
    b.addEventListener('click', function () { clearTimeout(voiceBannerTimer); b.remove(); });
    var m = document.getElementById('main');
    if (m) m.insertBefore(b, m.firstChild);
    clearTimeout(voiceBannerTimer);
    voiceBannerTimer = setTimeout(function () { if (b.parentNode) b.remove(); }, 9000);
  }
  function clearVoiceBanner() { var b = document.getElementById('voice-warn'); if (b) b.remove(); }
  function checkVoice() {
    if (!('speechSynthesis' in window)) { voiceBanner(); return; }
    var vs = window.speechSynthesis.getVoices() || [];
    if (vs.length && !Speak.en && !Speak.ar) Speak.pick();
    if (Speak.en || Speak.ar) { clearVoiceBanner(); return; }
    if (interacted) voiceBanner();
  }
  setInterval(function () { if (interacted) checkVoice(); }, 2500);
  var warned = false;
  function warnNoVoice() { if (warned) return; warned = true; toast('ما لقيتش صوت فهاد الجهاز. فعّل Google Text-to-Speech فالإعدادات.'); }

  /* ---------------- helpers ---------------- */
  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html !== undefined) d.innerHTML = html; return d; }
  function btn(cls, html, label) { var b = el('button', cls + ' focusable', html); b.type = 'button'; if (label) b.setAttribute('aria-label', label); return b; }
  function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function art(kind) { return ART[kind] || ART.star; }
  function toast(msg) {
    var t = el('div', 'toast', msg);
    var warn = document.getElementById('voice-warn');
    var top = 62;
    if (warn) { var r = warn.getBoundingClientRect(); top = Math.max(62, Math.round(r.bottom + 8)); }
    t.style.top = 'calc(env(safe-area-inset-top) + ' + top + 'px)';
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3600);
  }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* item illustration: picture, colour swatch or dots */
  function itemVisual(it, cls) {
    if (it.color) return '<span class="swatch ' + (cls || '') + '" style="background:' + it.color + '"></span>';
    if (it.num) return '<span class="numeral ' + (cls || '') + '">' + it.num + '</span><span class="dots">' + new Array(it.num + 1).join('<i></i>') + '</span>';
    if (it.letter) return '<span class="letter-tile">' + it.letter + '</span>';
    return art(it.art);
  }
  function itemLabel(it) { return it.letter ? it.letter + ' · ' + it.en : it.en; }

  /* ---------------- burst ---------------- */
  function starBurst() {
    burstEl.innerHTML = '';
    burstEl.classList.remove('hidden');
    burstEl.appendChild(el('div', 'star-pop', ART.star));
    var cols = ['#ffb703', '#fb8500', '#4faa5c', '#4a90d9', '#8e4fb5', '#e0473d'];
    for (var i = 0; i < 18; i++) {
      var c = el('i', 'confetti');
      c.style.background = cols[i % cols.length];
      c.style.setProperty('--dx', (Math.random() * 340 - 170) + 'px');
      c.style.setProperty('--dy', (Math.random() * 300 + 90) + 'px');
      c.style.animationDelay = (Math.random() * 0.18) + 's';
      burstEl.appendChild(c);
    }
    setTimeout(function () { burstEl.classList.add('hidden'); burstEl.innerHTML = ''; }, 1250);
  }
  function confettiRain(host) {
    var wrap = el('div', 'confetti-rain');
    var cols = ['#ffb703', '#fb8500', '#4faa5c', '#4a90d9', '#8e4fb5', '#e0473d', '#e88fb4'];
    for (var i = 0; i < 40; i++) {
      var c = el('i', 'confetti');
      c.style.background = cols[i % cols.length];
      c.style.left = (Math.random() * 100) + '%';
      c.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
      c.style.setProperty('--dy', (60 + Math.random() * 40) + 'vh');
      c.style.animationDuration = (1.2 + Math.random() * 1.2) + 's';
      c.style.animationDelay = (Math.random() * 0.6) + 's';
      wrap.appendChild(c);
    }
    host.appendChild(wrap);
    setTimeout(function () { wrap.remove(); }, 3200);
  }

  /* ---------------- navigation ---------------- */
  var stack = [];
  function setTitle(t) { barTitle.textContent = t; }
  function render(builder, title, opts) {
    opts = opts || {};
    Speak.stop();
    main.innerHTML = '';
    builder({ main: main, el: el, btn: btn, icon: icon, art: art, visual: itemVisual });
    setTitle(title || 'English Star');
    btnBack.style.visibility = (stack.length <= 1 && !opts.rootBack) ? 'hidden' : 'visible';
    window.scrollTo(0, 0);
    var first = main.querySelector('.focusable');
    if (isTV() && first && opts.focus !== false) setTimeout(function () { first.focus(); }, 60);
  }
  function go(name, arg, opts) { stack.push({ name: name, arg: arg }); route(name, arg); }
  function back() {
    Speak.stop();
    if (window.Lesson && window.Lesson.active) { window.Lesson.exit(); return; }
    stack.pop();
    var prev = stack[stack.length - 1];
    if (!prev) { stack = [{ name: 'path' }]; route('path'); return; }
    route(prev.name, prev.arg);
  }
  function reset(name) { stack = []; go(name); }
  btnBack.addEventListener('click', back);
  window.SCREENS = {};
  function route(name, arg) {
    var f = window.SCREENS[name];
    if (!f) { name = 'path'; f = window.SCREENS.path; }
    f(arg);
  }
  window.nav = { go: go, back: back, reset: reset, render: render, stack: function () { return stack; }, isTV: isTV };

  /* ---------------- D-pad / keyboard ---------------- */
  function focusables() {
    var list = Array.prototype.slice.call(document.querySelectorAll('#main .focusable, #app .topbar .focusable'));
    return list.filter(function (e) {
      var r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden' && !e.disabled;
    });
  }
  function navDir(dir) {
    var els = focusables();
    if (!els.length) return;
    var cur = document.activeElement;
    if (!cur || els.indexOf(cur) < 0) { els[0].focus(); return; }
    var cr = cur.getBoundingClientRect();
    var ccx = cr.left + cr.width / 2, ccy = cr.top + cr.height / 2;
    var best = null, bestScore = Infinity;
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e === cur) continue;
      var r = e.getBoundingClientRect();
      var dx = (r.left + r.width / 2) - ccx, dy = (r.top + r.height / 2) - ccy;
      var primary = 0, secondary = 0;
      if (dir === 'ArrowDown') { if (dy < 12) continue; primary = dy; secondary = Math.abs(dx); }
      else if (dir === 'ArrowUp') { if (dy > -12) continue; primary = -dy; secondary = Math.abs(dx); }
      else if (dir === 'ArrowRight') { if (dx < 12) continue; primary = dx; secondary = Math.abs(dy); }
      else if (dir === 'ArrowLeft') { if (dx > -12) continue; primary = -dx; secondary = Math.abs(dy); }
      var score = primary + secondary * 0.75;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  }
  document.addEventListener('keydown', function (ev) {
    var k = ev.key;
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') { navDir(k); ev.preventDefault(); return; }
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || ev.keyCode === 4 || ev.keyCode === 461) { back(); ev.preventDefault(); return; }
    if (k === 'Enter' || k === ' ' || k === 'Select') {
      var a = document.activeElement;
      if (a && a.classList && a.classList.contains('focusable')) { a.click(); ev.preventDefault(); }
    }
  });

  /* ---------------- unlock logic ---------------- */
  function lessonDone(id) { return !!S.lessons[id]; }
  function unlockedIndex(i) {
    if (i === 0) return true;
    var prev = DATA.LESSONS[i - 1];
    return lessonDone(prev.id);
  }
  function nextLesson() {
    for (var i = 0; i < DATA.LESSONS.length; i++) if (!lessonDone(DATA.LESSONS[i].id)) return DATA.LESSONS[i];
    return null;
  }
  window.Progress = {
    state: S, save: save, done: lessonDone, unlocked: unlockedIndex, next: nextLesson,
    addXP: addXP, touchStreak: touchStreak, level: levelInfo, paint: paintStats
  };

  /* ---------------- screen: intro ---------------- */
  window.SCREENS.intro = function () {
    render(function (c) {
      var wrap = el('div', 'center');
      wrap.appendChild(el('div', 'mascot-big', ART.mascot));
      wrap.appendChild(el('h1', 'hero', 'English Star'));
      wrap.appendChild(el('p', 'hero-sub', 'نتعلم الإنجليزية باللعب والسمع'));
      var b = btn('btn-primary', 'يلا نبداو');
      b.addEventListener('click', function () {
        S.seenIntro = true; save(); sfxTap();
        Speak.say('Welcome! Let us learn English.', { rate: 0.85 });
        reset('path');
      });
      wrap.appendChild(b);
      c.main.appendChild(wrap);
    }, 'English Star');
  };

  /* ---------------- screen: path ---------------- */
  window.SCREENS.path = function () {
    render(function (c) {
      var lvl = levelInfo();
      var doneCount = Object.keys(S.lessons).length;
      var hero = el('div', 'hero-strip');
      hero.innerHTML =
        '<div class="mascot-mid">' + ART.mascot + '</div>' +
        '<div class="hero-txt">' +
          '<div class="hero-line"><b>' + doneCount + '</b> من <b>' + DATA.LESSONS.length + '</b> دروس</div>' +
          '<div class="level-bar"><i style="width:' + lvl.pct + '%"></i></div>' +
          '<div class="hero-sub-line">المستوى ' + lvl.level + ' · ' + lvl.inLevel + '/' + lvl.need + ' نقطة</div>' +
        '</div>';
      c.main.appendChild(hero);

      var nxt = nextLesson();
      var nextNodeEl = null;
      var chaptersWrap = el('div', 'chapters');
      c.main.appendChild(chaptersWrap);
      DATA.CHAPTERS.forEach(function (ch) {
        var lessons = DATA.LESSONS.filter(function (l) { return l.chapter === ch.id; });
        var done = lessons.filter(function (l) { return lessonDone(l.id); }).length;
        var sec = el('section', 'chapter');
        var head = el('div', 'chapter-head');
        head.style.setProperty('--c', ch.color);
        head.innerHTML = '<span class="ch-icon">' + art(ch.art) + '</span>' +
          '<span class="ch-txt"><b>' + ch.ar + '</b><span>' + ch.en + '</span></span>' +
          '<span class="ch-prog">' + done + '/' + lessons.length + '</span>';
        sec.appendChild(head);

        var trail = el('div', 'trail');
        lessons.forEach(function (l, i) {
          var isDone = lessonDone(l.id);
          var isNext = nxt && nxt.id === l.id;
          var isLocked = !isDone && !unlockedIndex(l.index);
          var node = btn('node' + (isDone ? ' done' : '') + (isNext ? ' next' : '') + (isLocked ? ' locked' : ''), '', l.ar);
          node.style.setProperty('--c', ch.color);
          node.style.transform = 'translateY(' + (i % 2 ? 10 : -6) + 'px)';
          var stars = S.lessons[l.id] || 0;
          var starRow = '';
          if (isDone) {
            starRow = '<span class="node-stars">';
            for (var si = 0; si < 3; si++) starRow += '<i class="' + (si < stars ? 'on' : '') + '">' + icon('i-star') + '</i>';
            starRow += '</span>';
          }
          node.innerHTML = '<span class="node-inner">' +
            (isLocked ? icon('i-lock') : (isDone ? icon('i-check') : icon('i-play'))) +
            '</span><span class="node-label">' + l.ar + '</span>' + starRow;
          if (isNext) nextNodeEl = node;
          if (isLocked) {
            node.addEventListener('click', function () { sfxSoft(); toast('كمّل الدرس اللي قبل باش يتحل'); });
          } else {
            node.addEventListener('click', function () { sfxTap(); go('lesson', l.id); });
          }
          trail.appendChild(node);
        });
        sec.appendChild(trail);
        chaptersWrap.appendChild(sec);
      });

      var foot = el('div', 'foot-row');
      var songsBtn = btn('foot-btn', icon('i-music') + '<span>الأناشيد</span>', 'الأناشيد');
      songsBtn.addEventListener('click', function () { sfxTap(); go('songs'); });
      var parentsBtn = btn('foot-btn', icon('i-parents') + '<span>للوالدين</span>', 'للوالدين');
      parentsBtn.addEventListener('click', function () { sfxTap(); go('parentsLock'); });
      foot.appendChild(songsBtn); foot.appendChild(parentsBtn);
      c.main.appendChild(foot);
      if (nextNodeEl) setTimeout(function () { nextNodeEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 120);
    }, 'English Star', { rootBack: true });
    paintStats();
  };

  /* ---------------- screen: songs ---------------- */
  window.SCREENS.songs = function () {
    render(function (c) {
      var g = el('div', 'grid');
      DATA.SONGS.forEach(function (s) {
        var b = btn('card', '', s.title);
        b.innerHTML = art(s.art) + '<span class="en">' + s.title + '</span><span class="ar">' + s.ar + '</span>';
        b.addEventListener('click', function () { sfxTap(); go('song', s.id); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, 'الأناشيد');
  };

  var songToken = 0;
  window.SCREENS.song = function (id) {
    var song = DATA.SONGS.filter(function (s) { return s.id === id; })[0] || DATA.SONGS[0];
    render(function (c) {
      var lines = el('div', 'song-lines');
      var nodes = [];
      song.lines.forEach(function (line, i) {
        var b = btn('song-line', line, line);
        b.addEventListener('click', function () { songToken++; highlight(i); Speak.saySeq(line, { rate: 0.82 }); });
        nodes.push(b); lines.appendChild(b);
      });
      c.main.appendChild(lines);
      var row = el('div', 'navrow');
      var play = btn('btn-primary', 'سمع الأغنية');
      play.style.fontSize = '1em'; play.style.padding = '14px 26px';
      var stop = btn('btn-ghost', 'وقف');
      row.appendChild(play); row.appendChild(stop);
      c.main.appendChild(row);
      function highlight(i) {
        nodes.forEach(function (n, j) { n.classList.toggle('active', j === i); });
        if (nodes[i]) nodes[i].scrollIntoView({ block: 'nearest' });
      }
      function playAll() {
        var my = ++songToken, i = 0;
        function step() {
          if (my !== songToken) return;
          if (i >= song.lines.length) { highlight(-1); addXP(3); return; }
          highlight(i);
          Speak.stop();
          setTimeout(function () {
            if (my !== songToken) return;
            Speak.say(song.lines[i], { rate: 0.8, onend: function () { i++; setTimeout(step, 220); } });
          }, 50);
        }
        step();
      }
      play.addEventListener('click', function () { sfxTap(); playAll(); });
      stop.addEventListener('click', function () { songToken++; Speak.stop(); highlight(-1); });
    }, song.ar);
  };

  /* ---------------- parents ---------------- */
  window.SCREENS.parentsLock = function () {
    render(function (c) {
      var wrap = el('div', 'center');
      wrap.innerHTML = '<div class="hero-art">' + icon('i-lock') + '</div>' +
        '<p class="hero-sub">هاد القسم للوالدين.<br>ضغط على الزر و بقّى ضاغط 3 ثواني.</p>';
      var hold = btn('hold-btn', 'ضغط و بقّى ضاغط');
      hold.style.minWidth = '60%';
      var fill = el('span', 'fill');
      hold.appendChild(fill);
      wrap.appendChild(hold);
      var qBox = el('div', 'panel hidden');
      qBox.style.width = '100%'; qBox.style.maxWidth = '420px';
      qBox.innerHTML = '<h2>سؤال للوالدين</h2><div class="note" id="qtext"></div><div class="pin-pad" id="pad"></div>';
      wrap.appendChild(qBox);
      c.main.appendChild(wrap);
      var timer = null, t0 = 0;
      function startHold() {
        if (timer) return;
        t0 = Date.now(); fill.style.width = '0%';
        timer = setInterval(function () {
          var p = Math.min(1, (Date.now() - t0) / 3000);
          fill.style.width = (p * 100) + '%';
          if (p >= 1) { stopHold(); askQuestion(); }
        }, 60);
      }
      function stopHold() { if (timer) { clearInterval(timer); timer = null; } fill.style.width = '0%'; }
      hold.addEventListener('pointerdown', function (e) { e.preventDefault(); startHold(); });
      hold.addEventListener('pointerup', stopHold);
      hold.addEventListener('pointerleave', stopHold);
      hold.addEventListener('pointercancel', stopHold);
      hold.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') startHold(); });
      hold.addEventListener('keyup', stopHold);
      function askQuestion() {
        hold.classList.add('hidden');
        qBox.classList.remove('hidden');
        var a = 3 + Math.floor(Math.random() * 5), b = 2 + Math.floor(Math.random() * 4), answer = a + b;
        var opts = [answer];
        while (opts.length < 4) { var cand = answer + Math.floor(Math.random() * 9) - 4; if (cand > 1 && opts.indexOf(cand) < 0) opts.push(cand); }
        shuffle(opts);
        document.getElementById('qtext').textContent = 'كم يساوي ' + a + ' + ' + b + ' ؟';
        var pad = document.getElementById('pad');
        opts.forEach(function (o) {
          var kb = btn('pin-key', String(o));
          kb.addEventListener('click', function () {
            if (o === answer) { sfxGood(); nav.go('parents'); }
            else { sfxWrong(); toast('الجواب ماشي صحيح'); }
          });
          pad.appendChild(kb);
        });
        var f = qBox.querySelector('.focusable');
        if (f) setTimeout(function () { f.focus(); }, 60);
      }
    }, 'للوالدين');
  };

  window.SCREENS.parents = function () {
    render(function (c) {
      var doneCount = Object.keys(S.lessons).length;
      var wordsSeen = Object.keys(S.words).length;
      var lvl = levelInfo();
      var p1 = el('div', 'panel');
      p1.innerHTML = '<h2>التقدم</h2>' +
        '<div class="row"><span>الدروس المكملة</span><b>' + doneCount + ' / ' + DATA.LESSONS.length + '</b></div>' +
        '<div class="row"><span>الكلمات اللي تعلمها</span><b>' + wordsSeen + '</b></div>' +
        '<div class="row"><span>النقاط</span><b>' + S.xp + '</b></div>' +
        '<div class="row"><span>المستوى</span><b>' + lvl.level + '</b></div>' +
        '<div class="row"><span>سلسلة الأيام</span><b>' + S.streak + '</b></div>';
      c.main.appendChild(p1);

      var p2 = el('div', 'panel');
      p2.innerHTML = '<h2>الإعدادات</h2>';
      var r1 = el('div', 'row');
      r1.appendChild(el('span', '', 'الترجمة العربية مع الكلمات'));
      var t1 = btn('switch' + (S.hintAr ? ' on' : ''), S.hintAr ? 'شاعلة' : 'مطفية');
      t1.addEventListener('click', function () { S.hintAr = !S.hintAr; save(); t1.className = 'switch focusable' + (S.hintAr ? ' on' : ''); t1.textContent = S.hintAr ? 'شاعلة' : 'مطفية'; sfxSoft(); });
      r1.appendChild(t1); p2.appendChild(r1);
      var r2 = el('div', 'row');
      r2.appendChild(el('span', '', 'الصوت بطيء و واضح'));
      var t2 = btn('switch' + (S.slow ? ' on' : ''), S.slow ? 'شاعل' : 'مطفي');
      t2.addEventListener('click', function () { S.slow = !S.slow; save(); t2.className = 'switch focusable' + (S.slow ? ' on' : ''); t2.textContent = S.slow ? 'شاعل' : 'مطفي'; sfxSoft(); Speak.saySeq('Hello! This is the English voice.', {}); });
      r2.appendChild(t2); p2.appendChild(r2);
      var rm = el('div', 'row');
      var rmLabel = el('span', '', 'الميكروفون فتمارين النطق');
      rm.appendChild(rmLabel);
      var tm = btn('switch' + (S.mic ? ' on' : ''), S.mic ? 'شاعل' : 'مطفي');
      tm.addEventListener('click', function () {
        S.mic = !S.mic; save();
        tm.className = 'switch focusable' + (S.mic ? ' on' : '');
        tm.textContent = S.mic ? 'شاعل' : 'مطفي';
        sfxSoft();
      });
      rm.appendChild(tm);
      p2.appendChild(rm);
      var rmNote = el('div', 'note', 'الميكروفون مطفي بالافتراضي. إلا شعلتيه، الصوت اللي كيتسجل ممكن يمشي لسيرفر المتصفح (Google) باش يتعرف على الكلمة. التمارين كتخدم بلا ميكروفون.');
      p2.appendChild(rmNote);

      var r3 = el('div', 'row');
      r3.appendChild(el('span', '', 'أصوات اللعب'));
      var t3 = btn('switch' + (S.sound ? ' on' : ''), S.sound ? 'شاعلة' : 'مطفية');
      t3.addEventListener('click', function () { S.sound = !S.sound; save(); t3.className = 'switch focusable' + (S.sound ? ' on' : ''); t3.textContent = S.sound ? 'شاعلة' : 'مطفية'; sfxSoft(); });
      r3.appendChild(t3); p2.appendChild(r3);
      c.main.appendChild(p2);

      var p3 = el('div', 'panel');
      p3.innerHTML = '<h2>الصوت و الميكروفون</h2><div class="note">الصوت كيتولد داخل الجهاز (Google Text-to-Speech). إلا ما سمعتيش صوت إنجليزي، فعّل صوت إنجليزي من إعدادات التلفاز أو التليفون.<br>تمرين «عاود الكلمة» كيحتاج ميكروفون و إنترنت، و إلا ما كانش كيتعدى بزر واحد.</div>';
      var test = btn('btn-ghost', 'جرّب الصوت');
      test.addEventListener('click', function () { Speak.saySeq('Hello! Let us learn English together.', {}); });
      p3.appendChild(test);
      c.main.appendChild(p3);

      var p4 = el('div', 'panel');
      p4.innerHTML = '<h2>عن التطبيق</h2><div class="note">بلا حساب، بلا إعلانات، بلا تتبع. التقدم كيتسجل غير فهاد الجهاز.<br>بلا إنترنت من بعد أول فتح.<br>باش يخدم بحال تطبيق: من قائمة المتصفح ⋮ ← «إضافة إلى الشاشة الرئيسية».</div>';
      var resetBtn = btn('btn-ghost', 'حيد التقدم');
      var confirmBtn = btn('btn-ghost hidden', 'أكّد: حيد كولشي');
      resetBtn.addEventListener('click', function () { confirmBtn.classList.remove('hidden'); resetBtn.classList.add('hidden'); confirmBtn.focus(); });
      confirmBtn.addEventListener('click', function () {
        S.xp = 0; S.streak = 0; S.lastDay = ''; S.lessons = {}; S.words = {};
        save(); paintStats(); toast('تحيد التقدم'); nav.back();
      });
      p4.appendChild(resetBtn); p4.appendChild(confirmBtn);
      c.main.appendChild(p4);
    }, 'للوالدين');
  };

  /* ---------------- exports ---------------- */
  window.UI = {
    el: el, btn: btn, art: art, icon: icon, visual: itemVisual, label: itemLabel,
    sfx: { good: sfxGood, soft: sfxSoft, wrong: sfxWrong, tap: sfxTap, win: sfxWin },
    toast: toast, shuffle: shuffle, state: S, save: save,
    burst: starBurst, confetti: confettiRain, paint: paintStats
  };

  /* ---------------- boot ---------------- */
  function boot() {
    if (S.seenIntro) nav.reset('path');
    else nav.reset('intro');
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
