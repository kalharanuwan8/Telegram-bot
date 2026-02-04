import dotenv from "dotenv";
dotenv.config();

import TelegramBot from "node-telegram-bot-api";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { connectDB } from "./db/connect.js";
import { parseReminder } from "./parser/parserreminder.js";
import { Reminder } from "./db/reminder.model.js";
import { setBotInstance } from "./services/telegramservice.js";
import { startReminderScheduler } from "./scheduler/simpleScheduler.js";
import { parseReminderWithAI, isGeminiConfigured } from "./services/geminiservice.js";

// Configure dayjs
dayjs.extend(utc);
dayjs.extend(timezone);

// 1️⃣ CONNECT DATABASE FIRST
await connectDB();

// 2️⃣ START SIMPLE REMINDER SCHEDULER
startReminderScheduler();

// 🤖 CHECK GEMINI CONFIGURATION
console.log("🔍 Checking Gemini API Key...");
console.log("API Key exists:", !!process.env.GEMINI_API_KEY);
console.log("API Key (first 10 chars):", process.env.GEMINI_API_KEY?.substring(0, 10));
console.log("isGeminiConfigured():", isGeminiConfigured());
if (isGeminiConfigured()) {
  console.log("✅ Gemini AI is ENABLED - will use AI parsing");
} else {
  console.log("⚠️  Gemini AI is DISABLED - will use regex parsing");
}

// 5️⃣ INIT TELEGRAM BOT
console.log("🔄 Initializing Telegram Bot...");
const bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, {
  polling: true
});
console.log("✅ Telegram Bot initialized");

// Set bot instance for telegram service
setBotInstance(bot);

// export bot so jobs can use the SAME instance
export default bot;

// 📝 CONVERSATION STATE MANAGEMENT
// Store pending clarifications per chat
const conversationState = new Map();

// 6️⃣ COMMAND HANDLERS

// /start command
bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;

  try {
    const welcomeMessage = `👋 **Welcome to Reminder Bot!**

I'll help you remember important tasks by sending you reminders at the exact time you need them.

📝 **How to use:**
Just send me a message in natural language, like:

• \`drink water at 10:30\`
• \`meeting at 3:00 PM\`
• \`call mom at 6:45\`
• \`workout at 7:00 AM tomorrow\`

⏰ **What happens:**
1. I'll save your reminder
2. At the scheduled time, I'll send you a notification
3. You'll never forget important tasks!

💡 **Tip:** Be specific with your time (use AM/PM or 24-hour format)

Ready to set your first reminder? Just type it naturally! 🚀`;

    await bot.sendMessage(chatId, welcomeMessage, { parse_mode: "Markdown" });
  } catch (err) {
    console.error("Error in /start command:", err);
    bot.sendMessage(chatId, "Welcome! Send me a reminder like: 'drink water at 10:30'");
  }
});

// 7️⃣ TELEGRAM MESSAGE HANDLER
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text;

  // ignore commands
  if (!text || text.startsWith("/")) return;

  try {
    // Try AI parsing first if Gemini is configured
    let parsed;

    if (isGeminiConfigured()) {
      // Check if we have a pending clarification for this chat
      const pendingState = conversationState.get(chatId);

      if (pendingState) {
        // User is responding to a clarification question
        // Combine the stored task with their time clarification
        console.log("📨 User responding to clarification with:", text);
        console.log("📦 Stored task:", pendingState.task);

        const combinedMessage = `${pendingState.task} at ${text}`;
        console.log("🔗 Combined message:", combinedMessage);

        // Clear the state
        conversationState.delete(chatId);

        // Parse the combined message
        parsed = await parseReminderWithAI(combinedMessage);
      } else {
        // Normal parsing
        console.log("🤖 Using Gemini AI to parse:", text);
        parsed = await parseReminderWithAI(text);
      }

      // If Gemini returns an API error, fall back to regex
      if (parsed.error && parsed.error === "ai_error") {
        console.log("⚠️ Gemini API failed, falling back to regex parser");
        parsed = parseReminder(text);
      }

      // Handle clarification requests
      if (parsed.needsClarification) {
        // Store the extracted task for the next message
        if (parsed.extractedTask) {
          conversationState.set(chatId, {
            task: parsed.extractedTask,
            timestamp: Date.now()
          });
          console.log("💾 Stored task for later:", parsed.extractedTask);
        }
        return bot.sendMessage(chatId, `🤔 ${parsed.question}`, { parse_mode: "Markdown" });
      }
    } else {
      console.log("⚠️ Gemini not configured, using regex parser");
      parsed = parseReminder(text);
    }

    // Handle errors with specific messages
    if (parsed.error) {
      let errorMsg = "";

      if (parsed.error === "time_in_past") {
        const currentTime = dayjs().tz("Asia/Kolkata").format("h:mm A");
        errorMsg = `❌ That time is in the past!

⏰ You entered: *${parsed.enteredTime}*
🕐 Interpreted as: *${parsed.parsedTime}*
🕰️ Current time: *${currentTime} IST*

💡 **Tip:** If you meant PM, add it:
• \`${text} PM\`
• Or use 24-hour format like \`${text.replace(/at.*/, 'at 22:30')}\``;
      } else if (parsed.error === "invalid_time_format") {
        errorMsg = `❌ Invalid time format!

Please use one of these formats:
• 10:30 PM
• 6:30 pm  
• 18:30
• 7 pm`;
      } else {
        errorMsg = `❌ I couldn't understand that.

📝 Please use: *task at time*

✅ Examples:
• drink water at 10:30 PM
• meeting at 3 PM
• call mom at 6 pm
• workout at 18:30

⏰ Time must be in the future!
🌍 Timezone: IST (UTC+5:30)`;
      }

      return bot.sendMessage(chatId, errorMsg, { parse_mode: "Markdown" });
    }

    if (!parsed.success) {
      return bot.sendMessage(
        chatId,
        "❌ I couldn't understand that.\n\nPlease use: *task at time*\n\n" +
        "Examples:\n" +
        "• drink water at 10:30 PM\n" +
        "• meeting at 3 PM\n" +
        "• call mom at 6 pm\n" +
        "• workout at 18:30\n\n" +
        "⏰ Time must be in the future!\n" +
        "🌍 Timezone: IST (UTC+5:30)",
        { parse_mode: "Markdown" }
      );
    }

    // save reminder to DB
    const reminder = await Reminder.create({
      chatId,
      task: parsed.task,
      remindAt: parsed.remindAt
    });

    // TODO: Re-enable when scheduler is fixed
    // await agenda.schedule(parsed.remindAt, "send-reminder", {
    //   reminderId: reminder._id.toString()
    // });

    // confirm to user
    const reminderTime = new Date(parsed.remindAt).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    bot.sendMessage(
      chatId,
      `✅ Reminder set!\n\n📝 ${parsed.task}\n⏰ ${reminderTime} (IST)`
    );

  } catch (err) {
    console.error("Error:", err);
    bot.sendMessage(chatId, "⚠️ Something went wrong. Try again.");
  }
});

console.log("🤖 Telegram Reminder Bot is running...");
