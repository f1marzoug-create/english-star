/* Curriculum data. English is the target language; Arabic is a small hint. */
(function () {
  /* 26 letters: letter, word, Arabic meaning, art key */
  const LETTERS = [
    ['A', 'apple', 'تفاحة', 'apple'],
    ['B', 'ball', 'كرة', 'ball'],
    ['C', 'cat', 'قط', 'cat'],
    ['D', 'dog', 'كلب', 'dog'],
    ['E', 'egg', 'بيضة', 'egg'],
    ['F', 'fish', 'حوتة', 'fish'],
    ['G', 'grapes', 'عنب', 'grapes'],
    ['H', 'hat', 'قبعة', 'hat'],
    ['I', 'ice cream', 'مثلجات', 'icecream'],
    ['J', 'juice', 'عصير', 'juice'],
    ['K', 'key', 'ساروت', 'key'],
    ['L', 'lion', 'سبع', 'lion'],
    ['M', 'moon', 'قمر', 'moon'],
    ['N', 'nose', 'نيف', 'nose'],
    ['O', 'orange', 'ليمون', 'orange'],
    ['P', 'pencil', 'قلم', 'pencil'],
    ['Q', 'queen', 'ملكة', 'queen'],
    ['R', 'rabbit', 'أرنب', 'rabbit'],
    ['S', 'sun', 'شمس', 'sun'],
    ['T', 'tree', 'شجرة', 'tree'],
    ['U', 'umbrella', 'مظلة', 'umbrella'],
    ['V', 'van', 'طوموبيل', 'van'],
    ['W', 'water', 'ما', 'water'],
    ['X', 'xylophone', 'كسيلوفون', 'xylophone'],
    ['Y', 'yo-yo', 'يويو', 'yoyo'],
    ['Z', 'zebra', 'حمار وحشي', 'zebra'],
  ].map(function (r) { return { letter: r[0], word: r[1], ar: r[2], art: r[3] }; });

  /* Word categories. Each item: en, ar, art (or colour/hex, or number) */
  const CATEGORIES = [
    {
      id: 'colours', en: 'Colours', ar: 'الألوان', art: 'ball',
      items: [
        { en: 'red', ar: 'حمر', color: '#e0473d' },
        { en: 'blue', ar: 'زرق', color: '#4a90d9' },
        { en: 'yellow', ar: 'صفر', color: '#f7c948' },
        { en: 'green', ar: 'خضر', color: '#4faa5c' },
        { en: 'orange', ar: 'برتقالي', color: '#f08c1e' },
        { en: 'purple', ar: 'موف', color: '#8e4fb5' },
        { en: 'pink', ar: 'وردي', color: '#e88fb4' },
        { en: 'brown', ar: 'بني', color: '#a9744f' },
        { en: 'black', ar: 'كحل', color: '#2f3540' },
        { en: 'white', ar: 'بيض', color: '#f7f5f0' },
      ],
    },
    {
      id: 'numbers', en: 'Numbers', ar: 'الأرقام', art: 'star',
      items: [
        { en: 'one', ar: 'واحد', num: 1 },
        { en: 'two', ar: 'جوج', num: 2 },
        { en: 'three', ar: 'تلاتة', num: 3 },
        { en: 'four', ar: 'ربعة', num: 4 },
        { en: 'five', ar: 'خمسة', num: 5 },
        { en: 'six', ar: 'ستة', num: 6 },
        { en: 'seven', ar: 'سبعة', num: 7 },
        { en: 'eight', ar: 'تمنية', num: 8 },
        { en: 'nine', ar: 'تسعة', num: 9 },
        { en: 'ten', ar: 'عشرة', num: 10 },
      ],
    },
    {
      id: 'animals', en: 'Animals', ar: 'الحيوانات', art: 'cat',
      items: [
        { en: 'cat', ar: 'قط', art: 'cat' },
        { en: 'dog', ar: 'كلب', art: 'dog' },
        { en: 'cow', ar: 'بقرة', art: 'cow' },
        { en: 'sheep', ar: 'خروف', art: 'sheep' },
        { en: 'horse', ar: 'عود', art: 'horse' },
        { en: 'bird', ar: 'طير', art: 'bird' },
        { en: 'fish', ar: 'حوتة', art: 'fish' },
        { en: 'lion', ar: 'سبع', art: 'lion' },
        { en: 'elephant', ar: 'فيل', art: 'elephant' },
        { en: 'monkey', ar: 'قرد', art: 'monkey' },
        { en: 'duck', ar: 'بطة', art: 'duck' },
        { en: 'rabbit', ar: 'أرنب', art: 'rabbit' },
      ],
    },
    {
      id: 'family', en: 'Family', ar: 'العائلة', art: 'mother',
      items: [
        { en: 'mother', ar: 'ماما', art: 'mother' },
        { en: 'father', ar: 'بابا', art: 'father' },
        { en: 'sister', ar: 'أخت', art: 'sister' },
        { en: 'brother', ar: 'خويا', art: 'brother' },
        { en: 'baby', ar: 'بيبي', art: 'baby' },
        { en: 'grandmother', ar: 'ميمتي', art: 'grandmother' },
        { en: 'grandfather', ar: 'جدي', art: 'grandfather' },
      ],
    },
    {
      id: 'food', en: 'Food', ar: 'الماكلة', art: 'apple',
      items: [
        { en: 'apple', ar: 'تفاحة', art: 'apple' },
        { en: 'banana', ar: 'بنان', art: 'banana' },
        { en: 'bread', ar: 'خبز', art: 'bread' },
        { en: 'milk', ar: 'حليب', art: 'milk' },
        { en: 'water', ar: 'ما', art: 'water' },
        { en: 'egg', ar: 'بيضة', art: 'egg' },
        { en: 'cheese', ar: 'فرماج', art: 'cheese' },
        { en: 'orange', ar: 'ليمون', art: 'orange' },
        { en: 'cake', ar: 'كيك', art: 'cake' },
        { en: 'rice', ar: 'روز', art: 'rice' },
      ],
    },
    {
      id: 'body', en: 'Body', ar: 'الجسم', art: 'hand',
      items: [
        { en: 'hand', ar: 'يد', art: 'hand' },
        { en: 'eye', ar: 'عين', art: 'eye' },
        { en: 'nose', ar: 'نيف', art: 'nose' },
        { en: 'mouth', ar: 'فم', art: 'mouth' },
        { en: 'ear', ar: 'ودن', art: 'ear' },
        { en: 'foot', ar: 'رجل', art: 'foot' },
      ],
    },
  ];

  /* Simple phrases: en, ar, art */
  const PHRASES = [
    { en: 'Hello!', ar: 'السلام', art: 'wave' },
    { en: 'Good morning', ar: 'صباح الخير', art: 'sun' },
    { en: 'Thank you', ar: 'شكرا', art: 'heart' },
    { en: 'Please', ar: 'عافاك', art: 'hand' },
    { en: 'How are you?', ar: 'كيف حالك', art: 'question' },
    { en: 'I am fine', ar: 'أنا بخير', art: 'star' },
    { en: 'My name is...', ar: 'سميتي', art: 'baby' },
    { en: 'I want water', ar: 'بغيت ما', art: 'water' },
    { en: 'I am hungry', ar: 'أنا جيعان', art: 'bread' },
    { en: 'I love you', ar: 'كنبغيك', art: 'heart' },
    { en: 'Goodbye!', ar: 'بسلامة', art: 'wave' },
    { en: 'Let us play', ar: 'يلا نلعبو', art: 'ball' },
  ];

  /* Songs: each line is spoken; keep them short and rhythmic. */
  const SONGS = [
    {
      id: 'abc',
      title: 'ABC Song',
      ar: 'أغنية الحروف',
      art: 'book',
      lines: [
        'A, B, C, D, E, F, G',
        'H, I, J, K, L, M, N, O, P',
        'Q, R, S, T, U and V',
        'W, X, Y and Z',
        'Now I know my A B C',
        'Next time won\u2019t you sing with me',
      ],
    },
    {
      id: 'twinkle',
      title: 'Twinkle Twinkle',
      ar: 'نجمة صغيرة',
      art: 'star',
      lines: [
        'Twinkle, twinkle, little star',
        'How I wonder what you are',
        'Up above the world so high',
        'Like a diamond in the sky',
        'Twinkle, twinkle, little star',
        'How I wonder what you are',
      ],
    },
    {
      id: 'head',
      title: 'Head and Shoulders',
      ar: 'الراس والكتاف',
      art: 'hand',
      lines: [
        'Head, shoulders, knees and toes',
        'Knees and toes',
        'Head, shoulders, knees and toes',
        'Knees and toes',
        'And eyes, and ears, and mouth, and nose',
        'Head, shoulders, knees and toes',
      ],
    },
    {
      id: 'happy',
      title: 'If You Are Happy',
      ar: 'إذا كنت فرحان',
      art: 'heart',
      lines: [
        'If you are happy and you know it, clap your hands',
        'If you are happy and you know it, clap your hands',
        'If you are happy and you know it',
        'And you really want to show it',
        'If you are happy and you know it, clap your hands',
      ],
    },
  ];

  /* Stickers earned with stars */
  const STICKERS = [
    { art: 'star', en: 'star' },
    { art: 'ball', en: 'ball' },
    { art: 'cat', en: 'cat' },
    { art: 'sun', en: 'sun' },
    { art: 'heart', en: 'heart' },
    { art: 'medal', en: 'medal' },
    { art: 'rocket', en: 'rocket' },
    { art: 'crown', en: 'crown' },
    { art: 'trophy', en: 'trophy' },
    { art: 'gift', en: 'gift' },
  ];

  window.DATA = {
    LETTERS: LETTERS,
    CATEGORIES: CATEGORIES,
    PHRASES: PHRASES,
    SONGS: SONGS,
    STICKERS: STICKERS,
    STARS_PER_STICKER: 10,
  };
})();
