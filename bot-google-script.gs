// 90/90/1 chellenj boti — Google Apps Script versiyasi.
// /start -> salom xabari va "Chellenjni ochish" tugmasi (faqat bir marta).
// Har kuni ertalab qisqa, har xil eslatma (/stop bilan o'chirsa bo'ladi).
// Token kodda emas: Project Settings -> Script Properties -> BOT_TOKEN (va WEBAPP_URL).

var APP_URL = 'https://islambeyck-ai.github.io/chellenj/';
var REMIND_HOUR = 7; // eslatma soati (loyiha vaqt zonasi bo'yicha: Toshkent)

var WELCOME =
  'Assalomu alaykum, {name}! 👋\n\n' +
  '<b>90/90/1 chellenji</b>ga xush kelibsiz.\n\n' +
  'Qoida oddiy: 90 kun davomida har kuni ertalabki birinchi 90 daqiqani bitta eng muhim maqsadingizga bering.\n\n' +
  'Ilova ichida 90 daqiqalik taymer, 90 katakli jadval va statistikangiz bor. ' +
  'Belgilaringiz faqat sizning Telegram hisobingizda saqlanadi.\n\n' +
  'Har kuni ertalab qisqa eslatma yuboraman. Kerak bo‘lmasa, /stop deb yozing.\n\n' +
  'Boshlash uchun pastdagi tugmani bosing 👇';

var HELP = 'Chellenjni ochish uchun pastdagi tugmani bosing 👇';

var REMINDERS = [
  'Xayrli tong! ☀️ Bugungi birinchi 90 daqiqa — eng muhim maqsadingiz uchun.',
  'Telefonni chetga qo‘ying, taymerni yoqing. 90 daqiqa — va kun allaqachon foydali o‘tdi. ⏱',
  'Katta natijalar kichik, lekin har kungi qadamlardan yig‘iladi. Bugungi katakni to‘ldiramizmi? 🟥',
  'Motivatsiya kelishini kutmang. Boshlang — motivatsiya ortidan keladi. 💪',
  'Bugun ham 90 daqiqa. Ertaga o‘zingiz o‘zingizga rahmat aytasiz. 🙂',
  'Ertalabki fikr eng tiniq bo‘ladi. Uni eng muhim ishingizga bering. 🧠',
  'Seriyani uzmang! Bugungi kunni ham belgilab qo‘ying. 🔥',
  'Mukammal bo‘lishi shart emas. Muhimi — bugun ham qilish. ✅',
  '90 kunlik yo‘lning har bir kuni muhim. Bugungi qadamingiz qanday bo‘ladi? 👣',
  'Avval eng muhimi, keyin qolgani. Bugungi 90 daqiqa sizni kutyapti. ⏳',
  'Kecha qila olmagan bo‘lsangiz ham, bugun yangi imkoniyat. Boshlang! 🌱',
  'Bitta maqsad, bitta diqqat, 90 daqiqa. Shu xolos. 🎯'
];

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

function button_() {
  return { inline_keyboard: [[{ text: '🔴 Chellenjni ochish', web_app: { url: APP_URL } }]] };
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var update = JSON.parse(e.postData.contents);
    // Telegram bir xabarni qayta-qayta yuborishi mumkin: har bir xabarga faqat bir marta javob beramiz
    var last = Number(props_().getProperty('LAST_UPDATE_ID') || 0);
    if (update.update_id <= last) return ContentService.createTextOutput('ok');
    props_().setProperty('LAST_UPDATE_ID', String(update.update_id));

    var msg = update.message;
    if (msg && msg.chat && msg.chat.type === 'private') {
      var id = String(msg.chat.id), text = (msg.text || '').trim();
      if (text.indexOf('/stop') === 0) {
        props_().deleteProperty('u_' + id);
        api_('sendMessage', { chat_id: id, text: 'Eslatmalar o‘chirildi. Qayta yoqish uchun /start bosing.', reply_markup: button_() });
      } else if (text.indexOf('/start') === 0) {
        props_().setProperty('u_' + id, '1');
        api_('sendMessage', { chat_id: id, parse_mode: 'HTML',
          text: WELCOME.replace('{name}', esc_(msg.from && msg.from.first_name)), reply_markup: button_() });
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

// Har kuni ertalab ishga tushadi (setup qo'yib beradi)
function dailyReminder() {
  var all = props_().getProperties();
  var ids = Object.keys(all).filter(function (k) { return k.indexOf('u_') === 0; }).map(function (k) { return k.slice(2); });
  var day = Math.floor(Date.now() / 864e5);
  var text = REMINDERS[day % REMINDERS.length];
  var sent = 0;
  ids.forEach(function (id) {
    var r = api_('sendMessage', { chat_id: id, text: text, reply_markup: button_() });
    var code = r.getResponseCode();
    if (code === 403 || code === 400) props_().deleteProperty('u_' + id); // botni bloklagan
    else sent++;
    Utilities.sleep(50);
  });
  Logger.log('Eslatma yuborildi: ' + sent + ' kishiga');
}

// Obunachilar soni (Execute qilib, jurnalda ko'ring)
function stats() {
  var n = Object.keys(props_().getProperties()).filter(function (k) { return k.indexOf('u_') === 0; }).length;
  Logger.log('Eslatma oladiganlar: ' + n + ' kishi');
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
  Logger.log(r.getContentText());
  // kunlik eslatma: eski triggerlarni o'chirib, bittasini qo'yamiz
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'dailyReminder') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('dailyReminder').timeBased().everyDays(1).atHour(REMIND_HOUR).create();
  Logger.log('Kunlik eslatma soat ' + REMIND_HOUR + ':00 ga qo‘yildi');
  Logger.log(api_('getWebhookInfo', {}).getContentText());
}
