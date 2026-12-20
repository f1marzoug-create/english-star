/* English Star — rewards, games, parents area, boot */
(function () {
  'use strict';
  var UI = window.UI, DATA = window.DATA, ART = window.ART;
  var SCREENS = window.SCREENS;
  var el = UI.el, btn = UI.btn, art = UI.art, icon = UI.icon;
  var sfx = UI.sfx, Speak = window.Speak, nav = window.nav;
  var S = UI.state;

  /* ---------------- rewards ---------------- */
  SCREENS.rewards = function () {
    nav.render(function (c) {
      var head = el('div', 'instr');
      head.innerHTML = icon('i-star') + '<span>عندك <b>' + S.stars + '</b> نجمة و <b>' + S.stickers + '</b> ملصق</span>';
      c.main.appendChild(head);
      var g = el('div', 'grid g3');
      DATA.STICKERS.forEach(function (st, i) {
        var got = i < S.stickers;
        var b = btn('card', '', got ? st.en : 'ملصق مقفول');
        b.innerHTML = got ? art(st.art) + '<span class="en">' + st.en + '</span>'
          : '<div style="opacity:.28">' + art(st.art) + '</div><span class="ar">' + (i * DATA.STARS_PER_STICKER) + ' نجمة</span>';
        if (got) b.addEventListener('click', function () { Speak.saySeq(st.en, {}); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
      var note = el('div', 'instr');
      note.innerHTML = '<span>كل ' + DATA.STARS_PER_STICKER + ' نجوم = ملصق جديد</span>';
      c.main.appendChild(note);
    }, 'المكافآت — Rewards');
  };

  /* ---------------- games menu ---------------- */
  var GAMES = [
    { id: 'listen', ar: 'اسمع واختر', en: 'Listen and find', art: 'ear' },
    { id: 'colours', ar: 'لعبة الألوان', en: 'Colour splash', art: 'ball' },
    { id: 'count', ar: 'لعبة العدّ', en: 'Count with me', art: 'star' },
    { id: 'letters', ar: 'لعبة الحروف', en: 'Letter hunt', art: 'book' }
  ];
  SCREENS.games = function () {
    nav.render(function (c) {
      var g = el('div', 'grid');
      GAMES.forEach(function (gm) {
        var b = btn('card', '', gm.ar);
        b.innerHTML = art(gm.art) + '<span class="en">' + gm.en + '</span><span class="ar">' + gm.ar + '</span>';
        b.addEventListener('click', function () { sfx.tap(); nav.go('game', gm.id); });
        g.appendChild(b);
      });
      c.main.appendChild(g);
    }, 'الألعاب — Games');
  };

  /* ---------------- game pools ---------------- */
  function listenPool() {
    var pool = [];
    DATA.CATEGORIES.forEach(function (cat) {
      if (cat.id === 'colours' || cat.id === 'numbers') return;
      cat.items.forEach(function (it) { if (it.art) pool.push(it); });
    });
    return pool;
  }
  function colourPool() {
    var cat = DATA.CATEGORIES.find(function (x) { return x.id === 'colours'; });
    return cat.items.slice();
  }
  function countPool() {
    var cat = DATA.CATEGORIES.find(function (x) { return x.id === 'numbers'; });
    return cat.items.slice(0, 6);
  }

  var PRAISE = ['Yes!', 'Great job!', 'Well done!', 'Very good!', 'Super!'];

  SCREENS.game = function (kind) {
    var total = 5, round = 0, right = 0;
    var correct = null, promptEn = '', promptAr = '';
    var gameInfo = GAMES.find(function (g) { return g.id === kind; }) || GAMES[0];

    nav.render(function (c) {
      var stage = el('div', 'game-stage');
      var instr = el('div', 'instr');
      instr.innerHTML = icon('i-speaker') + '<span id="gi">اسمع واختر</span>';
      instr.addEventListener('click', function () { if (instr._say) instr._say(); });
      instr.classList.add('focusable');
      instr.setAttribute('tabindex', '0');
      var board = el('div', 'game-options');
      stage.appendChild(instr);
      stage.appendChild(board);
      c.main.appendChild(stage);

      function setInstr(en, ar) {
        var s = document.getElementById('gi');
        if (!s) return;
        s.innerHTML = (ar ? '<span class="ar-line">' + ar + '</span> ' : '') + '<span class="en-line">' + en + '</span>';
      }

      function nextRound() {
        if (round >= total) { finish(); return; }
        round++;
        board.innerHTML = '';
        var opts = [];

        if (kind === 'listen') {
          var pool = UI.shuffle(listenPool().slice());
          correct = pool[0];
          var others = pool.filter(function (p) { return p.en !== correct.en && p.art !== correct.art; }).slice(0, 3);
          opts = UI.shuffle([correct].concat(others));
          promptEn = 'Find the ' + correct.en;
          promptAr = 'اختر: ' + correct.ar;
        } else if (kind === 'colours') {
          var cp = UI.shuffle(colourPool().slice());
          correct = cp[0];
          opts = UI.shuffle([correct].concat(cp.filter(function (p) { return p.en !== correct.en; }).slice(0, 3)));
          promptEn = 'Find ' + correct.en;
          promptAr = 'اختر اللون: ' + correct.ar;
        } else if (kind === 'count') {
          var np = UI.shuffle(countPool().slice());
          correct = np[0];
          opts = UI.shuffle([correct].concat(np.filter(function (p) { return p.num !== correct.num; }).slice(0, 3)));
          promptEn = 'Find ' + correct.en;
          promptAr = 'اختر: ' + correct.ar;
        } else {
          var letters = UI.shuffle(DATA.LETTERS.slice());
          correct = letters[0];
          opts = UI.shuffle([correct].concat(letters.filter(function (l) { return l.letter !== correct.letter; }).slice(0, 3)));
          promptEn = 'Find the letter ' + correct.letter;
          promptAr = 'اختر الحرف: ' + correct.letter;
        }

        setInstr(promptEn, S.hintAr ? promptAr : '');
        instr._say = function () {
          if (kind === 'letters') Speak.saySeq('Find the letter ' + correct.letter + '. ' + correct.letter + '... ' + correct.word, { rate: 0.72 });
          else Speak.saySeq(promptEn + '. ' + promptEn.replace('Find ', ''), { rate: 0.75 });
        };
        setTimeout(function () { instr._say(); }, 260);

        opts.forEach(function (o) {
          var b = btn('opt', '', o.en || o.letter);
          if (kind === 'listen') b.innerHTML = art(o.art);
          else if (kind === 'colours') b.innerHTML = '<span class="swatch" style="background:' + o.color + '"></span>';
          else if (kind === 'count') b.innerHTML = '<span class="dots">' + new Array(o.num + 1).join('<i></i>') + '</span>';
          else b.innerHTML = '<span class="letter-tile">' + o.letter + '</span>';
          b._opt = o;
          b.addEventListener('click', function () { choose(o, b); });
          board.appendChild(b);
        });
        var first = board.querySelector('.focusable');
        if (document.body.classList.contains('tv') && first) setTimeout(function () { first.focus(); }, 80);
      }

      var locked = false;
      var triesThisRound = 0;
      function choose(o, node) {
        if (locked) return;
        var isRight = (kind === 'letters') ? (o.letter === correct.letter)
          : (kind === 'colours' ? o.en === correct.en : (kind === 'count' ? o.num === correct.num : o.en === correct.en));
        if (isRight) {
          locked = true;
          triesThisRound = 0;
          node.classList.add('good');
          sfx.good();
          right++;
          window.addStar(1);
          var praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
          setInstr(praise, '');
          Speak.saySeq(praise + ' ' + (correct.en || correct.letter), { rate: 0.85 });
          setTimeout(function () { locked = false; nextRound(); }, 1500);
        } else {
          node.classList.add('bad');
          sfx.wrong();
          Speak.saySeq('Try again', { rate: 0.8 });
          setTimeout(function () { node.classList.remove('bad'); }, 600);
          triesThisRound++;
          if (triesThisRound >= 2) {
            setInstr(promptEn, promptAr);
            var hintEls = Array.prototype.slice.call(board.children).filter(function (c2) {
              return c2._opt && c2._opt !== o && (kind === 'letters' ? c2._opt.letter === correct.letter : (kind === 'colours' ? c2._opt.en === correct.en : (kind === 'count' ? c2._opt.num === correct.num : c2._opt.en === correct.en)));
            });
            hintEls.forEach(function (h2) { h2.style.boxShadow = '0 0 0 5px rgba(79,170,92,.6), var(--shadow)'; });
            setTimeout(function () { hintEls.forEach(function (h2) { h2.style.boxShadow = ''; }); }, 2400);
            if (kind !== 'letters') Speak.saySeq(correct.en + '. ' + correct.en, { rate: 0.7 });
          }
        }
      }

      function finish() {
        stage.innerHTML = '';
        board.innerHTML = '';
        var wrap = el('div', 'center');
        wrap.innerHTML = '<div class="hero-art">' + art('trophy') + '</div>' +
          '<h1 class="hero" style="font-size:1.4em">أحسنت!</h1>' +
          '<p class="hero-sub">' + right + ' من ' + total + '</p>';
        var again = btn('btn-primary', 'عاود');
        again.addEventListener('click', function () {
          round = 0; right = 0; locked = false;
          board.innerHTML = '';
          nextRound();
        });
        var home = btn('btn-ghost', 'رجوع');
        home.addEventListener('click', function () { nav.back(); });
        wrap.appendChild(again); wrap.appendChild(home);
        var stage2 = el('div', 'center');
        stage2.appendChild(wrap);
        c.main.appendChild(stage2);
        Speak.saySeq(right >= 4 ? 'Excellent! You did it!' : 'Good job! Let us try again.', { rate: 0.85 });
        if (right >= 4) window.addStar(1);
        var f = stage2.querySelector('.focusable');
        if (document.body.classList.contains('tv') && f) setTimeout(function () { f.focus(); }, 80);
      }

      nextRound();
    }, gameInfo.ar);
  };

  /* ---------------- parents: lock ---------------- */
  SCREENS.parentsLock = function () {
    nav.render(function (c) {
      var wrap = el('div', 'center');
      wrap.innerHTML = '<div class="hero-art">' + icon('i-lock') + '</div>' +
        '<p class="hero-sub">هاد القسم للوالدين.<br>ضغط على الزر و بقّى ضاغط 3 ثواني.</p>';
      var hold = btn('hold-btn', 'ضغط و بقّى ضاغط');
      hold.style.minWidth = '60%';
      var fill = el('span', 'fill');
      hold.appendChild(fill);
      wrap.appendChild(hold);

      var qBox = el('div', 'panel hidden');
      qBox.style.width = '100%';
      qBox.style.maxWidth = '420px';
      qBox.innerHTML = '<h2>سؤال للوالدين</h2><div class="note" id="qtext"></div><div class="pin-pad" id="pad"></div>';
      wrap.appendChild(qBox);
      c.main.appendChild(wrap);

      var timer = null, t0 = 0;
      function startHold() {
        if (timer) return;
        t0 = Date.now();
        fill.style.width = '0%';
        timer = setInterval(function () {
          var p = Math.min(1, (Date.now() - t0) / 3000);
          fill.style.width = (p * 100) + '%';
          if (p >= 1) { stopHold(); askQuestion(); }
        }, 60);
      }
      function stopHold() {
        if (timer) { clearInterval(timer); timer = null; }
        fill.style.width = '0%';
      }
      hold.addEventListener('pointerdown', function (e) { e.preventDefault(); startHold(); });
      hold.addEventListener('pointerup', stopHold);
      hold.addEventListener('pointerleave', stopHold);
      hold.addEventListener('pointercancel', stopHold);
      hold.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') startHold(); });
      hold.addEventListener('keyup', stopHold);

      function askQuestion() {
        hold.classList.add('hidden');
        qBox.classList.remove('hidden');
        var a = 3 + Math.floor(Math.random() * 5);
        var b = 2 + Math.floor(Math.random() * 4);
        var answer = a + b;
        var opts = [answer];
        while (opts.length < 4) {
          var cand = answer + Math.floor(Math.random() * 9) - 4;
          if (cand > 1 && opts.indexOf(cand) < 0) opts.push(cand);
        }
        UI.shuffle(opts);
        document.getElementById('qtext').textContent = 'كم يساوي ' + a + ' + ' + b + ' ؟';
        var pad = document.getElementById('pad');
        opts.forEach(function (o) {
          var kb = btn('pin-key', String(o));
          kb.addEventListener('click', function () {
            if (o === answer) {
              sfx.good();
              nav.go('parents');
            } else {
              sfx.wrong();
              UI.toast('الجواب ماشي صحيح');
            }
          });
          pad.appendChild(kb);
        });
        var f = qBox.querySelector('.focusable');
        if (f) setTimeout(function () { f.focus(); }, 60);
      }
    }, 'للوالدين');
  };

  /* ---------------- parents: panel ---------------- */
  SCREENS.parents = function () {
    nav.render(function (c) {
      var lettersHeard = Object.keys(S.letters).length;
      var wordsHeard = Object.keys(S.words).length;
      var totalWords = DATA.CATEGORIES.reduce(function (n, cat) { return n + cat.items.length; }, 0) + DATA.PHRASES.length;

      var p1 = el('div', 'panel');
      p1.innerHTML = '<h2>التقدم</h2>' +
        '<div class="row"><span>النجوم</span><b>' + S.stars + '</b></div>' +
        '<div class="row"><span>الحروف اللي سمع</span><b>' + lettersHeard + ' / 26</b></div>' +
        '<div class="row"><span>الكلمات والعبارات</span><b>' + wordsHeard + ' / ' + totalWords + '</b></div>' +
        '<div class="row"><span>الملصقات</span><b>' + S.stickers + ' / ' + DATA.STICKERS.length + '</b></div>';
      c.main.appendChild(p1);

      var p2 = el('div', 'panel');
      p2.innerHTML = '<h2>الإعدادات</h2>';
      var r1 = el('div', 'row');
      r1.appendChild(el('span', '', 'الترجمة العربية مع الكلمات'));
      var t1 = btn('switch' + (S.hintAr ? ' on' : ''), S.hintAr ? 'شاعلة' : 'مطفية');
      t1.addEventListener('click', function () {
        S.hintAr = !S.hintAr; UI.save();
        t1.className = 'switch focusable' + (S.hintAr ? ' on' : '');
        t1.textContent = S.hintAr ? 'شاعلة' : 'مطفية';
        sfx.soft();
      });
      r1.appendChild(t1);
      p2.appendChild(r1);

      var r2 = el('div', 'row');
      r2.appendChild(el('span', '', 'الصوت بطيء و واضح'));
      var t2 = btn('switch' + (S.slow ? ' on' : ''), S.slow ? 'شاعل' : 'مطفي');
      t2.addEventListener('click', function () {
        S.slow = !S.slow; UI.save();
        t2.className = 'switch focusable' + (S.slow ? ' on' : '');
        t2.textContent = S.slow ? 'شاعل' : 'مطفي';
        sfx.soft();
        Speak.saySeq('Hello! This is the English voice.', {});
      });
      r2.appendChild(t2);
      p2.appendChild(r2);

      var r3 = el('div', 'row');
      r3.appendChild(el('span', '', 'أصوات النجاح و اللعب'));
      var t3 = btn('switch' + (S.sound ? ' on' : ''), S.sound ? 'شاعلة' : 'مطفية');
      t3.addEventListener('click', function () {
        S.sound = !S.sound; UI.save();
        t3.className = 'switch focusable' + (S.sound ? ' on' : '');
        t3.textContent = S.sound ? 'شاعلة' : 'مطفية';
        sfx.soft();
      });
      r3.appendChild(t3);
      p2.appendChild(r3);
      c.main.appendChild(p2);

      var p3 = el('div', 'panel');
      p3.innerHTML = '<h2>الأصوات</h2><div class="note">الصوت كيتولد داخل الجهاز (Google Text-to-Speech). إلا ما سمعتيش صوت إنجليزي، فعّل صوت إنجليزي من إعدادات التلفاز أو التليفون.</div>';
      var test = btn('btn-ghost', 'جرّب الصوت');
      test.addEventListener('click', function () {
        Speak.saySeq('Hello! Let us learn English together.', {});
      });
      p3.appendChild(test);
      c.main.appendChild(p3);

      var p4 = el('div', 'panel');
      p4.innerHTML = '<h2>عن التطبيق</h2><div class="note">' +
        'بلا حساب، بلا إعلانات، بلا تتبع. حتى شي معطيات ما كتخرج من الجهاز: التقدم كيتسجل غير فهاد الجهاز.<br>' +
        'بلا إنترنت من بعد أول فتح.<br>' +
        'الأصوات كتتولد ف الجهاز، و ما كاين حتى شي ملف صوتي أو صورة كتتحمل من الإنترنت.<br>' +
        'باش يخدم بحال تطبيق: من قائمة المتصفح ⋮ ← «إضافة إلى الشاشة الرئيسية».</div>';
      var resetBtn = btn('btn-ghost', 'حيد التقدم');
      var confirmBtn = btn('btn-ghost hidden', 'أكّد: حيد كولشي');
      resetBtn.addEventListener('click', function () {
        confirmBtn.classList.remove('hidden');
        resetBtn.classList.add('hidden');
        confirmBtn.focus();
      });
      confirmBtn.addEventListener('click', function () {
        S.stars = 0; S.letters = {}; S.words = {}; S.stickers = 0;
        UI.save(); UI.setStars(0);
        UI.toast('تحيد التقدم');
        nav.back();
      });
      p4.appendChild(resetBtn);
      p4.appendChild(confirmBtn);
      c.main.appendChild(p4);
    }, 'للوالدين — Parents');
  };

  /* ---------------- boot ---------------- */
  function boot() {
    if (S.seenIntro) nav.reset('home');
    else nav.reset('intro');

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
