// This module provides telegram messaging utilities
// The bot instance is created in index.js after dotenv loads

let bot = null;

export const setBotInstance = (botInstance) => {
  bot = botInstance;
};

export const sendTelegramMessage = async (chatId, message) => {
  if (!bot) {
    throw new Error("Bot instance not initialized. Call setBotInstance first.");
  }
  return bot.sendMessage(chatId, message);
};
