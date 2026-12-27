// Artikl boti: Google Apps Script kodi. Chellenj botidan ALOHIDA loyihaga qo'yiladi.
// 1) /start ga salom, kanal tugmasi va ilova tugmasi bilan javob beradi.
// 2) Ilova so'raganda, odam kanalga obuna bo'lganini Telegram'dan tekshiradi.
//    Buning uchun bot kanalda administrator bo'lishi shart.
// Sozlamalar: Project Settings -> Script Properties -> BOT_TOKEN, WEBAPP_URL.

var CHANNEL = '';       // '@kanal_nomi'
var CHANNEL_URL = '';   // bo'sh tursa, CHANNEL'dan yasaladi. Yopiq kanal uchun taklif havolasi
var APP_URL = 'https://islambeyck-ai.github.io/chellenj/artikl/';

var WELCOME =
  'Salom, {name}! 👋\n\n' +
  'Bu bot nemischa otlarning artikllarini (der, die, das) yodlashga yordam beradi.\n\n' +
  'Botni yaratgan Islambekning nemis tili kanali ham bor. Foydalanish uchun obuna bo‘lib qo‘ying 👇';
var HELP = 'Mashqni boshlash uchun pastdagi tugmani bosing 👇';
var BTN_CHANNEL = '📢 Kanalga obuna bo‘lish';
var BTN_APP = 'Artikllarni yodlash';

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
      return json_({ ok: true, sub: isMember_(user.id) });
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
  var start = (msg.text || '').indexOf('/start') === 0, name = (msg.from && msg.from.first_name) || '';
  api_('sendMessage', {
    chat_id: msg.chat.id, parse_mode: 'HTML',
    text: start ? WELCOME.split('{name}').join(esc_(name)) : HELP,
    reply_markup: buttons_(start)
  });
}

// Birinchi marta va har kod yangilanganda bir marta ishga tushiring. Natija jurnalda chiqadi
function setup() {
  var url = props_().getProperty('WEBAPP_URL');
  if (!token_()) return Logger.log('❌ Script Properties ichida BOT_TOKEN yo‘q');
  if (!/\/exec$/.test(url || '')) return Logger.log('❌ Script Properties ichida WEBAPP_URL yo‘q yoki oxiri /exec emas');

  var me = api_('getMe');
  if (!me.ok) return Logger.log('❌ Token noto‘g‘ri: ' + me.description);
  Logger.log('✅ Bot: @' + me.result.username);

  var key = props_().getProperty('HOOK_KEY');
  if (!key) { key = Utilities.getUuid(); props_().setProperty('HOOK_KEY', key); }
  var h = api_('setWebhook', { url: url + '?k=' + key, allowed_updates: ['message'], drop_pending_updates: true });
  Logger.log(h.ok ? '✅ Bot ulandi' : '❌ Bot ulanmadi: ' + h.description);
  api_('setMyCommands', { commands: [{ command: 'start', description: 'Boshlash' }] });
  api_('setChatMenuButton', { menu_button: { type: 'web_app', text: 'Artikl', web_app: { url: APP_URL } } });

  if (!CHANNEL) return Logger.log('❌ Kodning boshida CHANNEL yozilmagan');
  var m = api_('getChatMember', { chat_id: CHANNEL, user_id: me.result.id });
  Logger.log(m.ok && m.result.status === 'administrator'
    ? '✅ Bot kanalda administrator, obuna tekshiruvi ishlaydi'
    : '❌ Bot ' + CHANNEL + ' kanalida administrator emas. Uni kanalga administrator qilib qo‘shing va setup ni qayta bosing');
}
