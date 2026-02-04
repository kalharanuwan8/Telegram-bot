// Test if geminiservice.js module initialization is the issue
import dotenv from "dotenv";

// Load .env first
dotenv.config();

console.log("API key after dotenv.config():", process.env.GEMINI_API_KEY);

// Now import the service
import { parseReminderWithAI } from "./services/geminiservice.js";

console.log("\nTesting parseReminderWithAI directly...\n");

try {
    const result = await parseReminderWithAI("drink water at 8 PM");
    console.log("✅ SUCCESS!");
    console.log("Result:", JSON.stringify(result, null, 2));
} catch (error) {
    console.error("❌ FAILED!");
    console.error(error);
}
