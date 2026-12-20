/* Curriculum data. English is the target language; Arabic is a small hint. */
(function () {
  /* 26 letters: letter, word, Arabic meaning, art key */
  const LETTERS = [
    ['A', 'apple', 'تفاحة', 'apple'],
    ['B', 'ball', 'كرة', 'ball'],
    ['C', 'cat', 'قطة', 'cat'],
    ['D', 'dog', 'كلب', 'dog'],
    ['E', 'egg', 'بيضة', 'egg'],
    ['F', 'fish', 'سمكة', 'fish'],
    ['G', 'grapes', 'عنب', 'grapes'],
    ['H', 'hat', 'قبعة', 'hat'],
    ['I', 'ice cream', 'مثلجات', 'icecream'],
    ['J', 'juice', 'عصير', 'juice'],
    ['K', 'key', 'مفتاح', 'key'],
    ['L', 'lion', 'أسد', 'lion'],
    ['M', 'moon', 'قمر', 'moon'],
    ['N', 'nose', 'أنف', 'nose'],
    ['O', 'orange', 'برتقالة', 'orange'],
    ['P', 'pencil', 'قلم رصاص', 'pencil'],
    ['Q', 'queen', 'ملكة', 'queen'],
    ['R', 'rabbit', 'أرنب', 'rabbit'],
    ['S', 'sun', 'شمس', 'sun'],
    ['T', 'tree', 'شجرة', 'tree'],
    ['U', 'umbrella', 'مظلة', 'umbrella'],
    ['V', 'van', 'شاحنة', 'van'],
    ['W', 'water', 'ماء', 'water'],
    ['X', 'xylophone', 'إكسيليفون', 'xylophone'],
    ['Y', 'yo-yo', 'يويو', 'yoyo'],
    ['Z', 'zebra', 'حمار وحشي', 'zebra'],
  ].map(function (r) { return { letter: r[0], word: r[1], ar: r[2], art: r[3] }; });

  /* Word categories. Each item: en, ar, art (or colour/hex, or number) */
  const CATEGORIES = [
    {
      id: 'colours', en: 'Colours', ar: 'الألوان', art: 'ball',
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
        { en: 'white', ar: 'أبيض', color: '#f7f5f0' },
      ],
    },
    {
      id: 'numbers', en: 'Numbers', ar: 'الأرقام', art: 'star',
      items: [
        { en: 'one', ar: 'واحد', num: 1 },
        { en: 'two', ar: 'اثنان', num: 2 },
        { en: 'three', ar: 'ثلاثة', num: 3 },
        { en: 'four', ar: 'أربعة', num: 4 },
        { en: 'five', ar: 'خمسة', num: 5 },
        { en: 'six', ar: 'ستة', num: 6 },
        { en: 'seven', ar: 'سبعة', num: 7 },
        { en: 'eight', ar: 'ثمانية', num: 8 },
        { en: 'nine', ar: 'تسعة', num: 9 },
        { en: 'ten', ar: 'عشرة', num: 10 },
      ],
    },
    {
      id: 'animals', en: 'Animals', ar: 'الحيوانات', art: 'cat',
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
        { en: 'rabbit', ar: 'أرنب', art: 'rabbit' },
      ],
    },
    {
      id: 'family', en: 'Family', ar: 'العائلة', art: 'mother',
      items: [
        { en: 'mother', ar: 'أم', art: 'mother' },
        { en: 'father', ar: 'أب', art: 'father' },
        { en: 'sister', ar: 'أخت', art: 'sister' },
        { en: 'brother', ar: 'أخ', art: 'brother' },
        { en: 'baby', ar: 'رضيع', art: 'baby' },
        { en: 'grandmother', ar: 'جدة', art: 'grandmother' },
        { en: 'grandfather', ar: 'جد', art: 'grandfather' },
      ],
    },
    {
      id: 'food', en: 'Food', ar: 'الطعام', art: 'apple',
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
        { en: 'rice', ar: 'أرز', art: 'rice' },
      ],
    },
    {
      id: 'body', en: 'Body', ar: 'الجسم', art: 'hand',
      items: [
        { en: 'hand', ar: 'يد', art: 'hand' },
        { en: 'eye', ar: 'عين', art: 'eye' },
        { en: 'nose', ar: 'أنف', art: 'nose' },
        { en: 'mouth', ar: 'فم', art: 'mouth' },
        { en: 'ear', ar: 'أذن', art: 'ear' },
        { en: 'foot', ar: 'قدم', art: 'foot' },
      ],
    },
  ];

  /* Simple phrases: en, ar, art */
  const PHRASES = [
    { en: 'Hello!', ar: 'مرحباً', art: 'wave' },
    { en: 'Good morning', ar: 'صباح الخير', art: 'sun' },
    { en: 'Thank you', ar: 'شكراً', art: 'heart' },
    { en: 'Please', ar: 'من فضلك', art: 'hand' },
    { en: 'How are you?', ar: 'كيف حالك؟', art: 'question' },
    { en: 'I am fine', ar: 'أنا بخير', art: 'star' },
    { en: 'My name is...', ar: 'اسمي...', art: 'baby' },
    { en: 'I want water', ar: 'أريد ماء', art: 'water' },
    { en: 'I am hungry', ar: 'أنا جائع', art: 'bread' },
    { en: 'I love you', ar: 'أحبك', art: 'heart' },
    { en: 'Goodbye!', ar: 'إلى اللقاء', art: 'wave' },
    { en: 'Let us play', ar: 'هيا نلعب', art: 'ball' },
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
      ar: 'الرأس والكتفان',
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
      ar: 'إذا كنت سعيداً',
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
