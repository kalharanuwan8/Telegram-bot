// Test which Gemini models actually work
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyBZxXQhiKioWfGU2MQQchkL_WCDbtQlhpQ";
const genAI = new GoogleGenerativeAI(API_KEY);

const modelsToTest = [
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-pro",
    "gemini-2.0-flash-exp",
    "gemini-exp-1206"
];

console.log("🔍 Testing which Gemini models are available...\n");

for (const modelName of modelsToTest) {
    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent("Hi");
        const response = await result.response;
        console.log(`✅ ${modelName} - WORKS!`);
        console.log(`   Response: ${response.text().substring(0, 50)}...\n`);
    } catch (error) {
        console.log(`❌ ${modelName} - ${error.status || error.message}`);
        if (error.errorDetails) {
            console.log(`   Reason: ${error.errorDetails[0]?.reason || 'unknown'}\n`);
        } else {
            console.log(`   Error: ${error.message}\n`);
        }
    }
}

console.log("\n✅ Use the FIRST working model name in your geminiservice.js file");
