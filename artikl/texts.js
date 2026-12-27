/* Ilovadagi hamma yozuv shu faylda. Matnni o'zgartirish uchun faqat shu yerga tegish kifoya.
   {n}, {ok}, {w} kabi belgilar o'rniga ilova son yoki so'z qo'yadi. */
window.T = {
  home: {
    title: 'Artiklni yod oling',
    sub: 'Nemischa otlar der, die yoki das bilan birga esda qoladi.',
    soon: 'Yaqinda ochiladi',
    known: '{ok} / {n} ta so‘z yod bo‘ldi',
    review: 'Bugungi takrorlash',
    reviewSub: '{n} ta so‘z qaytib keldi',
    mistakes: 'Mening xatolarim',
    mistakesSub: '{n} ta qiyin so‘z',
    mistakesNone: 'Hozircha xato yo‘q',
  },
  level: { title: 'A1', sub: '24 ta Lektion. O‘zingiz o‘tayotgan darsni tanlang.', empty: 'So‘zlari hali qo‘shilmagan', words: '{n} ta ot' },

  /* raundlar */
  rounds: {
    1: { name: 'Yodlayman', sub: 'Kartochkalar va savatlar', intro: '{n} ta so‘z. Artiklini eslang, keyin bosib tekshiring.', done: 'Tugatildi: {n} tadan {ok} tasi “Yodladim”da' },
    2: { name: 'Topaman', sub: 'der, die yoki das?', intro: 'Endi rostini ko‘ramiz! der, die yoki das?', done: 'Tugatildi: {n} tadan {ok} tasi to‘g‘ri' },
    3: { name: 'Gapda ishlataman', sub: 'Mini test: bo‘sh joyni to‘ldirish', intro: 'Oxirgi qadam: bo‘sh joyni to‘ldiring.', done: 'Tugatildi: {n} tadan {ok} tasi to‘g‘ri' },
  },
  round: '{n}-raund',
  start: 'Boshlash', paused: 'Tugatilmagan: {n} tadan {i} tasi o‘tildi',
  locked: 'Avval {n}-raundni tugating',
  allWords: 'Hamma so‘zlar',
  extra: { title: 'Qo‘shimcha so‘zlar', sub: 'Darsda kamroq uchraydi, yodlash ixtiyoriy.', cards: 'Yodlayman', quiz: 'Topaman' },

  /* 1-raund savatlari */
  bins: { a: 'Artiklini yodlayman', t: 'Ma’nosini yodlayman', ok: 'Yodladim' },
  hint: [
    'Artiklini eslang, keyin kartochkani bosing',
    'Ma’nosini eslang, keyin yana bosing',
    'Kartochkani savatga suring yoki savatni bosing',
  ],
  openFirst: 'Avval kartochkani oching',
  undo: 'Oldingisiga qaytish',

  /* javobdan keyingi gaplar: bir nechta bo'lsa, navbat bilan chiqadi */
  right: ['To‘g‘ri!', 'Barakalla!', 'Qoyil!', 'Zo‘r!'],
  wrong: 'To‘g‘risi:',
  noRule: 'Buni yana qaytaramiz',
  streak: { 5: 'Ketma-ket 5 ta! 🔥', 10: '10 ta xatosiz. Ustasi bo‘lib ketdingiz!' },
  next: 'Davom etish',
  glossHint: 'Notanish so‘z bo‘lsa, ustiga bosing',

  /* raund oxiri: birinchi mos kelgan qator olinadi, min = foiz. say ro'yxatidan bittasi chiqadi */
  result: {
    score: '{n} tadan {ok} ta topdingiz',
    levels: [
      { min: 100, say: ['Bilagi zo‘r birni yiqar, bilimi zo‘r mingni.'] },
      { min: 50, say: ['Toma-toma ko‘l bo‘lur.', 'Harakatda barakat.'] },
      { min: 0, say: ['Yiqilgan kurashga to‘ymas.', 'Ko‘z qo‘rqoq, qo‘l botir.'] },
    ],
    missed: 'Yodlaydiganlaringiz',
    retry: 'Qolgan {n} tasini yodlayman',
    next: '{n}-raund: {w}', nextL: 'Keyingi Lektion',
    back: 'Lektionga qaytish', home: 'Bosh sahifa',
    later: 'Bu so‘zlar ertaga takrorlashga yana chiqadi.',
  },

  /* xato haqida yozish */
  report: {
    link: 'Xato bormi?', home: 'Bizga yozing', homeSub: 'Xato ko‘rdingizmi yoki taklifingiz bormi?',
    title: 'Nimasi noto‘g‘ri?', homeTitle: 'Bizga yozing',
    ph: 'Qisqacha yozing (ixtiyoriy)', homePh: 'Xabaringiz',
    send: 'Yuborish', sending: 'Yuborilmoqda…', close: 'Yopish',
    ok: 'Rahmat! Xabaringiz yetib keldi.', empty: 'Avval xabaringizni yozing.',
    limit: 'Bugun ko‘p yozdingiz, rahmat! Keyinroq yana yozishingiz mumkin.', fail: 'Yuborilmadi. Internetni tekshirib, yana bosing.',
  },

  /* boshqa Lektion ochilganda chiqadigan obuna oynasi */
  gate: {
    title: 'Botimiz sizga manzur kelayotganidan xursandmiz!',
    text: 'Davom etish uchun nemis tili kanalimizga obuna bo‘lib qo‘ying.',
    channel: 'Kanalga o‘tish', done: 'Obuna bo‘ldim', checking: 'Tekshirilmoqda…', opening: 'Ochilmoqda',
    no: 'Obunangiz hali ko‘rinmadi. Kanalga obuna bo‘lib, yana bosing.',
    inBot: 'Telegramda ochish',
  },

  mistakes: {
    title: 'Mening xatolarim',
    empty: 'Bu yerda yodlashingiz kerak bo‘lgan so‘zlar yig‘iladi. Hozircha bo‘sh.',
    a: 'Artiklini yodlayman', t: 'Ma’nosini yodlayman', go: 'Mashq qilish',
    note: 'So‘zni mashqda to‘g‘ri topsangiz, bu ro‘yxatdan chiqadi.',
  },
  plural: 'Ko‘pligi: {w}', noPlural: 'Ko‘pligi odatda ishlatilmaydi',
  listen: 'Tinglash', back: 'Orqaga',
};
