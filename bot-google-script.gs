// 90/90/1 chellenj boti — Google Apps Script versiyasi.
// Ertalab 7:00 va kechqurun 19:00 (faqat bugun belgilamaganlarga) holatga qarab eslatma.
// 90 daqiqalik taymer tugaganda (ilova yopiq bo'lsa ham) bot xabar beradi.
// /start -> salom va "Chellenjni ochish" tugmasi (har xabarga faqat bir marta javob).
// Mini App har bir obunachining holatini yuborib turadi, bot har kuni ertalab
// shu holatga qarab shaxsiy eslatma yozadi. /stop eslatmani o'chiradi.
// Sozlamalar: Project Settings -> Script Properties -> BOT_TOKEN, WEBAPP_URL.

var APP_URL = 'https://islambeyck-ai.github.io/chellenj/';
var REMIND_HOUR = 7;   // ertalabki eslatma soati (loyiha vaqt zonasi: Toshkent)
var EVENING_HOUR = 19; // kechki eslatma: faqat bugun hali belgilamaganlarga

var WELCOME =
  'Assalomu alaykum, {name}! 👋\n\n' +
  '<b>90/90/1 chellenji</b>ga xush kelibsiz.\n\n' +
  'Qoida oddiy: 90 kun davomida har kuni ertalabki birinchi 90 daqiqani bitta eng muhim maqsadingizga bering.\n\n' +
  'Ilova ichida 90 daqiqalik taymer, 90 katakli jadval va statistikangiz bor. ' +
  'Belgilaringiz faqat sizning Telegram hisobingizda saqlanadi.\n\n' +
  'Har kuni ertalab holatingizga qarab qisqa xabar yozib turaman. Kerak bo‘lmasa, /stop deb yozing.\n\n' +
  'Boshlash uchun pastdagi tugmani bosing 👇';

var HELP = 'Chellenjni ochish uchun pastdagi tugmani bosing 👇';

// {name} ism, {n} ketma-ket kunlar, {day} bugungi kun raqami, {done} jami bajarilgan, {left} qolgan kun, {goal} maqsad
// Har bir holat uchun ko'p xil matn: bitta odamga hammasi aylanib chiqmaguncha takrorlanmaydi.
var MSG = {
  // ERTALAB: kecha ham qilgan (seriya davom etyapti)
  streak: [
    '{name}, kecha ham bajardingiz, ketma-ket {n} kun bo‘ldi! 🔥 Bugun {day}-kun. Seriyani davom ettiramiz.',
    'Xayrli tong, {name}! {n} kun ketma-ket — bu tasodif emas, bu sizning tanlovingiz. Bugun ham shunday tanlaymiz. 💪',
    '{name}, {n} kunlik seriya odatga aylanyapti. Endi uni to‘xtatish qiyinroq bo‘ladi, davom eting. 🙂',
    'Kecha ham qildingiz. "{goal}" yo‘lida {done} kun ortda qoldi. Bugungi 90 daqiqa ham shu ro‘yxatga qo‘shilsin. ✅',
    '{name}, ertalabki 90 daqiqa — kunning eng qimmat vaqti. Siz uni {n} kundan beri to‘g‘ri sarflayapsiz. 👏',
    'Assalomu alaykum, {name}! Bugun {day}-kun. Har bir to‘ldirilgan katak — o‘zingizga bergan va bajargan va’da. 🟥',
    '{name}, ko‘pchilik 3-kunda to‘xtaydi. Siz {n}-kunni yopdingiz. Bu ham bir natija. 🔥',
    'Xayrli tong! Kayfiyat bo‘lmasa ham, faqat taymerni yoqing. Birinchi 10 daqiqadan keyin o‘zi ketadi. ⏱',
    '{name}, natija darrov ko‘rinmaydi, lekin har kuni yig‘ilyapti. Bugun ham bir g‘isht qo‘yamiz. 🧱',
    '{n} kun ketma-ket! {left} kun qoldi. {name}, shu tezlikda ketsangiz, marra yaqin. 🏁',
    '{name}, bugun eng muhim ishni birinchi qiling, qolganlari keyin. Kechagidek. 🙂',
    'Ertalab fikr eng tiniq bo‘ladi. {name}, uni bugun ham "{goal}"ga bering. 🧠',
    '{name}, seriyangiz {n} kun. Bugun uni {n}+1 qilish faqat 90 daqiqa uzoqlikda. ⏳',
    'Xayrli tong, {name}! Siz kechagi o‘zingizdan bir qadam oldindasiz. Bugun yana bir qadam. 👣',
    '{name}, intizom — bu har kuni kichik va’dani bajarish. Siz buni {n} kundan beri qilyapsiz. Davom! 💪'
  ],
  // ERTALAB: kecha qilmagan (1 kun o'tkazib yuborgan)
  missed1: [
    '{name}, kecha bo‘lmadi — bu normal, hamma bilan bo‘ladi. Eng muhimi, ketma-ket 2 kun qoldirmaslik. Bugun qaytamiz! 💪',
    'Xayrli tong, {name}! Bir kun tanaffus hech narsani buzmaydi. Ikkinchi kun esa odatni buzadi. Shuning uchun bugun albatta. 🙂',
    '{name}, kecha o‘tkazib yuborgan bo‘lsangiz ham, bugun qilavering. Allaqachon {done} kun bajargansiz, bu yo‘qolmaydi. ✅',
    'Assalomu alaykum, {name}! Kechagi kunni o‘ylamang, bugungisini yuting. 90 daqiqa yetarli. ⏱',
    '{name}, eng kuchli odamlar ham yiqiladi. Farqi — ular ertasi kuni turib ketadi. Bugun aynan o‘sha kun. 🌱',
    'Bitta qoldirilgan kun — bu xato emas, bu inson ekaningiz. {name}, bugun yana yo‘lga qaytamiz. 🙂',
    '{name}, qoida oddiy: hech qachon ikki kun ketma-ket emas. Bugun qilsangiz, hammasi joyida. 👍',
    'Xayrli tong! Kecha bo‘lmagan bo‘lsa, bugun ikki baravar qilish shart emas. Faqat odatdagi 90 daqiqa. 🙂',
    '{name}, "{goal}" sizni kutyapti. Kecha dam oldi, bugun yana birga ishlaymiz. 💪',
    'Hayot ba’zan rejani buzadi. {name}, muhimi rejaga qaytish. Bugun {day}-kun. 🗓',
    '{name}, o‘zingizni ayblamang. Shunchaki taymerni yoqing va boshlang. Qolgani o‘zi keladi. ⏱',
    'Assalomu alaykum! Bir kunlik tanaffusdan keyin qaytish — eng muhim mahorat. {name}, bugun shuni mashq qilamiz. 🙂',
    '{name}, siz allaqachon {done} kun qilgansiz. Bitta kun buni o‘chira olmaydi. Bugun davom etamiz. ✅',
    'Xayrli tong, {name}! Kechagisi o‘tdi. Bugungi katak hali bo‘sh va uni faqat siz to‘ldira olasiz. 🟥',
    '{name}, 90 kunlik yo‘lda bir-ikki chuqurcha bo‘ladi. Asosiysi, yo‘ldan chiqmaslik. Bugun yana yo‘ldamiz. 🛣'
  ],
  // ERTALAB: 2 kun va undan ko'p qilmagan
  missedMany: [
    '{name}, bir necha kun tanaffus bo‘ldi. Hechqisi yo‘q, muhimi qaytish. Siz allaqachon {done} kun bajargansiz, bugun yana bittasini qo‘shamizmi? 🌱',
    'Assalomu alaykum, {name}! Chellenj sizni kutyapti. Kattasini o‘ylamang, faqat bugungi 90 daqiqani qiling. 🙂',
    '{name}, odat qayta boshlashdan qo‘rqmaydiganlarniki. "{goal}" hali ham kutyapti. Bugun bitta qadam? 👣',
    'Xayrli tong, {name}! Qayta boshlash uyat emas. Uyat — umuman boshlamaslik. Bugun boshlaymiz. 💪',
    '{name}, motivatsiyani kutmang. Harakat qiling, motivatsiya ortidan o‘zi keladi. 90 daqiqa, xolos. ⏱',
    '{name}, siz to‘xtagan joydan davom etishingiz mumkin. Jadvalingizdagi {done} ta qizil katak buni isbotlaydi. 🟥',
    'Assalomu alaykum! Bugun yangi boshlanish uchun yaxshi kun. {name}, birgina 90 daqiqa bilan qaytamizmi? 🙂',
    '{name}, maqsadingiz hali ham muhimmi? Agar ha bo‘lsa, unga bugun 90 daqiqa bering. Agar yo‘q bo‘lsa, ilovada yangisini yozing. 🎯',
    'Xayrli tong, {name}! Bir haftalik tanaffusdan keyingi birinchi kun eng qiyini. Keyin osonlashadi, va’da. 🙂',
    '{name}, mukammal bo‘lish shart emas. Hatto 30 daqiqa ham noldan yaxshi. Bugun boshlang. ⏳',
    '{name}, "{goal}" — siz o‘zingiz tanlagan maqsad. U sizga ishonadi. Bugun unga qaytamiz. 💪',
    'Assalomu alaykum, {name}! Uzoq tanaffusdan keyin qaytganlar ko‘pincha eng uzoqqa boradi. Bugun qaytish kuni. 🌱',
    '{name}, kechagi kunlarni o‘zgartira olmaymiz, lekin bugungisi to‘liq sizniki. ⏱',
    'Xayrli tong! {name}, telefonni chetga, taymerni yoqing. Hozir, o‘ylab o‘tirmasdan. 🙂',
    '{name}, chellenj tugamagan. Bugun {day}-kun va {left} kun hali oldinda. Ko‘p narsa qilsa bo‘ladi! 🏁'
  ],
  // ERTALAB: chellenj boshlangan, lekin hali bitta ham kun belgilanmagan
  first: [
    '{name}, chellenjingiz boshlandi! Birinchi katakni bugun to‘ldiramizmi? 🟥',
    'Xayrli tong, {name}! Eng qiyini — birinchi kun. Bugun 90 daqiqa bilan boshlang, qolgani osonlashadi. 💪',
    '{name}, ming chaqirimlik yo‘l bitta qadamdan boshlanadi. Bugun o‘sha qadam. 👣',
    'Assalomu alaykum, {name}! "{goal}" — zo‘r maqsad. Bugun unga birinchi 90 daqiqani beramiz. ⏱',
    '{name}, rejani yozdingiz, endi birinchi kunni yopamiz. Taymerni yoqing! 🙂',
    'Xayrli tong! {name}, birinchi qizil katak eng chiroylisi bo‘ladi. Bugun uni qo‘shing. 🟥',
    '{name}, ideal vaqtni kutmang. Ideal vaqt — hozir. 90 daqiqa. 💪',
    'Assalomu alaykum, {name}! Bugun boshlasangiz, 90 kundan keyin o‘zingizga rahmat aytasiz. 🙂'
  ],
  // ERTALAB: ilovada hali sana kiritmagan / ma'lumot yo'q
  generic: [
    'Xayrli tong! ☀️ Bugungi birinchi 90 daqiqa — eng muhim maqsadingiz uchun.',
    'Telefonni chetga qo‘ying, taymerni yoqing. 90 daqiqa — va kun allaqachon foydali o‘tdi. ⏱',
    'Mukammal bo‘lishi shart emas. Muhimi — bugun ham qilish. ✅',
    'Avval eng muhimi, keyin qolgani. Bugungi 90 daqiqa sizni kutyapti. ⏳',
    'Katta natijalar kichik, lekin har kungi qadamlardan yig‘iladi. 🧱',
    'Motivatsiya kelishini kutmang. Boshlang — motivatsiya ortidan keladi. 💪',
    'Ertalabki fikr eng tiniq bo‘ladi. Uni eng muhim ishingizga bering. 🧠',
    'Bitta maqsad, bitta diqqat, 90 daqiqa. Shu xolos. 🎯',
    'Hali chellenjni boshlamagan bo‘lsangiz, bugun ajoyib kun. Ilovada maqsadingizni yozing. 🙂',
    'Bugun ham 90 daqiqa. Ertaga o‘zingiz o‘zingizga rahmat aytasiz. 🙂'
  ],
  // KECHQURUN: bugun hali belgilamagan, kecha qilgan (seriya xavf ostida)
  eveStreak: [
    '{name}, bugun hali belgilamadingiz. {n} kunlik seriyangiz bor, uni uzmaylik. Hali ham vaqt bor! ⏳',
    'Kechqurun ham kech emas, {name}. 90 daqiqa topilsa, seriya {n}+1 bo‘ladi. 🔥',
    '{name}, ertalab ulgurmagan bo‘lsangiz, hozir qilish mumkin. Asosiysi — bugungi katak bo‘sh qolmasin. 🟥',
    'Assalomu alaykum, {name}! Bugungi 90 daqiqani qildingizmi? Qilgan bo‘lsangiz, ilovada belgilab qo‘ying. ✅',
    '{name}, {n} kunlik mehnat qadrli. Bugun kechqurun bo‘lsa ham, kichik qadam qo‘yamiz. 💪',
    'Kun hali tugamadi, {name}. "{goal}" uchun bugun ham vaqt ajrata olasiz. 🙂',
    '{name}, qilgan bo‘lsangiz, belgilashni unutmang. Qilmagan bo‘lsangiz, hali ulgurasiz! ⏱',
    'Kechqurungi eslatma: seriyangiz {n} kun. {name}, uni bugun ham saqlab qolamiz. 🔥',
    '{name}, ertalab bo‘lmasa, kechqurun. Ertaga emas, bugun. 🙂',
    'Bugungi katak sizni kutyapti, {name}. Kecha qildingiz, bugun ham qila olasiz. 💪'
  ],
  // KECHQURUN: bugun belgilamagan va kecha ham qilmagan (2 kun qoidasi!)
  eveMissed: [
    '{name}, kecha ham, bugun ham bo‘lmasa, ikki kun bo‘lib qoladi. Hali vaqt bor, bugun 90 daqiqa topamizmi? ⏳',
    'Eslatma: ketma-ket 2 kun qoldirmaslik — eng muhim qoida. {name}, bugun hali ulgurasiz! 💪',
    '{name}, hatto 30 daqiqa ham bugunni saqlab qoladi. Mukammal emas, lekin bajarilgan. ✅',
    'Assalomu alaykum, {name}! Bugungi katak hali bo‘sh. Kechqurun bo‘lsa ham boshlasak bo‘ladi. 🙂',
    '{name}, kechagi kun o‘tdi, bugungisi hali sizniki. Uxlashdan oldin "{goal}" uchun bir oz vaqt ajrating. 🌙',
    '{name}, qilgan bo‘lsangiz, ilovada belgilab qo‘ying. Qilmagan bo‘lsangiz, hozir eng to‘g‘ri vaqt. ⏱',
    'Bugun kechqurun qilsangiz, ertaga ertalab o‘zingizni boshqacha his qilasiz. {name}, sinab ko‘ring. 🙂',
    '{name}, odatni qutqarish uchun ko‘p kerak emas — faqat bugun. 💪'
  ],
  // KECHQURUN: ko'p kundan beri qilmagan yoki hali boshlamagan
  eveOther: [
    '{name}, bugun ham boshlash uchun kech emas. Kechqurungi 90 daqiqa ham hisob. 🌙',
    'Assalomu alaykum, {name}! Bugun "{goal}" uchun vaqt topdingizmi? Hali ham ulgurasiz. ⏳',
    '{name}, qayta boshlash uchun ertani kutish shart emas. Bugun kechqurun ham bo‘ladi. 🙂',
    '{name}, qilgan bo‘lsangiz, ilovada belgilab qo‘ying, men ham xursand bo‘lay. 🙂',
    'Kun tugashidan oldin kichik qadam: taymerni yoqing va boshlang, {name}. ⏱',
    '{name}, bugungi bo‘sh katakni to‘ldirish hali sizning qo‘lingizda. 🟥'
  ],
  finished: '🎉 {name}, 90 kunlik chellenj yakunlandi! Jami {done} kun bajardingiz. Bu katta ish. Yangi maqsad bilan qayta boshlashni xohlasangiz, ilovada "Sozlamalar"dan sanani yangilang.'
};

function props_() { return PropertiesService.getScriptProperties(); }
function token_() { return props_().getProperty('BOT_TOKEN'); }

function api_(method, payload) {
  return UrlFetchApp.fetch('https://api.telegram.org/bot' + token_() + '/' + method, {
    method: 'post', contentType: 'application/json',
    payload: JSON.stringify(payload), muteHttpExceptions: true
  });
}

function esc_(s) {
  return String(s || '').replace(/[<>&]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]; });
}

function appUrl_() {
  var api = props_().getProperty('WEBAPP_URL') || '';
  return api ? APP_URL + '?api=' + encodeURIComponent(api) : APP_URL;
}
function button_() {
  return { inline_keyboard: [[{ text: '🔴 Chellenjni ochish', web_app: { url: appUrl_() } }]] };
}

function getUser_(id) {
  var v = props_().getProperty('u_' + id);
  if (!v) return null;
  try { var o = JSON.parse(v); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
}
function setUser_(id, o) { props_().setProperty('u_' + id, JSON.stringify(o)); }

// Telegram Mini App initData haqiqiyligini tekshirish
function checkInit_(initData) {
  if (!initData) return null;
  var parts = initData.split('&'), map = {}, hash = '';
  parts.forEach(function (p) {
    var i = p.indexOf('='); if (i < 0) return;
    var k = decodeURIComponent(p.slice(0, i)), v = decodeURIComponent(p.slice(i + 1).replace(/\+/g, '%20'));
    if (k === 'hash') hash = v; else map[k] = v;
  });
  var dcs = Object.keys(map).sort().map(function (k) { return k + '=' + map[k]; }).join('\n');
  var secret = Utilities.computeHmacSha256Signature(Utilities.newBlob(token_()).getBytes(), Utilities.newBlob('WebAppData').getBytes());
  var sig = Utilities.computeHmacSha256Signature(Utilities.newBlob(dcs).getBytes(), secret);
  var hex = sig.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
  if (hex !== hash) return null;
  try { return JSON.parse(map.user); } catch (e) { return null; }
}

function handleProgress_(data) {
  var user = checkInit_(data.initData);
  if (!user || !user.id) return;
  var id = String(user.id), u = getUser_(id) || {};
  u.name = user.first_name || u.name || '';
  u.start = String(data.start || '').slice(0, 10);
  u.last = String(data.last || '').slice(0, 10);   // oxirgi bajarilgan kun
  u.streak = Number(data.streak) || 0;
  u.done = Number(data.done) || 0;
  u.goal = String(data.goal || '').slice(0, 80);
  u.upd = Date.now();
  setUser_(id, u);
}

// Taymer: Mini App boshlanganda tugash vaqtini yuboradi, pauza/nolga/tugatdim bo'lsa 0 yuboradi
function handleTimer_(data) {
  var user = checkInit_(data.initData);
  if (!user || !user.id) return;
  var t = {};
  try { t = JSON.parse(props_().getProperty('timers') || '{}'); } catch (e) { t = {}; }
  var endAt = Number(data.timer) || 0, id = String(user.id);
  if (endAt > Date.now() && endAt < Date.now() + 2 * 3600 * 1000) t[id] = { e: endAt, n: user.first_name || '' };
  else delete t[id];
  props_().setProperty('timers', JSON.stringify(t));
}

// Har daqiqada ishlaydi: 90 daqiqasi tugaganlarga xabar yuboradi
function timerCheck() {
  var raw = props_().getProperty('timers');
  if (!raw || raw === '{}') return;
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    var t = JSON.parse(props_().getProperty('timers') || '{}'), now = Date.now(), changed = false;
    Object.keys(t).forEach(function (id) {
      if (t[id].e > now + 20000) return;
      if (t[id].e > now - 3600 * 1000) {
        var name = t[id].n ? t[id].n + ', ' : '';
        api_('sendMessage', { chat_id: id,
          text: '⏰ ' + name + '90 daqiqa tugadi! ✅\n\nZo‘r ish. Ilovani ochsangiz, bugungi kun avtomatik belgilanadi.',
          reply_markup: button_() });
      }
      delete t[id]; changed = true;
    });
    if (changed) props_().setProperty('timers', JSON.stringify(t));
  } finally { lock.releaseLock(); }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var data = JSON.parse(e.postData.contents);

    if (data.initData) {
      if (data.timer !== undefined) handleTimer_(data); else handleProgress_(data);
      return ContentService.createTextOutput('ok');
    }

    // Telegram bir xabarni qayta yuborishi mumkin: har biriga faqat bir marta javob
    var last = Number(props_().getProperty('LAST_UPDATE_ID') || 0);
    if (data.update_id <= last) return ContentService.createTextOutput('ok');
    props_().setProperty('LAST_UPDATE_ID', String(data.update_id));

    var msg = data.message;
    if (msg && msg.chat && msg.chat.type === 'private') {
      var id = String(msg.chat.id), text = (msg.text || '').trim();
      var u = getUser_(id) || {};
      if (text.indexOf('/stop') === 0) {
        u.off = 1; setUser_(id, u);
        api_('sendMessage', { chat_id: id, text: 'Eslatmalar o‘chirildi. Qayta yoqish uchun /start bosing.', reply_markup: button_() });
      } else if (text.indexOf('/start') === 0) {
        u.off = 0; u.name = (msg.from && msg.from.first_name) || u.name || ''; setUser_(id, u);
        api_('sendMessage', { chat_id: id, parse_mode: 'HTML',
          text: WELCOME.replace('{name}', esc_(u.name)), reply_markup: button_() });
      } else {
        api_('sendMessage', { chat_id: id, text: HELP, reply_markup: button_() });
      }
    }
  } catch (err) {
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
  return ContentService.createTextOutput('ok');
}

function daysBetween_(a, b) { // 'yyyy-MM-dd'
  var pa = a.split('-'), pb = b.split('-');
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 864e5);
}

// Har bir odam uchun har bir holatdagi matnlarni navbat bilan beradi: hammasi aylanib chiqmaguncha takrorlanmaydi
function pick_(u, cat) {
  var arr = MSG[cat];
  u.k = u.k || {};
  if (u.k[cat] === undefined) u.k[cat] = Math.floor(Math.random() * arr.length);
  var t = arr[u.k[cat] % arr.length];
  u.k[cat] = (u.k[cat] + 1) % arr.length;
  return t;
}

// Bitta obunachi uchun xabar. evening=true bo'lsa kechki eslatma. null = yubormaymiz
function messageFor_(u, today, evening) {
  var name = u.name || 'Do‘stim', goal = u.goal || 'maqsadingiz';
  var dayNo = u.start ? daysBetween_(u.start, today) + 1 : 0;
  var fill = function (t) {
    return t.replace(/\{name\}/g, name).replace(/\{goal\}/g, goal)
      .replace(/\{n\}\+1/g, (u.streak || 0) + 1)
      .replace(/\{n\}/g, u.streak || 0).replace(/\{done\}/g, u.done || 0)
      .replace(/\{day\}/g, dayNo).replace(/\{left\}/g, Math.max(0, 90 - dayNo));
  };
  if (!u.start) return evening ? null : fill(pick_(u, 'generic'));
  if (dayNo < 1) return null;                              // hali boshlanmagan
  if (dayNo > 90) { if (evening || u.fin) return null; u.fin = 1; return fill(MSG.finished); }
  if (u.last === today) return null;                       // bugun allaqachon qilgan: bezovta qilmaymiz
  var gap = u.last ? daysBetween_(u.last, today) : 99;     // 1 = kecha qilgan
  if (evening) {
    if (gap === 1) return fill(pick_(u, 'eveStreak'));
    if (gap === 2) return fill(pick_(u, 'eveMissed'));
    return fill(pick_(u, 'eveOther'));
  }
  if (!u.last || u.done === 0) return fill(pick_(u, 'first'));
  if (gap === 1) return fill(pick_(u, 'streak'));
  if (gap === 2) return fill(pick_(u, 'missed1'));
  return fill(pick_(u, 'missedMany'));
}

function sendAll_(evening) {
  var tz = Session.getScriptTimeZone();
  var today = Utilities.formatDate(new Date(), tz, 'yyyy-MM-dd');
  var all = props_().getProperties(), sent = 0, skipped = 0;
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('u_') !== 0) return;
    var id = k.slice(2), u;
    try { u = JSON.parse(all[k]); } catch (e) { u = {}; }
    if (!u || typeof u !== 'object') u = {};
    if (u.off) { skipped++; return; }
    var text = messageFor_(u, today, evening);
    if (!text) { skipped++; setUser_(id, u); return; }
    var r = api_('sendMessage', { chat_id: id, text: text, reply_markup: button_() });
    if (r.getResponseCode() === 403) u.off = 1; else sent++;  // 403 = botni bloklagan
    setUser_(id, u);
    Utilities.sleep(50);
  });
  Logger.log((evening ? 'Kechki' : 'Ertalabki') + ' eslatma: ' + sent + ' kishiga yuborildi, ' + skipped + ' kishiga kerak emas edi');
}
function dailyReminder() { sendAll_(false); }
function eveningReminder() { sendAll_(true); }

// Obunachilar soni (Execute qilib, jurnalda ko'ring)
function stats() {
  var all = props_().getProperties(), n = 0, on = 0;
  Object.keys(all).forEach(function (k) {
    if (k.indexOf('u_') !== 0) return; n++;
    try { if (!JSON.parse(all[k]).off) on++; } catch (e) { on++; }
  });
  Logger.log('Jami: ' + n + ' kishi, eslatma oladiganlar: ' + on);
}

// Kodni yangilagandan keyin bir marta ishga tushiring
function setup() {
  var url = props_().getProperty('WEBAPP_URL') || ScriptApp.getService().getUrl();
  Logger.log('URL: ' + url);
  var r = api_('setWebhook', { url: url, allowed_updates: ['message'], drop_pending_updates: true });
  api_('setMyCommands', { commands: [
    { command: 'start', description: 'Chellenjni boshlash' },
    { command: 'stop', description: 'Kunlik eslatmani o‘chirish' }
  ] });
  api_('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Chellenj', web_app: { url: appUrl_() } } });
  Logger.log(r.getContentText());
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var f = t.getHandlerFunction();
    if (f === 'dailyReminder' || f === 'eveningReminder' || f === 'timerCheck') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('timerCheck').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('dailyReminder').timeBased().everyDays(1).atHour(REMIND_HOUR).create();
  ScriptApp.newTrigger('eveningReminder').timeBased().everyDays(1).atHour(EVENING_HOUR).create();
  Logger.log('Eslatmalar qo‘yildi: ertalab ' + REMIND_HOUR + ':00 va kechqurun ' + EVENING_HOUR + ':00, taymer har daqiqa tekshiriladi');
}
