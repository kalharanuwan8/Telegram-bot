// Test 2026 current model names
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBZxXQhiKioWfGU2MQQchkL_WCDbtQlhpQ";
const genAI = new GoogleGenerativeAI(API_KEY);

// 2026 available models based on Google documentation
const currentModels = [
    "gemini-2.5-flash",        // Fast, available until June 2026
    "gemini-2.5-pro",          // High capability, until June 2026  
    "gemini-3-flash-preview",  // Latest fast model
    "gemini-3-pro-preview",    // Latest pro model
    "gemini-2.0-flash"         // Fallback, until March 2026
];

console.log("🔍 Testing 2026 current Gemini models...\n");

for (const modelName of currentModels) {
    try {
        console.log(`Testing ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Reply with just: SUCCESS");
        const response = await result.response;
        const text = response.text();

        console.log(`✅ ${modelName} WORKS!`);
        console.log(`   Response: "${text.trim()}"\n`);
        break; // Use the first working model

    } catch (error) {
        console.log(`❌ ${modelName} failed: ${error.status} - ${error.message.substring(0, 60)}\n`);
    }
}
