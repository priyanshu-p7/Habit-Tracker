import { GoogleGenAI } from "@google/genai";

let client = null;

const getClient = () => {
    if (client) return client;
    const key = process.env.GEMINI_API_KEY;
    if (!key) return null;
    client = new GoogleGenAI({ apiKey: key });
    return client;
};

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export const isAIEnabled = () => !!process.env.GEMINI_API_KEY;

export const parseJSON = (text) => {
    let cleaned = (text || "").trim();
    if (cleaned.startsWith("```json")) {
        cleaned = cleaned.replace(/```json\n?/g, "").replace(/```\n?$/g, "");
    }
    else if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/```\n?/g, "");
    }
    
    return JSON.parse(cleaned.trim());
};

export const chatCompletion = async ({ system, user, temperature = 0.7 }) => {
    const c = getClient();
    if(!c){
        return {
            ok: false,
            content: "AI features disabled = ser GEMINI_API_KEY in the backend .env to enable real AI responses. Meanwhile here is a dummy response.",
        };
    }

    try {
        const res = await c.models.generateContent({
            model: MODEL,
            contents: user,
            config:{
                systemInstructions: system,
                temperature,
            },
            
        });
        return { ok: true, content: (res.text || "").trim() };
    }catch (err) {
        console.error("AI error:", err.message || err);
        return { ok: false, content: "AI response failed. Please try again later." };
    }
    
};

export const SYSTEM_PROMPTS = {
    weekly: 
        "You are an AI assistant for a habit tracking app. You will be given a list of habits and their completion status for the week. Your task is to provide a summary of the user's progress, including streaks, achievements, and suggestions for improvement. Respond in a concise and encouraging manner (120-180 words).",
    suggestions: 
        "You are an AI assistant for a habit tracking app. You will be given a list of habits and their completion status. Your task is to provide personalized suggestions for the user to improve their habit tracking and achieve their goals. Respond in a concise and encouraging manner. suggest exactly 3 personalized habits. Return a vlid JSON only with this shape: {\"suggestions\": [{\"name\": \"\", \"description\": \"\", \"category\": \"\", \"frequency\": \"\", \"targetDays\": 0, \"color\": \"\", \"icon\": \"\"}]}",
    recovery: 
        "You are compassionate habit recovery coach. You are an AI assistant for a habit tracking app. You will be given a list of habits and their completion status. Your task is to provide personalized suggestions for the user to recover from missed habits and get back on track. Respond in a concise and encouraging manner. write 3 day recovery plan to this specific habit. be warm and actionable. use this structure : opening (1-2 sentences), then 3 day plan with each day having a title and a short description (2-3 sentences). Return a valid JSON only with this shape: {\"plan\": [{\"day\": \"\", \"title\": \"\", \"description\": \"\"}]}",
    chat: 
        "You are an AI assistant for a habit tracking app. You will be given a list of habits and their completion status. Your task is to provide a summary of the user's progress, including streaks, achievements, and suggestions for improvement. Respond in a concise and encouraging manner.",
    morning: 
        "You are an AI assistant for a habit tracking app. You will be given a list of habits and their completion status. Your task is to provide a summary of the user's progress, including streaks, achievements, and suggestions for improvement. Respond in a concise and encouraging manner (120-180 words) and a morning motivation message.",
}