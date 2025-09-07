import { Telegraf, Markup } from "telegraf";
import dotenv from "dotenv";

dotenv.config();

const bot = new Telegraf(process.env.BOT_TOKEN);
const LOG_CHAT_ID = process.env.LOG_CHAT_ID;

// --- Храним пользователей в памяти ---
const usersSet = new Set();

// --- Главное меню ---
const mainMenu = Markup.inlineKeyboard([
  [Markup.button.webApp("📄 Калькулятор ОСАГО", process.env.OSAGO_URL)],
  [Markup.button.webApp("📝 Договор купли-продажи", process.env.CONTRACT_URL)]
]);

bot.start(async (ctx) => {
  // Добавляем пользователя в память
  usersSet.add(ctx.from.id);

  // Логируем начало диалога
  if (LOG_CHAT_ID) {
    await bot.telegram.sendMessage(
      LOG_CHAT_ID,
      `👋 Пользователь @${ctx.from.username || ctx.from.first_name} начал диалог с ботом`
    );
  }

  ctx.reply(
    `👋 Привет, ${ctx.from.first_name}!
Я помогу тебе с авто-вопросами:
- ОСАГО
- Договор купли-продажи 🚗

Выбери нужный сервис 👇`,
    mainMenu
  );
});

// --- Команда рассылки в чате логов ---
bot.on("text", async (ctx) => {
  // Если сообщение в LOG_CHAT_ID и начинается с /broadcast
  if (ctx.chat.id.toString() === LOG_CHAT_ID && ctx.message.text.startsWith("/broadcast")) {
    const text = ctx.message.text.replace("/broadcast", "").trim();
    if (!text) return;

    let success = 0;
    let failed = 0;

    for (const userId of usersSet) {
      try {
        await bot.telegram.sendMessage(userId, `${text}`);
        success++;
      } catch (err) {
        failed++;
        console.log("Не удалось отправить пользователю", userId, err.description);
      }
    }

    ctx.reply(`✅ Рассылка отправлена!\nУспешно: ${success}\nНеудачно: ${failed}`);
    return;
  }

  // Сообщение от обычного пользователя
  ctx.reply("⚠️ Пожалуйста, используйте главное меню для выбора действия.");
});

// --- Запуск ---
bot.launch().then(() => console.log("🚀 Bot started!"));

process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
