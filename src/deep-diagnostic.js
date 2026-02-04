import dotenv from "dotenv";
dotenv.config();
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY;

console.log("\n🔍 DEEP DIAGNOSTIC - API Key Analysis\n");
console.log("=".repeat(60));

// 1. Check the raw key
console.log("\n1️⃣ RAW API KEY ANALYSIS:");
console.log("   Full key:", apiKey);
console.log("   Length:", apiKey?.length);
console.log("   Expected length: 39");
console.log("   Starts with AIza:", apiKey?.startsWith("AIza"));

// 2. Check for invisible characters
console.log("\n2️⃣ INVISIBLE CHARACTER CHECK:");
const hasCarriageReturn = apiKey?.includes('\r');
const hasNewline = apiKey?.includes('\n');
const hasTab = apiKey?.includes('\t');
const hasSpace = apiKey?.includes(' ');
console.log("   Has \\r (carriage return):", hasCarriageReturn);
console.log("   Has \\n (newline):", hasNewline);
console.log("   Has \\t (tab):", hasTab);
console.log("   Has space:", hasSpace);

// 3. Byte-by-byte analysis
console.log("\n3️⃣ BYTE ANALYSIS:");
if (apiKey) {
    const bytes = Buffer.from(apiKey);
    console.log("   Byte length:", bytes.length);
    console.log("   First 10 bytes:", Array.from(bytes.slice(0, 10)).map(b => b.toString(16).padStart(2, '0')).join(' '));
    console.log("   Last 10 bytes:", Array.from(bytes.slice(-10)).map(b => b.toString(16).padStart(2, '0')).join(' '));
}

// 4. Try with cleaned key
const cleanedKey = apiKey?.trim().replace(/[\r\n\t]/g, '');
console.log("\n4️⃣ CLEANED KEY:");
console.log("   Cleaned key:", cleanedKey);
console.log("   Cleaned length:", cleanedKey?.length);
console.log("   Same as original:", apiKey === cleanedKey);

// 5. Test the actual API call
console.log("\n5️⃣ TESTING API CALL:");
console.log("   Using model: gemini-2.5-pro");

try {
    const genAI = new GoogleGenerativeAI(cleanedKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

    console.log("   Sending test request...");
    const result = await model.generateContent("Say 'OK'");
    const response = await result.response;

    console.log("\n✅ SUCCESS! API key works!");
    console.log("   Response:", response.text());

} catch (error) {
    console.log("\n❌ API CALL FAILED!");
    console.log("   Status:", error.status);
    console.log("   Status Text:", error.statusText);
    console.log("   Error reason:", error.errorDetails?.[0]?.reason);
    console.log("   Full message:", error.message);

    console.log("\n🔍 ERROR DETAILS:");
    if (error.errorDetails) {
        error.errorDetails.forEach((detail, i) => {
            console.log(`\n   Detail ${i + 1}:`);
            console.log("   ", JSON.stringify(detail, null, 2));
        });
    }

    console.log("\n🎯 LIKELY CAUSES:");
    console.log("   ❌ API not enabled in Google Cloud Console");
    console.log("   ❌ Billing not set up");
    console.log("   ❌ API key has restrictions (check in console)");
    console.log("   ❌ Geographic restrictions");

    console.log("\n📋 REQUIRED STEPS:");
    console.log("   1. Go to: https://console.cloud.google.com/");
    console.log("   2. Select your project (same one where you created the API key)");
    console.log("   3. Go to: APIs & Services > Library");
    console.log("   4. Search for: 'Generative Language API'");
    console.log("   5. Click on it and click 'ENABLE'");
    console.log("   6. Go to: APIs & Services > Credentials");
    console.log("   7. Click on your API key");
    console.log("   8. Under 'API restrictions', select 'Don't restrict key' OR");
    console.log("      Select 'Restrict key' and add 'Generative Language API'");
    console.log("   9. Check if billing is enabled (may be required)");
}
