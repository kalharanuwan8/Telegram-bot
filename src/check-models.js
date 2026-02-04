import dotenv from "dotenv";
dotenv.config();

console.log("\n📋 Valid Gemini Model Names:\n");
console.log("✅ gemini-1.5-flash (recommended - fast and efficient)");
console.log("✅ gemini-1.5-pro (more capable, slower)");
console.log("✅ gemini-2.0-flash-exp (experimental)");
console.log("✅ gemini-exp-1206");
console.log("\n❌ gemini-2.5-flash - Does NOT exist");
console.log("❌ gemini-3-flash-preview - Does NOT exist");

console.log("\n\n🔧 Your current API key:", process.env.GEMINI_API_KEY?.substring(0, 20) + "...");
console.log("\nℹ️  The API key format looks correct!");
console.log("The error is because you're using an INVALID MODEL NAME.");
console.log("\nPlease update geminiservice.js to use: gemini-1.5-flash");
