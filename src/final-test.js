// Final verification test
import dotenv from "dotenv";
dotenv.config();

import { parseReminderWithAI } from "./services/geminiservice.js";

console.log("✅ Testing geminiservice.js with gemini-2.5-flash\n");

const testInput = "remind me to drink water at 8 pm";
console.log(`Input: "${testInput}"\n`);

try {
    const result = await parseReminderWithAI(testInput);
    console.log("✅ SUCCESS! Gemini AI parsing works!");
    console.log("\nResult:");
    console.log(JSON.stringify(result, null, 2));
} catch (error) {
    console.error("❌ FAILED:");
    console.error(error);
}
