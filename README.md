# Telegram Reminder Bot 🤖

A smart Telegram bot that helps you set reminders using natural language, powered by Google Gemini AI.

## Features ✨

- 🤖 **AI-Powered Parsing** - Uses Google Gemini to understand natural language
- ⏰ **Flexible Time Formats** - Supports multiple time formats (6:30 PM, 6.30 pm, 18:30, etc.)
- 🌍 **IST Timezone** - Configured for Indian Standard Time (UTC+5:30)
- 💬 **Smart Clarifications** - Asks for clarification when input is ambiguous
- 📅 **Relative Dates** - Understands "tomorrow", "in 2 hours", "next week"
- 💾 **MongoDB Storage** - Stores reminders persistently
- 🔔 **Automatic Delivery** - Sends reminders at the scheduled time

## Setup 🛠️

### 1. Install Dependencies
```bash
npm install
```

### 2. Get Your Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click **"Get API Key"**
3. Select or create a project
4. Click **"Create API Key"**
5. Copy the API key

### 3. Configure Environment Variables

Edit `src/.env` and add your credentials:

```env
MONGO_URI=your_mongodb_connection_string
TELEGRAM_BOT_TOKEN=your_telegram_bot_token
GEMINI_API_KEY=your_gemini_api_key_here
```

### 4. Run the Bot

```bash
cd src
node index.js
```

## Usage 📱

### Start the Bot
Send `/start` to get a welcome message.

### Set Reminders

The bot understands natural language! Try:

#### Simple formats:
- `drink water at 10:30 PM`
- `meeting at 3 PM`
- `call mom at 6.30 pm`

#### Flexible separators:
- `task at 18:30` (colon)
- `task at 18.30` (dot)
- `task at 18 30` (space)

#### Relative times (with Gemini AI):
- `remind me to exercise in 2 hours`
- `meeting tomorrow at 3 PM`
- `call dad next Monday at 5 PM`

#### Ambiguous inputs:
If you say `drink water at 10:30`, the bot will ask:
> 🤔 Did you mean 10:30 AM or 10:30 PM?

## How It Works 🔧

1. **User sends message** → Telegram bot receives it
2. **AI Processing** → Gemini extracts task and time
3. **Validation** → Checks if time is in the future
4. **Storage** → Saves to MongoDB
5. **Scheduler** → Polls every 30 seconds for due reminders
6. **Delivery** → Sends reminder at scheduled time

## Smart Features 🧠

### With Gemini AI (Recommended)
- Understands natural language
- Handles relative dates ("tomorrow", "in 2 hours")
- Asks for clarification when needed
- More flexible input formats

### Without Gemini AI (Fallback)
- Uses regex-based parsing
- Supports: `HH:mm`, `HH.mm`, `HH mm`
- Requires explicit AM/PM or 24-hour format
- Still works great for simple reminders!

## Project Structure 📁

```
src/
├── db/
│   ├── connect.js              # MongoDB connection
│   └── reminder.model.js       # Reminder schema
├── parser/
│   └── parserreminder.js       # Regex-based parser (fallback)
├── scheduler/
│   ├── simpleScheduler.js      # Polling-based scheduler
│   └── agenda.js               # (Currently disabled)
├── services/
│   ├── geminiservice.js        # 🆕 Gemini AI integration
│   └── telegramservice.js      # Telegram messaging
├── .env                        # Environment variables
└── index.js                    # Main application
```

## Environment Variables 🔐

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGO_URI` | MongoDB connection string | ✅ Yes |
| `TELEGRAM_BOT_TOKEN` | Telegram bot token from @BotFather | ✅ Yes |
| `GEMINI_API_KEY` | Google Gemini API key | ⚠️ Optional (but recommended) |

## Timezone ⏰

The bot is configured for **IST (Indian Standard Time / UTC+5:30)**.

To change timezone, edit:
- `src/parser/parserreminder.js` - Line 10: `dayjs.tz.setDefault("Asia/Kolkata")`
- `src/services/geminiservice.js` - Update timezone in prompts

## Troubleshooting 🔧

### "409 Conflict: terminated by other getUpdates request"
**Problem:** Multiple bot instances running

**Solution:**
```powershell
Get-Process node | Stop-Process -Force
node index.js
```

### Gemini not working
**Problem:** API key not configured or invalid

**Solution:**
1. Check `.env` file has correct `GEMINI_API_KEY`
2. Verify key works at [AI Studio](https://aistudio.google.com/)
3. Bot falls back to regex parser automatically

### Reminders not sending
**Problem:** Scheduler not running or bot crashed

**Solution:**
1. Check console for errors
2. Verify MongoDB connection
3. Restart bot: `node index.js`

## Technologies Used 💻

- **Node.js** - Runtime
- **Telegram Bot API** - Chat interface
- **Google Gemini AI** - Natural language understanding
- **MongoDB** - Database
- **Day.js** - Date/time handling

## Future Enhancements 🚀

- [ ] Recurring reminders (daily, weekly)
- [ ] List all reminders command
- [ ] Delete/edit reminders
- [ ] Snooze functionality
- [ ] Multiple timezone support
- [ ] Voice message support

## License

MIT

## Support

For issues or questions, create an issue on GitHub.

---

Made with ❤️ using Google Gemini AI
