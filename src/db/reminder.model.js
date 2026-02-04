import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema({
  chatId: {
    type: String,
    required: true
  },

  task: {
    type: String,
    required: true
  },

  remindAt: {
    type: Date,
    required: true
  },

  status: {
    type: String,
    enum: ["pending", "sent"],
    default: "pending"
  }
}, {
  timestamps: true // creates createdAt & updatedAt
});

export const Reminder = mongoose.model("Reminder", reminderSchema);

// ---------- DB operations ----------

export async function createReminder(data) {
  const reminder = new Reminder(data);
  return reminder.save();
}

export async function findReminderById(id) {
  return Reminder.findById(id);
}

export async function markReminderSent(id) {
  return Reminder.findByIdAndUpdate(
    id,
    { status: "sent" },
    { new: true }
  );
}
