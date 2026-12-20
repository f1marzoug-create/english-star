/* English Star — lesson engine: exercises, mic, celebration */
(function () {
  'use strict';
  var UI = window.UI, D = window.DATA, nav = window.nav, Speak = window.Speak;
  var el = UI.el, btn = UI.btn, art = UI.art, icon = UI.icon, visual = UI.visual, sfx = UI.sfx;
  var S = UI.state;

  var PRAISE = ['Yes!', 'Great job!', 'Well done!', 'Super!', 'Nice!'];
  var TRY_AGAIN = ['قريب! عاود', 'ماشي مشكل، عاود', 'حاول مرة أخرى'];

  /* ---------------- helpers ---------------- */
  function chapterOf(id) {
    for (var i = 0; i < D.CHAPTERS.length; i++) if (D.CHAPTERS[i].id === id) return D.CHAPTERS[i];
    return D.CHAPTERS[0];
  }
  function vkey(it) {
    if (it.color) return 'c' + it.color;
    if (it.num) return 'n' + it.num;
    if (it.letter) return 'l' + it.letter;
    return 'a' + (it.art || it.en);
  }
  function optionsFor(item, n) {
    var ch = chapterOf(item.chapter);
    var used = {}; used[vkey(item)] = 1;
    function take(list, want, out) {
      UI.shuffle(list.slice()).forEach(function (x) {
        if (out.length >= want) return;
        var v = vkey(x);
        if (used[v] || x.key === item.key) return;
        used[v] = 1; out.push(x);
      });
    }
    var picks = [];
    take(ch.items, n - 1, picks);
    if (picks.length < n - 1) {
      var others = [];
      D.CHAPTERS.forEach(function (c) { if (c.id !== item.chapter) others = others.concat(c.items); });
      take(others, n - 1, picks);
    }
    return UI.shuffle([item].concat(picks));
  }
  function reviewItem(lesson) {
    var pool = [];
    D.LESSONS.forEach(function (l) {
      if (l.index < lesson.index && S.lessons[l.id]) pool = pool.concat(l.items);
    });
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function norm(s) { return (s || '').toLowerCase().replace(/[^a-z' ]/g, '').replace(/\s+/g, ' ').trim(); }
  function lev(a, b) {
    var m = a.length, n = b.length, prev = [], cur, i, j;
    if (!m) return n; if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  function similarSaid(said, target) {
    var a = norm(said), b = norm(target);
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.indexOf(b) >= 0 || b.indexOf(a) >= 0) return true;
    return lev(a, b) <= (b.length > 5 ? 2 : 1);
  }
  function buildPlan(lesson) {
    var plan = [], items = lesson.items.slice();
    if (lesson.chapter === 'letters') {
      items.forEach(function (it) { plan.push({ type: 'letter', item: it }); });
    } else {
      items.forEach(function (it, i) {
        plan.push({ type: i % 2 === 0 ? 'hear' : 'word', item: it });
        plan.push({ type: i % 2 === 0 ? 'word' : 'hear', item: it });
      });
      var plain = items.filter(function (x) { return !x.num && !x.color && x.en.indexOf(' ') < 0 && x.en.length >= 3; })[0];
      if (plain) plan.push({ type: 'missing', item: plain });
      var speakItem = items.filter(function (x) { return x !== plain; })[0] || items[0];
      plan.push({ type: 'speak', item: speakItem });
    }
    var rev = reviewItem(lesson);
    if (rev) plan.push({ type: 'review', item: rev });
    var first = plan.shift();
    plan = UI.shuffle(plan);
    plan.unshift(first);
    return plan;
  }

  /* ---------------- lesson engine ---------------- */
  var L = { active: false, lesson: null, plan: [], idx: 0, wrong: 0, xp: 0, locked: false };

  window.Lesson = {
    get active() { return L.active; },
    exit: function () {
      L.active = false;
      Speak.stop();
      nav.back();
    }
  };

  window.SCREENS.lesson = function (id) {
    var lesson = D.LESSONS.filter(function (l) { return l.id === id; })[0];
    if (!lesson) { nav.reset('path'); return; }
    L.active = true; L.lesson = lesson; L.plan = buildPlan(lesson); L.idx = 0; L.wrong = 0; L.xp = 0; L.locked = false;

    nav.render(function (c) {
      var shell = el('div', 'lesson');
      var top = el('div', 'lesson-top');
      var close = btn('iconbtn', icon('i-close'), 'خرج');
      close.addEventListener('click', function () { L.exit(); });
      var segs = el('div', 'segbar');
      L.plan.forEach(function () { segs.appendChild(el('i', '')); });
      top.appendChild(close); top.appendChild(segs);
      shell.appendChild(top);

      var body = el('div', 'lesson-body');
      shell.appendChild(body);

      var foot = el('div', 'lesson-foot');
      var mascot = el('div', 'mascot-sm', ART.mascot);
      var fb = el('div', 'fb-text', '');
      var next = btn('btn-primary', 'كمل');
      next.disabled = true;
      next.classList.add('disabled');
      foot.appendChild(mascot); foot.appendChild(fb); foot.appendChild(next);
      shell.appendChild(foot);
      c.main.appendChild(shell);

      var footRefs = { mascot: mascot, fb: fb, next: next, segs: segs, body: body };

      next.addEventListener('click', function () {
        if (next.disabled) return;
        sfx.tap();
        L.idx++;
        if (L.idx >= L.plan.length) finishLesson();
        else renderExercise(footRefs);
      });

      renderExercise(footRefs);

      function paintSegs() {
        Array.prototype.forEach.call(segs.children, function (n, i) {
          n.className = i < L.idx ? 'done' : (i === L.idx ? 'now' : '');
        });
      }

      function react(kind, text) {
        mascot.innerHTML = kind === 'happy' ? ART.mascotHappy : (kind === 'party' ? ART.mascotParty : ART.mascotSoft);
        fb.textContent = text;
        fb.className = 'fb-text ' + kind;
      }
      function enableNext(label) {
        next.disabled = false;
        next.classList.remove('disabled');
        next.textContent = label || 'كمل';
        L.locked = false;
        if (nav.isTV()) setTimeout(function () { next.focus(); }, 80);
      }

      function renderExercise(refs) {
        L.locked = false;
        refs.next.disabled = true;
        refs.next.classList.add('disabled');
        refs.next.textContent = 'كمل';
        react('soft', 'ختار الجواب');
        paintSegs();
        refs.body.innerHTML = '';
        var ex = L.plan[L.idx];
        var wrap = el('div', 'ex');
        refs.body.appendChild(wrap);

        if (ex.type === 'hear' || ex.type === 'review') return exHear(ex, wrap, refs);
        if (ex.type === 'word') return exWord(ex, wrap, refs);
        if (ex.type === 'missing') return exMissing(ex, wrap, refs);
        if (ex.type === 'letter') return exLetter(ex, wrap, refs);
        if (ex.type === 'speak') return exSpeak(ex, wrap, refs);
      }

      /* --- common bits --- */
      function instrBar(text, say) {
        var bar = btn('instr', icon('i-speaker') + '<span>' + text + '</span>', 'سمع');
        bar.addEventListener('click', function () { say(); });
        return bar;
      }
      function speakWord(it) {
        if (it.letter) Speak.saySeq(it.letter + '. ' + it.en, { rate: S.slow ? 0.72 : 0.9 });
        else Speak.saySeq(it.en + (it.en.length < 12 ? '. ' + it.en : ''), { rate: S.slow ? 0.72 : 0.9 });
      }
      function optionButton(it, kind) {
        var b = btn('opt', '', it.en);
        b._key = it.key;
        if (kind === 'letter') b.innerHTML = '<span class="letter-tile">' + it.letter + '</span>';
        else if (it.color) b.innerHTML = '<span class="swatch" style="background:' + it.color + '"></span>';
        else if (it.num) b.innerHTML = '<span class="dots">' + new Array(it.num + 1).join('<i></i>') + '</span>';
        else b.innerHTML = art(it.art);
        return b;
      }
      function markCorrect(node, others) {
        node.classList.add('good');
        Array.prototype.forEach.call(others, function (o) { o.disabled = true; o.style.opacity = o === node ? 1 : '.55'; });
      }
      function markWrong(node) {
        node.classList.add('bad');
        setTimeout(function () { node.classList.remove('bad'); }, 600);
      }

      /* --- hear / review: hear a word, pick the picture --- */
      function exHear(ex, wrap, refs) {
        var it = ex.item;
        wrap.appendChild(instrBar(ex.type === 'review' ? 'مراجعة: سمع وختار الصورة' : 'سمع وختار الصورة', function () { speakWord(it); }));
        var opts = optionsFor(it, 4);
        var grid = el('div', 'ex-opts');
        opts.forEach(function (o) {
          var b = optionButton(o);
          b.addEventListener('click', function () { pick(o, b, it, grid, refs); });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
        setTimeout(function () { speakWord(it); }, 260);
      }

      /* --- word: read the word, pick the picture --- */
      function exWord(ex, wrap, refs) {
        var it = ex.item;
        var head = btn('word-big', '<span class="en">' + it.en + '</span>' + (S.hintAr ? '<span class="ar">' + it.ar + '</span>' : ''), it.en);
        head.addEventListener('click', function () { speakWord(it); });
        wrap.appendChild(head);
        var hint = instrBar('ختار الصورة اللي كتطابق الكلمة', function () { speakWord(it); });
        wrap.appendChild(hint);
        var opts = optionsFor(it, 4);
        var grid = el('div', 'ex-opts');
        opts.forEach(function (o) {
          var b = optionButton(o);
          b.addEventListener('click', function () { pick(o, b, it, grid, refs); });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
        setTimeout(function () { speakWord(it); }, 260);
      }

      function pick(o, node, target, grid, refs) {
        if (L.locked) return;
        if (o.key === target.key) {
          L.locked = true;
          markCorrect(node, grid.children);
          sfx.good();
          S.words[target.key] = 1; UI.save();
          window.Progress.addXP(2);
          react('happy', PRAISE[Math.floor(Math.random() * PRAISE.length)]);
          Speak.saySeq('Yes! ' + target.en, { rate: 0.85 });
          enableNext(L.idx + 1 >= L.plan.length ? 'كمّل' : 'كمل');
          setTimeout(function () { if (!L.locked) return; }, 0);
        } else {
          L.wrong++;
          markWrong(node);
          sfx.wrong();
          react('soft', TRY_AGAIN[Math.floor(Math.random() * TRY_AGAIN.length)]);
          var correctNode = null;
          Array.prototype.forEach.call(grid.children, function (n) { if (n._key === target.key) correctNode = n; });
          if (L.wrong >= 2 && correctNode) {
            correctNode.style.boxShadow = '0 0 0 5px rgba(79,170,92,.6), var(--shadow)';
            setTimeout(function () { correctNode.style.boxShadow = ''; }, 2200);
            speakWord(target);
          }
        }
      }

      /* --- missing letter --- */
      function exMissing(ex, wrap, refs) {
        var it = ex.item;
        var word = it.en;
        var pos = 1 + Math.floor(Math.random() * Math.max(1, word.length - 1));
        var missing = word[pos];
        var shown = word.slice(0, pos) + '_' + word.slice(pos + 1);
        wrap.appendChild(instrBar('كمّل الحرف الناقص', function () { speakWord(it); }));
        var line = el('div', 'missing-line');
        line.innerHTML = '<span class="mpic">' + art(it.art) + '</span><span class="mword">' + shown + '</span>';
        wrap.appendChild(line);
        var letters = [];
        letters.push(missing);
        var alpha = 'abcdefghijklmnopqrstuvwxyz'.split('');
        while (letters.length < 4) {
          var cand = alpha[Math.floor(Math.random() * 26)];
          if (letters.indexOf(cand) < 0) letters.push(cand);
        }
        UI.shuffle(letters);
        var grid = el('div', 'ex-opts letters4');
        letters.forEach(function (ch) {
          var b = btn('opt', '', ch);
          b.innerHTML = '<span class="letter-tile">' + ch + '</span>';
          b._key = 'l:' + ch;
          b.addEventListener('click', function () {
            if (L.locked) return;
            if (ch === missing) {
              L.locked = true;
              markCorrect(b, grid.children);
              sfx.good();
              line.querySelector('.mword').textContent = word;
              S.words[it.key] = 1; UI.save(); window.Progress.addXP(2);
              react('happy', 'مزيان! ' + it.en);
              speakWord(it);
              enableNext();
            } else {
              L.wrong++; markWrong(b); sfx.wrong();
              react('soft', TRY_AGAIN[0]);
            }
          });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
        setTimeout(function () { speakWord(it); }, 260);
      }

      /* --- letter sound --- */
      function exLetter(ex, wrap, refs) {
        var it = ex.item;
        wrap.appendChild(instrBar('سمع الحرف و ختارو', function () { Speak.saySeq(it.letter + '. ' + it.letter + '... ' + it.en, { rate: 0.7 }); }));
        var opts = UI.shuffle([it].concat(UI.shuffle(D.LETTERS.filter(function (l) { return l.letter !== it.letter; })).slice(0, 3)));
        var grid = el('div', 'ex-opts letters4');
        opts.forEach(function (o) {
          var b = btn('opt', '<span class="letter-tile">' + o.letter + '</span>', o.letter);
          b.addEventListener('click', function () {
            if (L.locked) return;
            if (o.letter === it.letter) {
              L.locked = true;
              markCorrect(b, grid.children);
              sfx.good();
              S.words[it.key] = 1; UI.save(); window.Progress.addXP(2);
              react('happy', 'Yes! ' + it.letter + ' — ' + it.en);
              Speak.saySeq(it.letter + '. ' + it.en, { rate: 0.8 });
              enableNext();
            } else {
              L.wrong++; markWrong(b); sfx.wrong(); react('soft', TRY_AGAIN[0]);
            }
          });
          grid.appendChild(b);
        });
        wrap.appendChild(grid);
        setTimeout(function () { Speak.saySeq(it.letter + '. ' + it.letter + '... ' + it.en, { rate: 0.7 }); }, 260);
      }

      /* --- speak: listen and repeat. Microphone is opt-in, off by default --- */
      function exSpeak(ex, wrap, refs) {
        var it = ex.item;
        var hasSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
        var tv = nav.isTV();
        var micAvailable = hasSR && !tv;
        var micOn = micAvailable && !!S.mic;

        var head = el('div', 'speak-card');
        head.innerHTML = '<div class="speak-art">' + (it.color ? '<span class="swatch" style="background:' + it.color + '"></span>' : art(it.art)) + '</div>' +
          '<div class="word">' + it.en + '</div>' + (S.hintAr ? '<div class="ar-hint">' + it.ar + '</div>' : '');
        wrap.appendChild(head);

        if (micOn) {
          wrap.appendChild(instrBar('عاود الكلمة بالصوت', function () { speakWord(it); }));
          var mic = btn('mic-btn', icon('i-mic') + '<span>دق و عاود</span>', 'دق و عاود الكلمة');
          var heard = el('div', 'heard', '');
          wrap.appendChild(mic);
          wrap.appendChild(heard);
          wrap.appendChild(el('div', 'warn-line', 'الميكروفون شاعل: الصوت ممكن يمشي لسيرفر المتصفح باش يتعرف على الكلمة.'));
          var listening = false;
          mic.addEventListener('click', function () {
            if (listening || L.locked) return;
            listening = true;
            mic.classList.add('listening');
            heard.textContent = 'كنسمع...';
            var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
            var rec = new SR();
            rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 3; rec.continuous = false;
            var done = false;
            rec.onresult = function (e) {
              done = true; listening = false; mic.classList.remove('listening');
              var alts = [];
              for (var i = 0; i < e.results[0].length; i++) alts.push(e.results[0][i].transcript || '');
              heard.textContent = 'سمعت: ' + (alts[0] || '—');
              var ok = alts.some(function (a) { return similarSaid(a, it.en); });
              if (ok) {
                L.locked = true;
                sfx.good();
                S.words[it.key] = 1; UI.save(); window.Progress.addXP(3);
                react('happy', 'مزيان! نقية بزاف');
                UI.burst();
                Speak.saySeq('Great! ' + it.en, { rate: 0.85 });
                enableNext();
              } else {
                react('soft', 'قريب! عاود مرة أخرى');
                Speak.saySeq(it.en, { rate: 0.7 });
              }
            };
            rec.onerror = function (e) {
              done = true; listening = false; mic.classList.remove('listening');
              heard.textContent = '';
              var err = (e && e.error) || 'error';
              react('soft', err === 'not-allowed' ? 'خاصنا إذن الميكروفون. كمّل بلا ميكروفون' : 'ما سمعتش مزيان. كمّل بلا ميكروفون');
              enableNext('كمّل');
            };
            rec.onend = function () {
              listening = false; mic.classList.remove('listening');
              if (!done) { heard.textContent = ''; enableNext('كمّل'); }
            };
            try { rec.start(); } catch (e) { listening = false; mic.classList.remove('listening'); enableNext('كمّل'); }
          });
          var skip = btn('btn-ghost', 'كمّل بلا ميكروفون');
          skip.addEventListener('click', function () { speakWord(it); enableNext('كمّل'); });
          wrap.appendChild(skip);
          setTimeout(function () { speakWord(it); }, 260);
          return;
        }

        /* no microphone: the exercise is listen and repeat, always finishable */
        wrap.appendChild(instrBar(tv ? 'سمع الكلمة و كمّل' : 'سمع الكلمة و عاودها بالصوت', function () { speakWord(it); }));
        var repeat = btn('btn-primary', 'سمع و عاود');
        repeat.style.background = 'linear-gradient(180deg, #7bd389, #4faa5c)';
        repeat.style.boxShadow = '0 7px 0 #3b8346, 0 12px 22px rgba(79,170,92,.3)';
        var said = el('div', 'heard', '');
        wrap.appendChild(repeat);
        wrap.appendChild(said);
        repeat.addEventListener('click', function () {
          said.textContent = 'سمع مزيان و عاود من بعد';
          Speak.saySeq(it.en + '. ' + it.en, { rate: 0.7 });
          setTimeout(function () { enableNext('كمّل'); }, 900);
        });
        var go = btn('btn-ghost', 'كمّل');
        go.addEventListener('click', function () { speakWord(it); enableNext('كمّل'); });
        wrap.appendChild(go);
        if (micAvailable) {
          var optIn = btn('link-btn', 'شغّل الميكروفون', 'شغّل الميكروفون');
          optIn.addEventListener('click', function () { micConsent(refs); });
          wrap.appendChild(optIn);
        } else if (tv) {
          react('soft', 'فالتلفاز كنكملو بلا ميكروفون');
        }
        setTimeout(function () { speakWord(it); }, 260);
      }

      /* --- microphone consent: explicit press, explains the risk --- */
      function micConsent(refs) {
        var sheet = el('div', 'consent');
        sheet.innerHTML = '<h3>تشغيل الميكروفون</h3>' +
          '<p>إلا شغّلتي الميكروفون، التطبيق كيسمع الكلمة باش يعرف واش نطقتيها مزيان. الصوت اللي كيتسجل ممكن يمشي لسيرفر المتصفح (Google) باش يتعرف على الكلمة. إلا ما بغيتيش، كمّل بلا ميكروفون: التمرين كيتعدى عادي.</p>';
        var acts = el('div', 'consent-actions');
        var yes = btn('btn-primary', 'شغّل الميكروفون');
        yes.style.fontSize = '.95em';
        yes.style.padding = '12px 20px';
        yes.addEventListener('click', function () {
          S.mic = true; UI.save();
          sheet.remove();
          renderExercise(refs);
        });
        var no = btn('btn-ghost', 'لا، كمّل بلا ميكروفون');
        no.addEventListener('click', function () { sheet.remove(); });
        acts.appendChild(yes); acts.appendChild(no);
        sheet.appendChild(acts);
        refs.body.appendChild(sheet);
        setTimeout(function () { no.focus(); }, 60);
      }

      /* --- finish --- */
      function finishLesson() {
        var stars = L.wrong === 0 ? 3 : (L.wrong <= 2 ? 2 : 1);
        var prev = S.lessons[lesson.id] || 0;
        if (stars > prev) S.lessons[lesson.id] = stars;
        lesson.items.forEach(function (it) { S.words[it.key] = 1; });
        window.Progress.addXP(10);
        window.Progress.touchStreak();
        UI.save(); UI.paint();
        sfx.win();
        L.active = false;
        nav.go('celebration', lesson.id);
      }
    }, lesson.ar, { focus: false });
  };

  /* ---------------- celebration ---------------- */
  window.SCREENS.celebration = function (id) {
    var lesson = D.LESSONS.filter(function (l) { return l.id === id; })[0] || D.LESSONS[0];
    var stars = S.lessons[lesson.id] || 1;
    nav.render(function (c) {
      var wrap = el('div', 'celebration');
      var hero = el('div', 'cel-hero');
      hero.innerHTML = '<div class="mascot-party">' + ART.mascotParty + '</div>' +
        '<h1 class="cel-title">أحسنت!</h1>' +
        '<div class="cel-stars">' + new Array(stars + 1).join(ART.star) + '</div>' +
        '<div class="cel-line">' + lesson.ar + ' · ' + lesson.chapterAr + '</div>';
      wrap.appendChild(hero);

      var chips = el('div', 'chips');
      lesson.items.forEach(function (it) {
        var chip = el('div', 'chip');
        chip.innerHTML = '<span class="chip-art">' + (it.color ? '<span class="swatch" style="background:' + it.color + '"></span>' : art(it.art)) + '</span>' +
          '<span class="chip-txt"><b>' + (it.letter ? it.letter + ' · ' : '') + it.en + '</b><span>' + it.ar + '</span></span>';
        chip.addEventListener('click', function () { Speak.saySeq(it.en, { rate: 0.8 }); });
        chip.classList.add('focusable');
        chip.setAttribute('tabindex', '0');
        chips.appendChild(chip);
      });
      wrap.appendChild(el('div', 'cel-sub', 'الكلمات اللي تعلمتها'));
      wrap.appendChild(chips);

      var stats = el('div', 'cel-stats');
      stats.innerHTML = '<div class="cel-stat"><b>+10</b><span>نقطة</span></div>' +
        '<div class="cel-stat"><svg><use href="#i-flame"/></svg><b>' + S.streak + '</b><span>سلسلة</span></div>' +
        '<div class="cel-stat"><svg><use href="#i-star"/></svg><b>' + S.xp + '</b><span>المجموع</span></div>';
      wrap.appendChild(stats);

      var row = el('div', 'cel-actions');
      var nextL = null;
      var idx = D.LESSONS.indexOf(lesson);
      if (idx >= 0 && D.LESSONS[idx + 1]) nextL = D.LESSONS[idx + 1];
      if (nextL) {
        var nb = btn('btn-primary', 'الدرس الجاي');
        nb.addEventListener('click', function () { sfx.tap(); nav.go('lesson', nextL.id); });
        row.appendChild(nb);
      }
      var pb = btn('btn-ghost', 'رجع للدرب');
      pb.addEventListener('click', function () { sfx.tap(); nav.reset('path'); });
      row.appendChild(pb);
      wrap.appendChild(row);
      c.main.appendChild(wrap);
      UI.confetti(wrap);
      Speak.saySeq('Well done! Great job!', { rate: 0.85 });
    }, 'أحسنت!');
  };
})();
