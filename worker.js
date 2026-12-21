const ALLOWED_ORIGIN = "https://danilivanienko09-crypto.github.io";

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403, headers: cors });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers: cors });
    }

    try {
      const body = await request.json();
      const page = typeof body.page === "string" ? body.page.slice(0, 120) : "/";
      const time = new Date().toLocaleString("ru-RU", { timeZone: "Europe/Moscow" });
      const message = [
        "❤️ Новое посещение сайта",
        "Страница: " + page,
        "Время: " + time
      ].join("\n");

      const telegram = await fetch(
        "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: env.TELEGRAM_CHAT_ID,
            text: message
          })
        }
      );

      if (!telegram.ok) {
        return new Response("Notification failed", { status: 502, headers: cors });
      }
      return new Response("OK", { status: 200, headers: cors });
    } catch {
      return new Response("Bad request", { status: 400, headers: cors });
    }
  }
};
