import { GoogleGenAI, Type } from "@google/genai";
import { SpicinessLevel, Task, BreakdownResult, AISettings } from "../types";

// Defaults
const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash"; // Faster for UI interactions
const DEFAULT_OLLAMA_MODEL = "mistral";

// Helper to get settings safely
const getAISettings = (): AISettings | null => {
  const saved = localStorage.getItem('magic-todo-settings');
  if (!saved) return null;
  return JSON.parse(saved);
};

// --- Gemini Implementation ---
const callGemini = async (
  apiKey: string, 
  prompt: string, 
  systemInstruction: string, 
  schema?: any,
  jsonMode: boolean = false
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey });
  
  const config: any = {
    systemInstruction,
    temperature: 0.7,
  };

  if (jsonMode) {
    config.responseMimeType = "application/json";
    if (schema) {
      config.responseSchema = schema;
    }
  }

  const response = await ai.models.generateContent({
    model: DEFAULT_GEMINI_MODEL,
    contents: prompt,
    config
  });

  return response.text || "";
};

// --- Ollama Implementation ---
const callOllama = async (
  baseUrl: string,
  model: string,
  prompt: string,
  systemInstruction: string,
  jsonMode: boolean = false
): Promise<string> => {
  const url = `${baseUrl.replace(/\/$/, '')}/api/chat`;
  
  const body: any = {
    model: model || DEFAULT_OLLAMA_MODEL,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: prompt }
    ],
    stream: false,
  };

  if (jsonMode) {
    body.format = "json";
  }

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      throw new Error(`Ollama Error: ${res.statusText}`);
    }

    const data = await res.json();
    return data.message.content;
  } catch (error) {
    console.error("Ollama connection failed. Ensure OLLAMA_ORIGINS='*' is set if running in browser.", error);
    throw error;
  }
};


export const breakDownTask = async (taskText: string, spiciness: SpicinessLevel): Promise<BreakdownResult> => {
  const settings = getAISettings();
  
  if (!settings) {
    throw new Error("AI Settings not configured");
  }

  let granularityInstruction = "";
  if (spiciness <= 2) {
    granularityInstruction = "Keep the subtasks high-level and broad (3-5 items).";
  } else if (spiciness === 3) {
    granularityInstruction = "Provide a standard, logical step-by-step guide.";
  } else {
    granularityInstruction = "Be extremely granular. Break this down into atomic, bite-sized actions that require very little activation energy.";
  }

  const systemInstruction = `
    You are an expert Executive Function Coach designed to help users with ADHD or task paralysis.
    Your goal is to take a daunting task and "atomize" it.
    
    1. **Identify the Tiny First Step**: What is the absolute smallest, stupidest, <2 minute action the user can take RIGHT NOW to break the seal?
    2. **Break down the rest**: Create a list of actionable subtasks based on the requested granularity.
    3. **Estimate Time**: Provide a realistic, concise time estimate for each subtask (e.g. "5m", "1h").
    
    RETURN JSON ONLY.
    Structure:
    {
      "tinyFirstStep": "string",
      "subtasks": [ { "text": "string", "estimate": "string" } ]
    }
  `;

  const prompt = `Task to atomize: "${taskText}". Granularity: ${granularityInstruction}`;

  try {
    let resultText = "";

    if (settings.provider === 'ollama') {
      resultText = await callOllama(
        settings.ollamaBaseUrl,
        settings.ollamaModel,
        prompt,
        systemInstruction,
        true
      );
    } else {
        // Gemini Schema
        const schema = {
            type: Type.OBJECT,
            properties: {
              tinyFirstStep: { type: Type.STRING, description: "The immediate, low-friction starter action." },
              subtasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    estimate: { type: Type.STRING }
                  }
                }
              }
            }
        };
        resultText = await callGemini(settings.geminiApiKey, prompt, systemInstruction, schema, true);
    }

    // Parse JSON
    const parsed = JSON.parse(resultText);
    return parsed as BreakdownResult;

  } catch (error) {
    console.error("Error breaking down task:", error);
    return {
      tinyFirstStep: "Check AI Settings",
      subtasks: [{ text: "Could not generate steps. Check your API key or Ollama connection.", estimate: "0m" }]
    };
  }
};

export const estimateTime = async (taskText: string): Promise<string> => {
  const settings = getAISettings();
  if (!settings) return "Unknown";

  const systemInstruction = "You are a time estimation assistant. Return ONLY a concise duration string (e.g., '15m', '2h', '1d').";
  const prompt = `Estimate the time required to complete this task: "${taskText}".`;

  try {
    let text = "";
    if (settings.provider === 'ollama') {
       text = await callOllama(settings.ollamaBaseUrl, settings.ollamaModel, prompt, systemInstruction, false);
    } else {
       text = await callGemini(settings.geminiApiKey, prompt, systemInstruction, undefined, false);
    }
    return text.trim();
  } catch (error) {
    console.error("Error estimating time:", error);
    return "Unknown";
  }
};
