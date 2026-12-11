// 90/90/1 chellenj boti: /start ga javob beradi va Mini App tugmasini chiqaradi.
// Cloudflare Worker. Token kodda emas: Settings -> Variables and Secrets -> BOT_TOKEN.

const APP_URL = "https://islambeyck-ai.github.io/chellenj/";

const WELCOME =
  "Salom, {name}! 👋\n\n" +
  "<b>90/90/1 chellenji</b>ga xush kelibsiz.\n\n" +
  "Qoida oddiy: 90 kun davomida har kuni ertalabki birinchi 90 daqiqani bitta eng muhim maqsadingizga bering.\n\n" +
  "Ilova ichida 90 daqiqalik taymer, 90 katakli jadval va statistikangiz bor. " +
  "Belgilaringiz faqat sizning Telegram hisobingizda saqlanadi.\n\n" +
  "Boshlash uchun pastdagi tugmani bosing 👇";

const HELP =
  "Chellenjni ochish uchun pastdagi tugmani yoki xabar maydoni yonidagi \"Chellenj\" tugmasini bosing.";

async function secretOf(token) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 48);
}

function tg(env, method, body) {
  return fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

const esc = s => String(s || "").replace(/[<>&]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.BOT_TOKEN) return new Response("BOT_TOKEN qo'shilmagan (Settings -> Variables and Secrets).", { status: 500 });

    // Bir martalik sozlash: brauzerda .../setup ni oching
    if (url.pathname === "/setup") {
      const secret = await secretOf(env.BOT_TOKEN);
      const r = await tg(env, "setWebhook", {
        url: `${url.origin}/webhook`,
        secret_token: secret,
        allowed_updates: ["message"],
        drop_pending_updates: true,
      });
      await tg(env, "setMyCommands", { commands: [{ command: "start", description: "Chellenjni boshlash" }] });
      const j = await r.json();
      return new Response(j.ok ? "Tayyor! Bot ulandi. Endi Telegram'da botga /start yozing." : "Xato: " + j.description,
        { headers: { "content-type": "text/plain; charset=utf-8" } });
    }

    if (url.pathname === "/webhook" && request.method === "POST") {
      const secret = await secretOf(env.BOT_TOKEN);
      if (request.headers.get("X-Telegram-Bot-Api-Secret-Token") !== secret) return new Response("forbidden", { status: 403 });
      const update = await request.json().catch(() => null);
      const msg = update && update.message;
      if (msg && msg.chat && msg.chat.type === "private") {
        const isStart = (msg.text || "").startsWith("/start");
        await tg(env, "sendMessage", {
          chat_id: msg.chat.id,
          parse_mode: "HTML",
          text: isStart ? WELCOME.replace("{name}", esc(msg.from && msg.from.first_name)) : HELP,
          reply_markup: { inline_keyboard: [[{ text: "🔴 Chellenjni ochish", web_app: { url: APP_URL } }]] },
        });
      }
      return new Response("ok");
    }

    return new Response("90/90/1 bot ishlayapti.", { headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
