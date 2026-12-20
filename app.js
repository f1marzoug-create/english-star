/* English Star — core: state, speech, sound, navigation, screens */
(function () {
  'use strict';

  var ART = window.ART, DATA = window.DATA;
  var main = document.getElementById('main');
  var barTitle = document.getElementById('bar-title');
  var starNum = document.getElementById('star-num');
  var btnBack = document.getElementById('btn-back');
  var burstEl = document.getElementById('burst');

  /* ---------------- state ---------------- */
  var KEY = 'enstar_v1';
  var S = {
    stars: 0,
    letters: {},
    words: {},
    stickers: 0,
    seenIntro: false,
    hintAr: true,
    slow: true,
    sound: true
  };
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        for (var k in S) if (o[k] !== undefined) S[k] = o[k];
      }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function setStars(n) {
    S.stars = n;
    starNum.textContent = String(n);
    save();
  }
  load();
  setStars(S.stars);

  /* ---------------- tv detection ---------------- */
  function detectTV() {
    var ua = navigator.userAgent || '';
    if (/Android ?TV|Google ?TV|SMART-?TV|SmartTV|Tizen|Web0S|webOS|BRAVIA|AFT[A-Z]|CrKey|HbbTV|NetCast/i.test(ua)) return true;
    var w = window.innerWidth, h = window.innerHeight;
    if (w >= 960 && w / h >= 1.45 && window.matchMedia('(hover: none)').matches) return true;
    if (w >= 1100 && !('ontouchstart' in window)) return true;
    return false;
  }
  function applyMode() {
    document.body.classList.toggle('tv', detectTV());
  }
  applyMode();
  window.addEventListener('resize', applyMode);
  window.addEventListener('orientationchange', applyMode);

  /* ---------------- sound effects (WebAudio, no files) ---------------- */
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
  function sfxGood() { [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.085, 0.28, 'triangle', 0.14); }); }
  function sfxSoft() { tone(660, 0, 0.12, 'sine', 0.09); }
  function sfxWrong() { tone(220, 0, 0.18, 'sine', 0.1); tone(180, 0.12, 0.22, 'sine', 0.08); }
  function sfxTap() { tone(880, 0, 0.06, 'square', 0.05); }

  /* ---------------- speech ---------------- */
  var Speak = {
    en: null,
    ar: null,
    tried: 0,
    warned: false,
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
        for (var i = 0; i < vs.length; i++) {
          if (vs[i].name.indexOf(prefer[p]) >= 0) { en = vs[i]; break; }
        }
      }
      if (!en) {
        for (var j = 0; j < vs.length; j++) {
          var l = (vs[j].lang || '').toLowerCase();
          if (l.indexOf('en-us') === 0 || l.indexOf('en_us') === 0) { en = vs[j]; break; }
        }
      }
      if (!en) {
        for (var k = 0; k < vs.length; k++) {
          if ((vs[k].lang || '').toLowerCase().indexOf('en') === 0) { en = vs[k]; break; }
        }
      }
      for (var m = 0; m < vs.length; m++) {
        var la = (vs[m].lang || '').toLowerCase();
        if (la.indexOf('ar') === 0) { ar = vs[m]; if (la.indexOf('ar-ma') === 0 || la.indexOf('ar-sa') === 0) break; }
      }
      this.en = en; this.ar = ar;
    },
    stop: function () {
      if (!('speechSynthesis' in window)) return;
      try { window.speechSynthesis.cancel(); } catch (e) {}
    },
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
      u.pitch = opts.pitch || (lang === 'ar' ? 1 : 1.05);
      u.volume = 1;
      if (opts.onend) u.onend = opts.onend;
      if (opts.onstart) u.onstart = opts.onstart;
      try {
        window.speechSynthesis.speak(u);
        this.tried++;
        if (!v && this.tried > 1) warnNoVoice();
      } catch (e) { warnNoVoice(); }
    },
    saySeq: function (text, opts) {
      this.stop();
      var self = this;
      setTimeout(function () { self.say(text, opts); }, 60);
    }
  };
  var interacted = false;
  document.addEventListener('click', function () { interacted = true; }, { once: true });
  function voiceBanner() {
    if (document.getElementById('voice-warn')) return;
    var b = el('div', 'instr warn');
    b.id = 'voice-warn';
    b.innerHTML = icon('i-speaker') + '<span>ما كاينش صوت إنجليزي فهاد الجهاز. إلا كنت فالتلفاز، حل التطبيق فالتليفون، ولا فعّل Google Text-to-Speech من الإعدادات.</span>';
    var m = document.getElementById('main');
    if (m) m.insertBefore(b, m.firstChild);
  }
  function clearVoiceBanner() {
    var b = document.getElementById('voice-warn');
    if (b) b.remove();
  }
  function checkVoice() {
    if (!('speechSynthesis' in window)) { voiceBanner(); return; }
    var vs = window.speechSynthesis.getVoices() || [];
    if (vs.length && !Speak.en && !Speak.ar) Speak.pick();
    if (Speak.en || Speak.ar) { clearVoiceBanner(); return; }
    if (interacted) voiceBanner();
  }
  setInterval(function () { if (interacted) checkVoice(); }, 2500);

  var warned = false;
  function warnNoVoice() {
    if (warned) return;
    warned = true;
    toast('ما لقيتش صوت فهاد الجهاز. فعّل Google Text-to-Speech فالإعدادات.');
  }
  Speak.init();
  window.Speak = Speak;

  /* ---------------- helpers ---------------- */
  function el(tag, cls, html) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (html !== undefined) d.innerHTML = html;
    return d;
  }
  function btn(cls, html, label) {
    var b = el('button', cls + ' focusable', html);
    b.type = 'button';
    if (label) b.setAttribute('aria-label', label);
    return b;
  }
  function icon(id) { return '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'; }
  function art(kind) { return ART[kind] || ART.star; }
  function toast(msg) {
    var t = el('div', 'toast', msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 3800);
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------------- rewards ---------------- */
  function starBurst() {
    burstEl.innerHTML = '';
    burstEl.classList.remove('hidden');
    var pop = el('div', 'star-pop', ART.star);
    burstEl.appendChild(pop);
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
  function addStar(n) {
    n = n || 1;
    var before = S.stars;
    setStars(S.stars + n);
    starBurst();
    sfxGood();
    var per = DATA.STARS_PER_STICKER;
    var stickersNow = Math.floor(S.stars / per);
    if (stickersNow > S.stickers) {
      S.stickers = Math.min(stickersNow, DATA.STICKERS.length);
      save();
      var st = DATA.STICKERS[S.stickers - 1];
      setTimeout(function () { toast('ملصق جديد: ' + (st ? st.en : 'star')); }, 1300);
    }
    return before;
  }
  window.addStar = addStar;

  /* ---------------- navigation ---------------- */
  var stack = [];
  function setTitle(t) { barTitle.textContent = t; }
  function render(builder, title, opts) {
    opts = opts || {};
    Speak.stop();
    main.innerHTML = '';
    var ctx = { main: main, el: el, btn: btn, icon: icon, art: art };
    builder(ctx);
    setTitle(title || 'English Star');
    btnBack.style.visibility = (stack.length === 0 && !opts.rootBack) ? 'hidden' : 'visible';
    window.scrollTo(0, 0);
    var first = main.querySelector('.focusable');
    if (document.body.classList.contains('tv') && first && opts.focus !== false) {
      setTimeout(function () { first.focus(); }, 60);
    }
  }
  function go(name, arg, opts) {
    stack.push({ name: name, arg: arg });
    route(name, arg);
  }
  function back() {
    Speak.stop();
    stack.pop();
    var prev = stack[stack.length - 1];
    if (!prev) { stack = [{ name: 'home' }]; route('home'); return; }
    route(prev.name, prev.arg);
  }
  function reset(name) { stack = []; go(name); }
  btnBack.addEventListener('click', back);
  window.SCREENS = {};
  function route(name, arg) {
    var f = window.SCREENS[name];
    if (!f) { name = 'home'; f = window.SCREENS.home; }
    f(arg);
  }
  window.nav = { go: go, back: back, reset: reset, render: render, stack: function () { return stack; } };

  /* ---------------- D-pad / keyboard ---------------- */
  function focusables() {
    var list = Array.prototype.slice.call(document.querySelectorAll('#main .focusable, #app .topbar .focusable'));
    return list.filter(function (e) {
      var r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden';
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
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var dx = x - ccx, dy = y - ccy;
      var primary = 0, secondary = 0;
      if (dir === 'ArrowDown') { if (dy < 12) continue; primary = dy; secondary = Math.abs(dx); }
      else if (dir === 'ArrowUp') { if (dy > -12) continue; primary = -dy; secondary = Math.abs(dx); }
      else if (dir === 'ArrowRight') { if (dx < 12) continue; primary = dx; secondary = Math.abs(dy); }
      else if (dir === 'ArrowLeft') { if (dx > -12) continue; primary = -dx; secondary = Math.abs(dy); }
      var score = primary + secondary * 0.75;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    if (best) {
      best.focus();
      best.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }
  document.addEventListener('keydown', function (ev) {
    var k = ev.key;
    if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') {
      navDir(k);
      ev.preventDefault();
      return;
    }
    if (k === 'Escape' || k === 'Backspace' || k === 'GoBack' || ev.keyCode === 4 || ev.keyCode === 461) {
      back();
      ev.preventDefault();
      return;
    }
    if (k === 'Enter' || k === ' ' || k === 'Select') {
      var a = document.activeElement;
      if (a && a.classList && a.classList.contains('focusable')) {
        a.click();
        ev.preventDefault();
      }
    }
  });

  /* ---------------- screen: intro ---------------- */
  window.SCREENS.intro = function () {
    render(function (c) {
      var wrap = el('div', 'center');
      wrap.appendChild(el('div', 'hero-art', ART.star));
      wrap.appendChild(el('h1', 'hero', 'English Star'));
      wrap.appendChild(el('p', 'hero-sub', 'نتعلم الإنجليزية باللعب والسمع'));
      var b = btn('btn-primary', 'يلا نبداو');
      b.addEventListener('click', function () {
        S.seenIntro = true; save(); sfxTap();
        Speak.say('Welcome! Let us learn English.', { rate: 0.85 });
        reset('home');
      });
      wrap.appendChild(b);
      c.main.appendChild(wrap);
    }, 'English Star', { rootBack: false });
  };

  /* ---------------- screen: home ---------------- */
  var TILES = [
    { id: 'alphabet', ar: 'الحروف', en: 'A B C', art: 'book', cls: 'c1' },
    { id: 'words', ar: 'الكلمات الأولى', en: 'First words', art: 'apple', cls: 'c2' },
    { id: 'phrases', ar: 'العبارات', en: 'Phrases', art: 'wave', cls: 'c3' },
    { id: 'songs', ar: 'الأغاني', en: 'Songs', art: 'star', cls: 'c4' },
    { id: 'games', ar: 'الألعاب', en: 'Games', art: 'ball', cls: 'c5' },
    { id: 'rewards', ar: 'المكافآت', en: 'Rewards', art: 'trophy', cls: 'c6' }
  ];
  window.SCREENS.home = function () {
    render(function (c) {
      var wrap = el('div', 'tiles');
      TILES.forEach(function (t) {
        var b = btn('tile ' + t.cls, '', t.ar);
        b.innerHTML = '<span class="emoji-slot">' + art(t.art) + '</span><span class="labels"><b>' + t.ar + '</b><span>' + t.en + '</span></span>';
        b.addEventListener('click', function () { sfxTap(); go(t.id); });
        wrap.appendChild(b);
      });
      var p = btn('tile c6', '', 'للوالدين');
      p.innerHTML = '<span class="emoji-slot">' + icon('i-lock') + '</span><span class="labels"><b>للوالدين</b><span>Parents</span></span>';
      p.addEventListener('click', function () { sfxTap(); go('parentsLock'); });
      wrap.appendChild(p);
      c.main.appendChild(wrap);
    }, 'English Star');
  };

  /* ---------------- screen: alphabet ---------------- */
  window.SCREENS.alphabet = function () {
    render(function (c) {
      var g = el('div', 'grid g3');
      DATA.LETTERS.forEach(function (L) {
        var b = btn('card' + (S.letters[L.letter] ? ' done' : ''), '', 'حرف ' + L.letter);
        b.innerHTML = '<span class="big-letter">' + L.letter + ' ' + L.letter.toLowerCase() + '</span>' +
          '<span class="ar">' + L.word + '</span>';
        b.addEventListener('click', function () {
          sfxTap();
          go('letterCard', L.letter);
        });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, 'الحروف — A to Z');
  };

  window.SCREENS.letterCard = function (letter) {
    var idx = DATA.LETTERS.findIndex(function (x) { return x.letter === letter; });
    if (idx < 0) idx = 0;
    var L = DATA.LETTERS[idx];
    render(function (c) {
      var card = btn('flash', '', L.letter + ' ' + L.word);
      card.innerHTML = '<span class="letter-big">' + L.letter + L.letter.toLowerCase() + '</span>' +
        art(L.art) +
        '<span class="word">' + L.word + '</span>' +
        '<span class="ar-hint" id="ar-hint">' + (S.hintAr ? L.ar : ' ') + '</span>' +
        '<span class="tap-hint">دق على الصورة باش تسمع</span>';
      function say() {
        Speak.saySeq(L.letter + '. ' + L.letter + '. ' + L.word, { rate: S.slow ? 0.72 : 0.9 });
        S.letters[L.letter] = 1; save();
      }
      card.addEventListener('click', function () { say(); });
      c.main.appendChild(card);

      var row = el('div', 'navrow');
      var prev = btn('iconbtn', icon('i-prev'), 'اللي قبل');
      var help = btn('iconbtn', icon('i-speaker'), 'سمع بالعربية');
      var next = btn('iconbtn', icon('i-next'), 'اللي بعد');
      prev.addEventListener('click', function () { sfxTap(); go('letterCard', DATA.LETTERS[(idx + 25) % 26].letter); });
      next.addEventListener('click', function () { sfxTap(); go('letterCard', DATA.LETTERS[(idx + 1) % 26].letter); });
      help.addEventListener('click', function () {
        Speak.saySeq(L.ar, { lang: 'ar' });
        var h = document.getElementById('ar-hint');
        if (h) h.textContent = L.ar;
      });
      row.appendChild(prev); row.appendChild(help); row.appendChild(next);
      c.main.appendChild(row);
      setTimeout(say, 350);
    }, 'حرف ' + L.letter);
  };

  /* ---------------- screen: words ---------------- */
  window.SCREENS.words = function () {
    render(function (c) {
      var g = el('div', 'grid');
      DATA.CATEGORIES.forEach(function (cat) {
        var heard = cat.items.filter(function (it) { return S.words[cat.id + ':' + it.en]; }).length;
        var b = btn('card', '', cat.ar);
        b.innerHTML = art(cat.art) + '<span class="en">' + cat.en + '</span><span class="ar">' + cat.ar + '</span>';
        if (heard) {
          var bd = el('span', 'badge', heard + '/' + cat.items.length);
          b.appendChild(bd);
        }
        b.addEventListener('click', function () { sfxTap(); go('wordList', cat.id); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, 'الكلمات الأولى');
  };

  window.SCREENS.wordList = function (catId) {
    var cat = DATA.CATEGORIES.find(function (x) { return x.id === catId; }) || DATA.CATEGORIES[0];
    render(function (c) {
      var g = el('div', 'grid g3');
      cat.items.forEach(function (it) {
        var done = S.words[cat.id + ':' + it.en];
        var b = btn('card' + (done ? ' done' : ''), '', it.en);
        var media = '';
        if (it.color) media = '<span class="swatch" style="background:' + it.color + '"></span>';
        else if (it.num) media = '<span class="numeral">' + it.num + '</span>';
        else media = art(it.art);
        b.innerHTML = media + '<span class="en">' + it.en + '</span><span class="ar">' + it.ar + '</span>';
        b.addEventListener('click', function () { sfxTap(); go('wordCard', { cat: cat.id, en: it.en }); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, cat.ar + ' — ' + cat.en);
  };

  window.SCREENS.wordCard = function (arg) {
    var cat = DATA.CATEGORIES.find(function (x) { return x.id === arg.cat; }) || DATA.CATEGORIES[0];
    var idx = cat.items.findIndex(function (x) { return x.en === arg.en; });
    if (idx < 0) idx = 0;
    var it = cat.items[idx];
    render(function (c) {
      var card = btn('flash', '', it.en);
      var media = '';
      if (it.color) media = '<span class="swatch" style="width:min(40vh,220px);height:min(40vh,220px);background:' + it.color + '"></span>';
      else if (it.num) {
        media = '<span class="word">' + it.num + '</span><span class="dots">' + new Array(it.num + 1).join('<i></i>') + '</span>';
      } else media = art(it.art);
      card.innerHTML = media + '<span class="word">' + it.en + '</span>' +
        '<span class="ar-hint" id="ar-hint">' + (S.hintAr ? it.ar : ' ') + '</span>' +
        '<span class="tap-hint">دق باش تسمع</span>';
      function say() {
        Speak.saySeq(it.en + (it.num ? '' : '. ' + it.en), { rate: S.slow ? 0.72 : 0.9 });
        S.words[cat.id + ':' + it.en] = 1; save();
      }
      card.addEventListener('click', say);
      c.main.appendChild(card);
      var row = el('div', 'navrow');
      var prev = btn('iconbtn', icon('i-prev'), 'اللي قبل');
      var help = btn('iconbtn', icon('i-speaker'), 'بالعربية');
      var next = btn('iconbtn', icon('i-next'), 'اللي بعد');
      prev.addEventListener('click', function () { sfxTap(); go('wordCard', { cat: cat.id, en: cat.items[(idx + cat.items.length - 1) % cat.items.length].en }); });
      next.addEventListener('click', function () { sfxTap(); go('wordCard', { cat: cat.id, en: cat.items[(idx + 1) % cat.items.length].en }); });
      help.addEventListener('click', function () {
        Speak.saySeq(it.ar, { lang: 'ar' });
        var h = document.getElementById('ar-hint');
        if (h) h.textContent = it.ar;
      });
      row.appendChild(prev); row.appendChild(help); row.appendChild(next);
      c.main.appendChild(row);
      setTimeout(say, 320);
    }, it.en);
  };

  /* ---------------- screen: phrases ---------------- */
  window.SCREENS.phrases = function () {
    render(function (c) {
      var g = el('div', 'grid');
      DATA.PHRASES.forEach(function (p) {
        var b = btn('card', '', p.en);
        b.innerHTML = art(p.art) + '<span class="en">' + p.en + '</span><span class="ar">' + p.ar + '</span>';
        b.addEventListener('click', function () { sfxTap(); go('phraseCard', p.en); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, 'العبارات — Phrases');
  };

  window.SCREENS.phraseCard = function (en) {
    var idx = DATA.PHRASES.findIndex(function (x) { return x.en === en; });
    if (idx < 0) idx = 0;
    var p = DATA.PHRASES[idx];
    render(function (c) {
      var card = btn('flash', '', p.en);
      card.innerHTML = art(p.art) + '<span class="word" style="font-size:1.6em">' + p.en + '</span>' +
        '<span class="ar-hint" id="ar-hint">' + (S.hintAr ? p.ar : ' ') + '</span>' +
        '<span class="tap-hint">دق باش تسمع</span>';
      function say() { Speak.saySeq(p.en, { rate: S.slow ? 0.75 : 0.92 }); S.words['phrase:' + p.en] = 1; save(); }
      card.addEventListener('click', say);
      c.main.appendChild(card);
      var row = el('div', 'navrow');
      var prev = btn('iconbtn', icon('i-prev'), 'اللي قبل');
      var help = btn('iconbtn', icon('i-speaker'), 'بالعربية');
      var next = btn('iconbtn', icon('i-next'), 'اللي بعد');
      prev.addEventListener('click', function () { sfxTap(); go('phraseCard', DATA.PHRASES[(idx + DATA.PHRASES.length - 1) % DATA.PHRASES.length].en); });
      next.addEventListener('click', function () { sfxTap(); go('phraseCard', DATA.PHRASES[(idx + 1) % DATA.PHRASES.length].en); });
      help.addEventListener('click', function () {
        Speak.saySeq(p.ar, { lang: 'ar' });
        var h = document.getElementById('ar-hint');
        if (h) h.textContent = p.ar;
      });
      row.appendChild(prev); row.appendChild(help); row.appendChild(next);
      c.main.appendChild(row);
      setTimeout(say, 320);
    }, p.en);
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
    }, 'الأغاني — Songs');
  };

  var songToken = 0;
  window.SCREENS.song = function (id) {
    var song = DATA.SONGS.find(function (s) { return s.id === id; }) || DATA.SONGS[0];
    render(function (c) {
      var lines = el('div', 'song-lines');
      var nodes = [];
      song.lines.forEach(function (line, i) {
        var b = btn('song-line', line, line);
        b.addEventListener('click', function () {
          songToken++;
          highlight(i);
          Speak.saySeq(line, { rate: 0.82 });
        });
        nodes.push(b);
        lines.appendChild(b);
      });
      c.main.appendChild(lines);
      var row = el('div', 'navrow');
      var play = btn('btn-primary', 'سمع الأغنية');
      play.style.fontSize = '1em';
      play.style.padding = '14px 26px';
      var stop = btn('btn-ghost', 'وقف');
      row.appendChild(play); row.appendChild(stop);
      c.main.appendChild(row);

      function highlight(i) {
        nodes.forEach(function (n, j) { n.classList.toggle('active', j === i); });
        if (nodes[i]) nodes[i].scrollIntoView({ block: 'nearest' });
      }
      function playAll() {
        var my = ++songToken;
        var i = 0;
        function step() {
          if (my !== songToken) return;
          if (i >= song.lines.length) { highlight(-1); addStar(1); return; }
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
    }, song.title);
  };

  /* ---------------- shared UI exports for the games / parents module ---------------- */
  window.UI = {
    el: el, btn: btn, art: art, icon: icon,
    sfx: { good: sfxGood, soft: sfxSoft, wrong: sfxWrong, tap: sfxTap },
    toast: toast, shuffle: shuffle,
    state: S, save: save, setStars: setStars,
    starBurst: starBurst
  };
})();
