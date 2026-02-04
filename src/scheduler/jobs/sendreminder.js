import agenda from "../agenda.js";
import { findReminderById, markReminderSent } from "../../db/reminder.model.js";
import { sendTelegramMessage } from "../../services/telegramservice.js";

agenda.define("send-reminder", async (job) => {
  const { reminderId } = job.attrs.data;

  const reminder = await findReminderById(reminderId);

  if (!reminder) return;
  if (reminder.status === "sent") return;

  await sendTelegramMessage(
    reminder.chatId,
    `⏰ Reminder:\n${reminder.task}`
  );

  await markReminderSent(reminderId);
});
