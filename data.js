/* English Star — curriculum: chapters of short lessons, each with its own pictures.
   English is the target language; Arabic is a small meaning hint (standard Arabic). */
(function () {
  var L = [
    ['A', 'apple', 'تفاحة', 'apple'], ['B', 'ball', 'كرة', 'ball'], ['C', 'cat', 'قطة', 'cat'],
    ['D', 'dog', 'كلب', 'dog'], ['E', 'egg', 'بيضة', 'egg'], ['F', 'fish', 'سمكة', 'fish'],
    ['G', 'grapes', 'عنب', 'grapes'], ['H', 'hat', 'قبعة', 'hat'], ['I', 'ice cream', 'مثلجات', 'icecream'],
    ['J', 'juice', 'عصير', 'juice'], ['K', 'key', 'مفتاح', 'key'], ['L', 'lion', 'أسد', 'lion'],
    ['M', 'moon', 'قمر', 'moon'], ['N', 'nose', 'أنف', 'nose'], ['O', 'orange', 'برتقالة', 'orange'],
    ['P', 'pencil', 'قلم رصاص', 'pencil'], ['Q', 'queen', 'ملكة', 'queen'], ['R', 'rabbit', 'أرنب', 'rabbit'],
    ['S', 'sun', 'شمس', 'sun'], ['T', 'tree', 'شجرة', 'tree'], ['U', 'umbrella', 'مظلة', 'umbrella'],
    ['V', 'van', 'شاحنة', 'van'], ['W', 'water', 'ماء', 'water'], ['X', 'xylophone', 'إكسيليفون', 'xylophone'],
    ['Y', 'yo-yo', 'يويو', 'yoyo'], ['Z', 'zebra', 'حمار وحشي', 'zebra']
  ];
  var LETTERS = L.map(function (r) { return { letter: r[0], en: r[1], ar: r[2], art: r[3], kind: 'letter' }; });

  var CH = [
    {
      id: 'hello', ar: 'التحيات', en: 'Greetings', art: 'wave', color: '#e0679a',
      items: [
        { en: 'Hello!', ar: 'مرحباً', art: 'wave' },
        { en: 'Good morning', ar: 'صباح الخير', art: 'sun' },
        { en: 'Thank you', ar: 'شكراً', art: 'heart' },
        { en: 'Please', ar: 'من فضلك', art: 'hand' },
        { en: 'How are you?', ar: 'كيف حالك؟', art: 'question' },
        { en: 'I am fine', ar: 'أنا بخير', art: 'star' },
        { en: 'My name is...', ar: 'اسمي...', art: 'baby' },
        { en: 'Goodbye!', ar: 'إلى اللقاء', art: 'wave' },
        { en: 'I love you', ar: 'أحبك', art: 'heart' },
        { en: 'I want water', ar: 'أريد ماء', art: 'water' },
        { en: 'I am hungry', ar: 'أنا جائع', art: 'bread' },
        { en: 'Let us play', ar: 'هيا نلعب', art: 'ball' }
      ],
      lessons: [
        { ar: 'أول كلمات', keys: ['Hello!', 'Good morning', 'Thank you', 'Please'] },
        { ar: 'سؤال وجواب', keys: ['How are you?', 'I am fine', 'My name is...', 'Goodbye!'] },
        { ar: 'كلام المحبة', keys: ['I love you', 'I want water', 'I am hungry', 'Let us play'] }
      ]
    },
    {
      id: 'colours', ar: 'الألوان', en: 'Colours', art: 'ball', color: '#f08c1e',
      items: [
        { en: 'red', ar: 'أحمر', color: '#e0473d' },
        { en: 'blue', ar: 'أزرق', color: '#4a90d9' },
        { en: 'yellow', ar: 'أصفر', color: '#f7c948' },
        { en: 'green', ar: 'أخضر', color: '#4faa5c' },
        { en: 'orange', ar: 'برتقالي', color: '#f08c1e' },
        { en: 'purple', ar: 'بنفسجي', color: '#8e4fb5' },
        { en: 'pink', ar: 'وردي', color: '#e88fb4' },
        { en: 'brown', ar: 'بني', color: '#a9744f' },
        { en: 'black', ar: 'أسود', color: '#2f3540' },
        { en: 'white', ar: 'أبيض', color: '#f7f5f0' }
      ],
      lessons: [
        { ar: 'ألوان أولى', keys: ['red', 'blue', 'yellow', 'green'] },
        { ar: 'ألوان دافية', keys: ['orange', 'purple', 'pink'] },
        { ar: 'باقي الألوان', keys: ['brown', 'black', 'white'] }
      ]
    },
    {
      id: 'animals', ar: 'الحيوانات', en: 'Animals', art: 'cat', color: '#4faa5c',
      items: [
        { en: 'cat', ar: 'قطة', art: 'cat' },
        { en: 'dog', ar: 'كلب', art: 'dog' },
        { en: 'cow', ar: 'بقرة', art: 'cow' },
        { en: 'sheep', ar: 'خروف', art: 'sheep' },
        { en: 'horse', ar: 'حصان', art: 'horse' },
        { en: 'bird', ar: 'طائر', art: 'bird' },
        { en: 'fish', ar: 'سمكة', art: 'fish' },
        { en: 'lion', ar: 'أسد', art: 'lion' },
        { en: 'elephant', ar: 'فيل', art: 'elephant' },
        { en: 'monkey', ar: 'قرد', art: 'monkey' },
        { en: 'duck', ar: 'بطة', art: 'duck' },
        { en: 'rabbit', ar: 'أرنب', art: 'rabbit' }
      ],
      lessons: [
        { ar: 'حيوانات الدار', keys: ['cat', 'dog', 'cow', 'sheep'] },
        { ar: 'حيوانات الغابة', keys: ['horse', 'bird', 'fish', 'lion'] },
        { ar: 'حيوانات أخرى', keys: ['elephant', 'monkey', 'duck', 'rabbit'] }
      ]
    },
    {
      id: 'food', ar: 'الطعام', en: 'Food', art: 'apple', color: '#e0473d',
      items: [
        { en: 'apple', ar: 'تفاحة', art: 'apple' },
        { en: 'banana', ar: 'موز', art: 'banana' },
        { en: 'bread', ar: 'خبز', art: 'bread' },
        { en: 'milk', ar: 'حليب', art: 'milk' },
        { en: 'water', ar: 'ماء', art: 'water' },
        { en: 'egg', ar: 'بيضة', art: 'egg' },
        { en: 'cheese', ar: 'جبن', art: 'cheese' },
        { en: 'orange', ar: 'برتقالة', art: 'orange' },
        { en: 'cake', ar: 'كعكة', art: 'cake' },
        { en: 'rice', ar: 'أرز', art: 'rice' }
      ],
      lessons: [
        { ar: 'فطور', keys: ['apple', 'banana', 'bread'] },
        { ar: 'شرب', keys: ['milk', 'water', 'egg'] },
        { ar: 'غدا', keys: ['cheese', 'orange', 'cake', 'rice'] }
      ]
    },
    {
      id: 'family', ar: 'العائلة', en: 'Family', art: 'mother', color: '#8e4fb5',
      items: [
        { en: 'mother', ar: 'أم', art: 'mother' },
        { en: 'father', ar: 'أب', art: 'father' },
        { en: 'sister', ar: 'أخت', art: 'sister' },
        { en: 'brother', ar: 'أخ', art: 'brother' },
        { en: 'baby', ar: 'رضيع', art: 'baby' },
        { en: 'grandmother', ar: 'جدة', art: 'grandmother' },
        { en: 'grandfather', ar: 'جد', art: 'grandfather' }
      ],
      lessons: [
        { ar: 'الدار', keys: ['mother', 'father', 'sister', 'brother'] },
        { ar: 'الكبار', keys: ['baby', 'grandmother', 'grandfather'] }
      ]
    },
    {
      id: 'body', ar: 'الجسم', en: 'Body', art: 'hand', color: '#4a90d9',
      items: [
        { en: 'hand', ar: 'يد', art: 'hand' },
        { en: 'eye', ar: 'عين', art: 'eye' },
        { en: 'nose', ar: 'أنف', art: 'nose' },
        { en: 'mouth', ar: 'فم', art: 'mouth' },
        { en: 'ear', ar: 'أذن', art: 'ear' },
        { en: 'foot', ar: 'قدم', art: 'foot' }
      ],
      lessons: [
        { ar: 'الوجه', keys: ['hand', 'eye', 'nose'] },
        { ar: 'باقي الجسم', keys: ['mouth', 'ear', 'foot'] }
      ]
    },
    {
      id: 'numbers', ar: 'الأرقام', en: 'Numbers', art: 'star', color: '#f7c948',
      items: [
        { en: 'one', ar: 'واحد', num: 1 }, { en: 'two', ar: 'اثنان', num: 2 },
        { en: 'three', ar: 'ثلاثة', num: 3 }, { en: 'four', ar: 'أربعة', num: 4 },
        { en: 'five', ar: 'خمسة', num: 5 }, { en: 'six', ar: 'ستة', num: 6 },
        { en: 'seven', ar: 'سبعة', num: 7 }, { en: 'eight', ar: 'ثمانية', num: 8 },
        { en: 'nine', ar: 'تسعة', num: 9 }, { en: 'ten', ar: 'عشرة', num: 10 }
      ],
      lessons: [
        { ar: 'من واحد لثلاثة', keys: ['one', 'two', 'three'] },
        { ar: 'من ربعة لستة', keys: ['four', 'five', 'six'] },
        { ar: 'من سبعة لعشرة', keys: ['seven', 'eight', 'nine', 'ten'] }
      ]
    },
    {
      id: 'letters', ar: 'الحروف', en: 'Letters', art: 'book', color: '#5b8def',
      items: LETTERS,
      letters: true,
      lessons: [
        { ar: 'A — F', keys: ['A', 'B', 'C', 'D', 'E', 'F'] },
        { ar: 'G — L', keys: ['G', 'H', 'I', 'J', 'K', 'L'] },
        { ar: 'M — R', keys: ['M', 'N', 'O', 'P', 'Q', 'R'] },
        { ar: 'S — Z', keys: ['S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'] }
      ]
    }
  ];

  /* songs stay as a bonus */
  var SONGS = [
    { id: 'abc', title: 'ABC Song', ar: 'أغنية الحروف', art: 'book',
      lines: ['A, B, C, D, E, F, G', 'H, I, J, K, L, M, N, O, P', 'Q, R, S, T, U and V', 'W, X, Y and Z', 'Now I know my A B C', 'Next time won\u2019t you sing with me'] },
    { id: 'twinkle', title: 'Twinkle Twinkle', ar: 'نجمة صغيرة', art: 'star',
      lines: ['Twinkle, twinkle, little star', 'How I wonder what you are', 'Up above the world so high', 'Like a diamond in the sky', 'Twinkle, twinkle, little star', 'How I wonder what you are'] },
    { id: 'head', title: 'Head and Shoulders', ar: 'الرأس والكتفان', art: 'hand',
      lines: ['Head, shoulders, knees and toes', 'Knees and toes', 'Head, shoulders, knees and toes', 'Knees and toes', 'And eyes, and ears, and mouth, and nose', 'Head, shoulders, knees and toes'] },
    { id: 'happy', title: 'If You Are Happy', ar: 'إذا كنت سعيداً', art: 'heart',
      lines: ['If you are happy and you know it, clap your hands', 'If you are happy and you know it, clap your hands', 'If you are happy and you know it', 'And you really want to show it', 'If you are happy and you know it, clap your hands'] }
  ];

  /* build flat indexes and a single ordered lesson list (the trail) */
  var BY_KEY = {};
  var ORDER = [];
  CH.forEach(function (ch, ci) {
    ch.items.forEach(function (it) {
      var key = ch.id + ':' + (it.letter || it.en);
      BY_KEY[key] = it;
      it.key = key;
      it.chapter = ch.id;
    });
    ch.lessons.forEach(function (ls, li) {
      ls.id = ch.id + '-' + li;
      ls.chapter = ch.id;
      ls.chapterAr = ch.ar;
      ls.color = ch.color;
      ls.index = ORDER.length;
      ls.items = ls.keys.map(function (k) { return BY_KEY[ch.id + ':' + k]; }).filter(Boolean);
      ORDER.push(ls);
    });
  });

  window.DATA = {
    CHAPTERS: CH,
    LESSONS: ORDER,
    BY_KEY: BY_KEY,
    LETTERS: LETTERS,
    SONGS: SONGS,
    STARS_PER_STICKER: 10
  };
})();
