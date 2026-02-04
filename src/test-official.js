// Direct test using the exact Google AI SDK example
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyBZxXQhiKioWfGU2MQQchkL_WCDbtQlhpQ");

async function run() {
    // The simplest possible test
    const model = genAI.getGenerative({ model: "models/gemini-pro" });

    const prompt = "Write a short poem";

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    console.log(text);
}

run().catch(console.error);
