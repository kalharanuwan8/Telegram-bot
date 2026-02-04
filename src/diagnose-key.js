import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

console.log("\n🔍 Detailed API Key Test\n");
console.log("API Key:", apiKey);
console.log("Length:", apiKey?.length);
console.log("Type:", typeof apiKey);

// Check for hidden characters
if (apiKey) {
    const bytes = Buffer.from(apiKey);
    console.log("Bytes:", bytes.length);
    console.log("Has carriage return:", apiKey.includes('\r'));
    console.log("Has newline:", apiKey.includes('\n'));
    console.log("Has spaces:", apiKey.includes(' '));

    // Clean the key
    const cleanKey = apiKey.trim();
    console.log("\nCleaned key:", cleanKey);
    console.log("Cleaned length:", cleanKey.length);
}

try {
    console.log("\n📡 Testing API connection with gemini-1.5-flash...\n");
    const genAI = new GoogleGenerativeAI(apiKey?.trim());
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const result = await model.generateContent("Reply with just the word 'SUCCESS'");
    const response = await result.response;
    const text = response.text();

    console.log("✅ API WORKS!");
    console.log("Response:", text);

} catch (error) {
    console.error("\n❌ API Error:");
    console.error("Status:", error.status);
    console.error("Message:", error.message);
    console.error("\nError reason:", error.errorDetails?.[0]?.reason);

    if (error.status === 400 && error.errorDetails?.[0]?.reason === "API_KEY_INVALID") {
        console.log("\n🔑 Your API key is being rejected by Google.");
        console.log("\nSteps to fix:");
        console.log("1. Go to: https://aistudio.google.com/app/apikey");
        console.log("2. Delete the current API key");
        console.log("3. Click 'Create API key'");
        console.log("4. Select a Google Cloud project (or create new)");
        console.log("5. Enable the Generative Language API if prompted");
        console.log("6. Copy the ENTIRE key carefully");
        console.log("7. Update your .env file");
    }
}
