// 90/90/1 chellenj boti — Google Apps Script versiyasi.
// /start bosilganda salom xabari va "Chellenjni ochish" tugmasini yuboradi.
// Token kodda emas: Project Settings -> Script Properties -> BOT_TOKEN.

var APP_URL = 'https://islambeyck-ai.github.io/chellenj/';

var WELCOME =
  'Assalomu alaykum, {name}! 👋\n\n' +
  '<b>90/90/1 chellenji</b>ga xush kelibsiz.\n\n' +
  'Qoida oddiy: 90 kun davomida har kuni ertalabki birinchi 90 daqiqani bitta eng muhim maqsadingizga bering.\n\n' +
  'Ilova ichida 90 daqiqalik taymer, 90 katakli jadval va statistikangiz bor. ' +
  'Belgilaringiz faqat sizning Telegram hisobingizda saqlanadi.\n\n' +
  'Boshlash uchun pastdagi tugmani bosing 👇';

var HELP = 'Chellenjni ochish uchun pastdagi tugmani bosing 👇';

function token_() {
  return PropertiesService.getScriptProperties().getProperty('BOT_TOKEN');
}

function api_(method, payload) {
  return UrlFetchApp.fetch('https://api.telegram.org/bot' + token_() + '/' + method, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
}

function esc_(s) {
  return String(s || '').replace(/[<>&]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]; });
}

function doPost(e) {
  try {
    var update = JSON.parse(e.postData.contents);
    // bir xil xabarga ikki marta javob bermaslik uchun
    var cache = CacheService.getScriptCache();
    var key = 'u' + update.update_id;
    if (cache.get(key)) return ContentService.createTextOutput('ok');
    cache.put(key, '1', 21600);

    var msg = update.message;
    if (msg && msg.chat && msg.chat.type === 'private') {
      var isStart = (msg.text || '').indexOf('/start') === 0;
      api_('sendMessage', {
        chat_id: msg.chat.id,
        parse_mode: 'HTML',
        text: isStart ? WELCOME.replace('{name}', esc_(msg.from && msg.from.first_name)) : HELP,
        reply_markup: { inline_keyboard: [[{ text: '🔴 Chellenjni ochish', web_app: { url: APP_URL } }]] }
      });
    }
  } catch (err) {}
  return ContentService.createTextOutput('ok');
}

// Deploy qilgandan keyin bir marta ishga tushiring (yuqoridagi ro'yxatdan "setup" ni tanlab, Run).
function setup() {
  // Deploy -> Manage deployments dagi /exec bilan tugaydigan manzil
  var url = PropertiesService.getScriptProperties().getProperty('WEBAPP_URL') || ScriptApp.getService().getUrl();
  Logger.log('URL: ' + url);
  var r = api_('setWebhook', { url: url, allowed_updates: ['message'], drop_pending_updates: true });
  api_('setMyCommands', { commands: [{ command: 'start', description: 'Chellenjni boshlash' }] });
  Logger.log(r.getContentText());
  Logger.log(api_('getWebhookInfo', {}).getContentText());
}
