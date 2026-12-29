// @nemischa_app boti: Google Apps Script kodi. Chellenj botidan ALOHIDA loyihaga qo'yiladi.
// 1) /start ga salom, kanal tugmasi va ilova tugmasi bilan javob beradi.
// 2) Ilova so'raganda, odam kanalga obuna bo'lganini Telegram'dan tekshiradi.
//    Buning uchun bot kanalda administrator bo'lishi shart.
// 3) Kim kirayotganini shaxsiy Google jadvalga yozadi va faqat bot egasining chatida
//    qadalgan hisob xabarini har 5 daqiqada yangilab turadi.
// 4) Ilovadagi "Xato bormi?" xabarlarini faqat bot egasiga yetkazadi.
// Token faqat Project Settings -> Script Properties -> BOT_TOKEN da turadi.

var CHANNEL = '@islambeyck';
var CHANNEL_URL = '';   // bo'sh tursa, CHANNEL'dan yasaladi. Yopiq kanal uchun taklif havolasi
var APP_URL = 'https://islambeyck-ai.github.io/chellenj/artikl/';

var WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxuheK2cVkQdUt6JA5WPMB28bcB8xD1BYb3GFU-tL0wWUEgg8hJixiT93LwWiaMuyFw4A/exec';  // shu loyihaning развертывание manzili

var WELCOME =
  'Salom, {name}! 👋\n\n' +
  'Bu bot nemischa otlarning artikllarini (der, die, das) yodlashga yordam beradi.\n\n' +
  'Botni yaratgan Islambekning nemis tili kanali ham bor. Foydalanish uchun obuna bo‘lib qo‘ying 👇';
var HELP = 'Mashqni boshlash uchun pastdagi tugmani bosing 👇';
var BTN_CHANNEL = '📢 Kanalga obuna bo‘lish';
var BTN_APP = 'Artikllarni yodlash';
var TZ = 'Asia/Tashkent';
var REPORT_LIMIT = 10;  // bitta odam 6 soatda ko'pi bilan shuncha xabar yubora oladi
var REPORT_HEAD = ['Vaqti', 'Ism', 'Username', 'Joyi', 'Xabar', 'ID'];
var HEAD = ['Ism', 'Username', 'Birinchi kirgan', 'Oxirgi kirgan', 'Obuna', 'Lektionlari', 'ID'];

function props_() { return PropertiesService.getScriptProperties(); }
function token_() { return props_().getProperty('BOT_TOKEN'); }
function channelUrl_() { return CHANNEL_URL || 'https://t.me/' + CHANNEL.replace('@', ''); }

function api_(method, payload) {
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token_() + '/' + method, {
    method: 'post', contentType: 'application/json',
    payload: JSON.stringify(payload || {}), muteHttpExceptions: true
  });
  return JSON.parse(r.getContentText());
}

function esc_(s) {
  return String(s || '').replace(/[<>&]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]; });
}

function buttons_(withChannel) {
  var rows = [[{ text: BTN_APP, web_app: { url: APP_URL } }]];
  if (withChannel && CHANNEL) rows.unshift([{ text: BTN_CHANNEL, url: channelUrl_() }]);
  return { inline_keyboard: rows };
}

// Ilova yuborgan initData haqiqatan Telegram'dan kelganini tekshirish
function checkInit_(initData) {
  var map = {}, hash = '';
  String(initData).split('&').forEach(function (p) {
    var i = p.indexOf('='); if (i < 0) return;
    var k = decodeURIComponent(p.slice(0, i)), v = decodeURIComponent(p.slice(i + 1).replace(/\+/g, '%20'));
    if (k === 'hash') hash = v; else map[k] = v;
  });
  var dcs = Object.keys(map).sort().map(function (k) { return k + '=' + map[k]; }).join('\n');
  var bytes = function (s) { return Utilities.newBlob(s).getBytes(); };
  var secret = Utilities.computeHmacSha256Signature(bytes(token_()), bytes('WebAppData'));
  var sig = Utilities.computeHmacSha256Signature(bytes(dcs), secret);
  var hex = sig.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
  if (hex !== hash) return null;
  try { return JSON.parse(map.user); } catch (e) { return null; }
}

// true: obuna, false: obuna emas. Tekshirib bo'lmasa (masalan, bot admin emas), xato beradi
function isMember_(userId) {
  var r = api_('getChatMember', { chat_id: CHANNEL, user_id: userId });
  if (r.ok) {
    var s = r.result.status;
    return s === 'creator' || s === 'administrator' || s === 'member' || (s === 'restricted' && r.result.is_member === true);
  }
  if (/user not found|member not found|participant_id_invalid|user_not_participant/i.test(r.description || '')) return false;
  throw new Error(r.description || 'getChatMember');
}

function memberOrNull_(userId) {
  if (!CHANNEL) return null;
  try { return isMember_(userId); } catch (err) { console.error(err); return null; }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }

  // Ilovadan kelgan so'rov: obuna bormi?
  if (data.initData) {
    try {
      var user = checkInit_(data.initData);
      if (!user || !user.id) return json_({ ok: false, error: 'initData' });
      if (data.xabar !== undefined) return json_(report_(user, data));
      var sub = memberOrNull_(user.id);
      // l bor bo'lsa, ilova ochilgan yoki yangi Lektion boshlangan: hisobga yozamiz
      if (data.l) record_(user, sub, data.l);
      return json_({ ok: sub !== null, sub: sub });
    } catch (err) {
      console.error(err);
      return json_({ ok: false, error: 'check' });
    }
  }

  // Telegram'dan kelgan xabar. Kalit setup() da yasaladi, begona so'rovlar o'tmaydi
  if (e.parameter.k === props_().getProperty('HOOK_KEY')) {
    try { onMessage_(data); } catch (err) { console.error(err); }
  }
  return HtmlService.createHtmlOutput('ok');
}

function onMessage_(data) {
  // Telegram bitta xabarni qayta yuborishi mumkin: har biriga faqat bir marta javob
  var cache = CacheService.getScriptCache(), key = 'u' + data.update_id;
  if (cache.get(key)) return;
  cache.put(key, '1', 21600);

  var msg = data.message;
  if (!msg || !msg.chat || msg.chat.type !== 'private') return;
  var text = (msg.text || '').trim(), start = text.indexOf('/start') === 0, name = (msg.from && msg.from.first_name) || '';
  if (owner_(msg.chat.id, text)) return;
  api_('sendMessage', {
    chat_id: msg.chat.id, parse_mode: 'HTML',
    text: start ? WELCOME.split('{name}').join(esc_(name)) : HELP,
    reply_markup: buttons_(start)
  });
  if (start && msg.from) record_(msg.from, memberOrNull_(msg.from.id), []);
}

/* ---------- hisob: faqat bot egasi uchun ---------- */

// Egasi setup() jurnalida chiqqan bir martalik kod bilan tanitiladi. Boshqa hech kimga hisob yuborilmaydi
function owner_(chatId, text) {
  var id = String(chatId), code = props_().getProperty('OWNER_CODE'), own = props_().getProperty('OWNER_ID');
  if (!own && code && text === '/egasi ' + code) {
    props_().setProperty('OWNER_ID', id);
    props_().deleteProperty('OWNER_CODE');
  } else if (!own || id !== own || text !== '/hisob') return false;
  props_().deleteProperty('STAT_MSG');   // yangi xabar yuboriladi va qadaladi
  updateStats();
  return true;
}

// Jadval varag'i. Bo'lmasa, sarlavhasi bilan yaratiladi
function tab_(name, head, dates, texts) {
  var ss = SpreadsheetApp.openById(props_().getProperty('SHEET_ID')), sh = ss.getSheetByName(name);
  if (sh) return sh;
  sh = ss.insertSheet(name);
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  sh.setFrozenRows(1);
  sh.getRange(dates).setNumberFormat('dd.MM.yyyy HH:mm');
  sh.getRange(texts).setNumberFormat('@');
  sh.setColumnWidths(1, head.length, 140);
  return sh;
}
function sheet_() { return tab_('Foydalanuvchilar', HEAD, 'C:D', 'F:G'); }
function reports_() { return tab_('Xabarlar', REPORT_HEAD, 'A:A', 'D:F'); }
function sheetUrl_() { return 'https://docs.google.com/spreadsheets/d/' + props_().getProperty('SHEET_ID') + '/edit'; }
function fullName_(u) { return [u.first_name, u.last_name].filter(Boolean).join(' '); }

// O'quvchi yozgan xabar: jadvalga yoziladi va faqat bot egasiga yuboriladi
function report_(user, data) {
  var text = String(data.xabar || '').trim().slice(0, 500), place = String(data.joyi || '').slice(0, 300);
  if (!text && !place) return { ok: false, error: 'empty' };
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return { ok: false, error: 'busy' };
  try {
    var cache = CacheService.getScriptCache(), key = 'r' + user.id, n = Number(cache.get(key) || 0);
    if (n >= REPORT_LIMIT) return { ok: false, error: 'limit' };
    var sh = reports_();
    sh.getRange(sh.getLastRow() + 1, 1, 1, 6).setValues([[
      new Date(), cell_(fullName_(user)), user.username ? '@' + user.username : '', cell_(place), cell_(text), String(user.id)
    ]]);
    SpreadsheetApp.flush();
    cache.put(key, String(n + 1), 21600);
  } finally { lock.releaseLock(); }
  var own = props_().getProperty('OWNER_ID');
  if (own) {
    var r = api_('sendMessage', { chat_id: own, parse_mode: 'HTML',
      text: '✍️ <b>Yangi xabar</b>\n' + (place ? esc_(place) + '\n' : '') + (text ? '\n' + esc_(text) + '\n' : '') +
        '\nKimdan: <a href="tg://user?id=' + user.id + '">' + (esc_(fullName_(user)) || 'Ismsiz') + '</a>' + (user.username ? ' @' + esc_(user.username) : '') });
    if (!r.ok) console.error(r.description);
  }
  return { ok: true };
}

// Ism "=" bilan boshlansa, jadval uni formula deb hisoblamasin
function cell_(s) { s = String(s || ''); return /^[=+\-']/.test(s) ? "'" + s : s; }

function record_(user, sub, leks) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(8000)) return;
  try {
    var sh = sheet_(), n = sh.getLastRow() - 1, id = String(user.id), now = new Date(), old = null, row = n + 2;
    if (n > 0) {
      var i = sh.getRange(2, 7, n, 1).getDisplayValues().map(function (r) { return r[0]; }).indexOf(id);
      if (i >= 0) { row = i + 2; old = sh.getRange(row, 1, 1, 7).getValues()[0]; }
    }
    var set = {};
    (old ? String(old[5]).split(',') : []).concat(Array.isArray(leks) ? leks : []).forEach(function (x) {
      // ilova A2 ning 3-Lektionini 103, B1 nikini 203 deb yuboradi, jadvalda ular "A2-3", "B1-3" ko'rinishida turadi
      var m = /^\s*(A2|B1)-(\d+)\s*$/.exec(x), k = m ? (m[1] === 'A2' ? 100 : 200) + Number(m[2]) : Number(x), l = k % 100;
      if (k % 1 === 0 && k >= 1 && k <= 224 && l >= 1 && l <= 24) set[k] = 1;
    });
    var list = Object.keys(set).map(Number).sort(function (a, b) { return a - b; })
      .map(function (k) { return k > 200 ? 'B1-' + (k - 200) : k > 100 ? 'A2-' + (k - 100) : k; }).join(', ');
    sh.getRange(row, 1, 1, 7).setValues([[
      cell_(fullName_(user)), user.username ? '@' + user.username : '', old ? old[2] : now, now,
      sub === null ? (old ? old[4] : '') : sub ? '✅' : '❌', list, id
    ]]);
    SpreadsheetApp.flush();
  } catch (err) { console.error(err); } finally { lock.releaseLock(); }
}

function statsText_() {
  var day = function (d) { return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); };
  var now = new Date(), today = day(now);
  var monday = day(new Date(now.getTime() - (Number(Utilities.formatDate(now, TZ, 'u')) - 1) * 864e5));
  var rows = sheet_().getDataRange().getValues().slice(1).filter(function (r) { return r[6] && r[3] instanceof Date; });
  var count = function (f) { return rows.filter(f).length; };
  rows.sort(function (a, b) { return b[3] - a[3]; });
  var last = rows.slice(0, 5).map(function (r) {
    return r[1] ? esc_(r[1]) : '<a href="tg://user?id=' + esc_(r[6]) + '">' + (esc_(r[0]) || 'Ismsiz') + '</a>';
  });
  return '📊 <b>Artikl bot</b>\n' +
    'Jami: ' + rows.length + ' kishi · Bugun: ' + count(function (r) { return day(r[3]) === today; }) +
    ' · Shu hafta: ' + count(function (r) { return day(r[3]) >= monday; }) + '\n' +
    'Kanalga obuna: ' + count(function (r) { return r[4] === '✅'; }) + '\n' +
    'Oxirgi kirganlar: ' + (last.join(', ') || 'hali hech kim');
}

// Har 5 daqiqada o'zi ishlaydi. Xabar faqat OWNER_ID ga boradi
function updateStats() {
  var own = props_().getProperty('OWNER_ID');
  if (!own) return;
  var text = statsText_(), id = props_().getProperty('STAT_MSG');
  if (id && text === props_().getProperty('STAT_TEXT')) return;
  var p = { chat_id: own, parse_mode: 'HTML', text: text, reply_markup: { inline_keyboard: [[
    { text: '📄 To‘liq ro‘yxat', url: sheetUrl_() }
  ]] } };
  if (id) {
    p.message_id = Number(id);
    var r = api_('editMessageText', p), d = r.description || '';
    if (r.ok || /not modified/i.test(d)) return props_().setProperty('STAT_TEXT', text);
    if (!/not found|can't be edited/i.test(d)) return console.error(d);  // vaqtinchalik xato, keyingi safar yangilanadi
    delete p.message_id;                                                // xabar o'chirilgan: yangisini yuboramiz
  }
  var s = api_('sendMessage', p);
  if (!s.ok) return console.error(s.description);
  api_('pinChatMessage', { chat_id: own, message_id: s.result.message_id, disable_notification: true });
  props_().setProperties({ STAT_MSG: String(s.result.message_id), STAT_TEXT: text });
}

function setupStats_() {
  if (!props_().getProperty('SHEET_ID')) {
    var ss = SpreadsheetApp.create('nemischa_app: foydalanuvchilar'), empty = ss.getSheets()[0];
    ss.setSpreadsheetTimeZone(TZ);
    props_().setProperty('SHEET_ID', ss.getId());
    sheet_(); reports_();
    ss.deleteSheet(empty);
  }
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'updateStats') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('updateStats').timeBased().everyMinutes(5).create();
  Logger.log('✅ Jadval: ' + sheetUrl_());
  if (props_().getProperty('OWNER_ID')) return Logger.log('✅ Hisob faqat bot egasiga boradi');
  var code = props_().getProperty('OWNER_CODE');
  if (!code) { code = Utilities.getUuid().slice(0, 8); props_().setProperty('OWNER_CODE', code); }
  Logger.log('👉 Hisob sizga borishi uchun botga shuni yozing (kodni hech kimga bermang): /egasi ' + code);
}

// Birinchi marta va har kod yangilanganda bir marta ishga tushiring. Natija jurnalda chiqadi
function setup() {
  if (!token_()) return Logger.log('❌ Script Properties ichida BOT_TOKEN yo‘q');

  var me = api_('getMe');
  if (!me.ok) return Logger.log('❌ Token noto‘g‘ri: ' + me.description);
  Logger.log('✅ Bot: @' + me.result.username);

  var key = props_().getProperty('HOOK_KEY');
  if (!key) { key = Utilities.getUuid(); props_().setProperty('HOOK_KEY', key); }
  var h = api_('setWebhook', { url: WEBAPP_URL + '?k=' + key, allowed_updates: ['message'], drop_pending_updates: true });
  Logger.log(h.ok ? '✅ Bot ulandi' : '❌ Bot ulanmadi: ' + h.description);
  api_('setMyCommands', { commands: [{ command: 'start', description: 'Boshlash' }] });
  api_('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Mashq', web_app: { url: APP_URL } } });

  setupStats_();

  if (!CHANNEL) return Logger.log('❌ Kodning boshida CHANNEL yozilmagan');
  var m = api_('getChatMember', { chat_id: CHANNEL, user_id: me.result.id });
  Logger.log(m.ok && m.result.status === 'administrator'
    ? '✅ Bot kanalda administrator, obuna tekshiruvi ishlaydi'
    : '❌ Bot ' + CHANNEL + ' kanalida administrator emas. Uni kanalga administrator qilib qo‘shing va setup ni qayta bosing');
}

/* ---------- bot profili: rasm, bio va tavsif. O'zgartirilsa, profile ni qayta ishga tushiring ---------- */
var ABOUT = 'Nemischa artikllarni o‘zbekcha yodlang: der, die, das. A1, A2, B1: 72 ta Lektion. Kanal: ' + CHANNEL;  // 120 belgigacha
var DESCRIPTION =
  'Nemischa so‘zni bilasiz-u, artikli esingizda yo‘qmi? 🤔\n\n' +
  'Bu bot der, die, das ni yodlashga yordam beradi:\n' +
  '🔵 A1, A2 va B1 darajalari, 72 ta Lektion\n' +
  '🔴 3 ta raund: yodlaysiz, topasiz, gapda ishlatasiz\n' +
  '🟢 Xato qilgan so‘zlaringiz qayta chiqadi\n\n' +
  'Boshlash uchun START ni bosing 👇';                                                                       // 512 belgigacha

function profile() {
  var log = function (name, r) { Logger.log((r.ok ? '✅ ' : '❌ ') + name + (r.ok ? '' : ': ' + r.description)); };
  log('Bio', api_('setMyShortDescription', { short_description: ABOUT }));
  log('Tavsif', api_('setMyDescription', { description: DESCRIPTION }));
  var r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token_() + '/setMyProfilePhoto', {
    method: 'post', muteHttpExceptions: true,
    payload: {
      photo: JSON.stringify({ type: 'static', photo: 'attach://rasm' }),
      rasm: UrlFetchApp.fetch(APP_URL + 'avatar.jpg').getBlob().setName('avatar.jpg')
    }
  });
  log('Rasm', JSON.parse(r.getContentText()));
}
