import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

console.log("\n🔍 Direct Gemini API Test\n");
console.log("API Key (first 20 chars):", process.env.GEMINI_API_KEY?.substring(0, 20));
console.log("API Key length:", process.env.GEMINI_API_KEY?.length);
console.log("API Key structure:", {
    startsWithAIza: process.env.GEMINI_API_KEY?.startsWith("AIza"),
    hasWhitespace: /\s/.test(process.env.GEMINI_API_KEY || ""),
    fullKey: process.env.GEMINI_API_KEY
});

try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

    // Try with gemini-1.5-flash first (most stable)
    console.log("\n📝 Testing with gemini-1.5-flash...");
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent("Say 'Hello, I am working!' in JSON format");
    const response = await result.response;
    const text = response.text();

    console.log("\n✅ SUCCESS! Gemini API is working!");
    console.log("Response:", text);
    process.exit(0);

} catch (error) {
    console.error("\n❌ ERROR:", error.message);
    console.error("\nFull error details:");
    console.error(error);

    console.log("\n\n💡 TROUBLESHOOTING:");
    console.log("1. Go to https://aistudio.google.com/apikey");
    console.log("2. Create a NEW API key (click 'Create API key')");
    console.log("3. Make sure you select 'Create API key in new project' or existing project");
    console.log("4. Copy the FULL key (should be ~39 characters starting with 'AIza')");
    console.log("5. Make sure Gemini API is enabled in your Google Cloud project");
    console.log("6. Check billing is set up if required");

    process.exit(1);
}
