import dotenv from "dotenv";
dotenv.config();

import { isGeminiConfigured, parseReminderWithAI } from "./services/geminiservice.js";

console.log("\n🔍 Testing Gemini Configuration\n");
console.log("GEMINI_API_KEY:", process.env.GEMINI_API_KEY);
console.log("Is configured:", isGeminiConfigured());

if (isGeminiConfigured()) {
    console.log("\n✅ Gemini is configured! Testing parsing...\n");

    const testMessage = "remind me to clean my room at 7 pm";
    console.log("Test message:", testMessage);

    parseReminderWithAI(testMessage)
        .then(result => {
            console.log("\n📊 Result:");
            console.log(JSON.stringify(result, null, 2));
            process.exit(0);
        })
        .catch(err => {
            console.error("\n❌ Error:", err);
            process.exit(1);
        });
} else {
    console.log("\n❌ Gemini is NOT configured!");
    console.log("Please set a valid GEMINI_API_KEY in .env file");
    process.exit(1);
}
