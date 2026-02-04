import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";
import { Reminder } from "../db/reminder.model.js";
import { sendTelegramMessage } from "../services/telegramservice.js";

dayjs.extend(utc);
dayjs.extend(timezone);

/**
 * Simple polling scheduler that checks for due reminders every minute
 */
export function startReminderScheduler() {
    console.log("✅ Reminder scheduler started (polling every 30 seconds)");

    // Check immediately on startup
    checkAndSendReminders();

    // Then check every 30 seconds
    setInterval(checkAndSendReminders, 30000);
}

async function checkAndSendReminders() {
    try {
        const now = new Date();

        // Find all pending reminders that are due (remindAt <= now)
        const dueReminders = await Reminder.find({
            status: "pending",
            remindAt: { $lte: now }
        });

        if (dueReminders.length > 0) {
            console.log(`⏰ Found ${dueReminders.length} due reminder(s)`);
        }

        for (const reminder of dueReminders) {
            try {
                // Send reminder
                await sendTelegramMessage(
                    reminder.chatId,
                    `⏰ *Reminder*\n\n📝 ${reminder.task}`
                );

                // Mark as sent
                reminder.status = "sent";
                await reminder.save();

                console.log(`✅ Sent reminder: ${reminder.task} to ${reminder.chatId}`);
            } catch (err) {
                console.error(`❌ Failed to send reminder ${reminder._id}:`, err.message);
            }
        }
    } catch (err) {
        console.error("❌ Error checking reminders:", err.message);
    }
}
