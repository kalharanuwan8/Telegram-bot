// Minimal test without dotenv to isolate the issue
import { GoogleGenerativeAI } from "@google/generative-ai";

// Paste your API key directly here for testing (remove after)
const API_KEY = "AIzaSyBZxXQhiKioWfGU2MQQchkL_WCDbtQlhpQ"; // From your .env file

console.log("Testing with hardcoded key...");
console.log("Key length:", API_KEY.length);

try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    console.log("Sending request...");
    const result = await model.generateContent("Say 'Hello'");
    const response = await result.response;

    console.log("\n✅ SUCCESS!");
    console.log("Response:", response.text());
    console.log("\n✅ Your API key WORKS! The issue is elsewhere.");

} catch (error) {
    console.error("\n❌ FAILED!");
    console.error("Status:", error.status);
    console.error("Reason:", error.errorDetails?.[0]?.reason);
    console.error("Message:", error.message);

    console.log("\n🔍 What this means:");
    if (error.status === 400) {
        console.log("❌ The API key itself is INVALID or EXPIRED");
        console.log("   → Go to https://aistudio.google.com/app/apikey");
        console.log("   → Create a BRAND NEW API key");
        console.log("   → Make sure to click 'Create API key in new project'");
    } else if (error.status === 403) {
        console.log("❌ API key is valid but lacks permissions");
        console.log("   → Enable Generative Language API in Google Cloud");
    } else if (error.status === 429) {
        console.log("❌ Rate limit or quota exceeded");
    }
}
