import { GoogleGenerativeAI } from "@google/generative-ai";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";



dayjs.extend(utc);
dayjs.extend(timezone);


/**
 * Uses Gemini AI to intelligently extract task and time from natural language
 * 
 * @param {string} userMessage - The user's message
 * @returns {Promise<Object>} - { success: true, task, remindAt } or { error, suggestion }
 */
export async function parseReminderWithAI(userMessage) {
    try {
        // Lazy initialize Gemini - ensures process.env is loaded
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

        const currentTime = dayjs().tz("Asia/Kolkata");
        const currentTimeStr = currentTime.format("YYYY-MM-DD HH:mm");
        const currentDay = currentTime.format("dddd");

        const prompt = `You are a reminder extraction assistant. Extract the task and reminder time from user messages.

Current date/time: ${currentTimeStr} (IST / UTC+5:30)
Current day: ${currentDay}

User message: "${userMessage}"

Extract:
1. Task: What the user wants to be reminded about
2. Time: When they want to be reminded (convert to 24-hour format HH:mm)

Rules:
- If user says "10:30" without AM/PM, ask if they mean AM or PM
- If user says "tomorrow", "next week", calculate the actual date
- If user says "in 2 hours", calculate exact time
- Convert all times to 24-hour format (HH:mm)
- Time must be in the future
- If unclear, ask for clarification

Response format (JSON only):
{
  "status": "success" | "clarification_needed" | "invalid",
  "task": "extracted task",
  "time": "HH:mm" (24-hour format),
  "date": "YYYY-MM-DD" (only if not today),
  "clarification": "question to ask user" (only if clarification_needed),
  "error": "error message" (only if invalid)
}

IMPORTANT: Always extract and include "task" even when status is "clarification_needed"!

Examples:
Input: "drink water at 10:30"
Output: {"status": "clarification_needed", "task": "drink water", "clarification": "Did you mean 10:30 AM or 10:30 PM?"}

Input: "drink water at 10:30 PM"
Output: {"status": "success", "task": "drink water", "time": "22:30"}

Input: "meeting tomorrow at 3 PM"
Output: {"status": "success", "task": "meeting", "time": "15:00", "date": "2026-02-05"}

Input: "call mom in 2 hours"
Output: {"status": "success", "task": "call mom", "time": "20:42"}

Now extract from the user message above. Return ONLY valid JSON, no markdown, no explanation.`;

        const result = await model.generateContent(prompt);
        const response = result.response.text();

        // Remove markdown code blocks if present
        let jsonText = response.trim();
        if (jsonText.startsWith('```')) {
            jsonText = jsonText.replace(/```json?\n?/g, '').replace(/```\n?/g, '').trim();
        }

        const parsed = JSON.parse(jsonText);

        // Handle different statuses
        if (parsed.status === "clarification_needed") {
            return {
                needsClarification: true,
                question: parsed.clarification,
                extractedTask: parsed.task  // Preserve the task!
            };
        }

        if (parsed.status === "invalid") {
            return {
                error: "invalid_input",
                message: parsed.error
            };
        }

        if (parsed.status === "success") {
            // Construct the datetime
            const dateStr = parsed.date || currentTime.format("YYYY-MM-DD");
            const datetimeStr = `${dateStr} ${parsed.time}`;
            const remindAt = dayjs.tz(datetimeStr, "Asia/Kolkata");

            // Validate time is in future
            if (remindAt.isBefore(currentTime)) {
                return {
                    error: "time_in_past",
                    enteredTime: parsed.time,
                    parsedTime: remindAt.format("h:mm A")
                };
            }

            return {
                success: true,
                task: parsed.task,
                remindAt: remindAt.toDate()
            };
        }

        return {
            error: "unknown_error",
            message: "Could not parse the response from AI"
        };

    } catch (err) {
        console.error("Gemini parsing error:", err);
        return {
            error: "ai_error",
            message: err.message
        };
    }
}

/**
 * Simple function to check if Gemini API is configured
 */
export function isGeminiConfigured() {
    const apiKey = process.env.GEMINI_API_KEY;
    return !!apiKey &&
        apiKey !== "YOUR_GEMINI_API_KEY_HERE" &&
        apiKey.startsWith("AIza");
}
