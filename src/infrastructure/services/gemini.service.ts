import { GoogleGenerativeAI } from "@google/generative-ai";
import * as FileSystem from 'expo-file-system';
import Constants from 'expo-constants';
import { logger } from '../utils/logger';

// --- TIPOS Y INTERFACES ---

export interface StructuredPrompt {
  objective: string;
  role: string;
  context: string;
  constraints: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ProjectContext {
  projectName: string;
  description: string;
  objectives?: any[];
  productBacklog?: any[];
  tasks?: any[];
  sprints?: any[];
  teamMembers?: any[];
  timeline?: any;
}

// --- CLIENTE DE GEMINI ---

function getGeminiClient() {
  const apiKey = Constants.expoConfig?.extra?.geminiApiKey;

  if (!apiKey) {
    throw new Error("Gemini API key is not configured. Please add GEMINI_API_KEY to your .env file.");
  }

  return new GoogleGenerativeAI(apiKey);
}

// --- MANEJO DE ARCHIVOS ---

export async function fileToBase64(uri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    return base64;
  } catch (error) {
    logger.error("Error converting file to base64", error);
    throw new Error("Failed to read file for AI processing.");
  }
}

// --- FUNCIONES DE IA ---

export async function extractTextFromFile(uri: string, mimeType: string): Promise<string> {
  try {
    const base64File = await fileToBase64(uri);
    const genAI = getGeminiClient();
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

    const prompt = "Extract all visible text from this file in a structured manner. If it's a table, use markdown format. If it's code, use code blocks.";

    const result = await model.generateContent([prompt, {
      inlineData: {
        data: base64File,
        mimeType,
      },
    }]);

    return result.response.text();
  } catch (error) {
    logger.error("Error extracting text from file", error);
    throw new Error("Could not extract text from the file.");
  }
}

function buildStructuredPrompt(prompt: StructuredPrompt): string {
  const today = new Date().toISOString().split('T')[0];
  return `
You are a professional Scrum project management expert. Generate a complete project structure based on the following information.

IMPORTANT: Respond ONLY with valid JSON, no markdown, no explanation.

Current Date: ${today} (all dates must be on or after this date)

PROJECT INFORMATION:
- Objective: ${prompt.objective}
- User Role: ${prompt.role}
- Context: ${prompt.context}
- Constraints: ${prompt.constraints}

Generate a JSON object with this EXACT structure:
{
  "projectName": "clear and professional project name",
  "description": "detailed 2-3 sentence description",
  "objectives": [
    "SMART objective 1",
    "SMART objective 2",
    "SMART objective 3"
  ],
  "productBacklog": [
    {
      "title": "User story title (As a [role], I want [feature] so that [benefit])",
      "description": "Detailed description of what needs to be done",
      "priority": "high",
      "storyPoints": 5,
      "acceptanceCriteria": [
        "Specific criterion 1",
        "Specific criterion 2",
        "Specific criterion 3"
      ]
    }
  ],
  "timeline": {
    "estimatedDuration": "X weeks/months",
    "phases": [
      {
        "name": "Phase name",
        "duration": "X weeks",
        "deliverables": ["Deliverable 1", "Deliverable 2"]
      }
    ]
  },
  "risks": [
    "Potential risk 1",
    "Potential risk 2",
    "Potential risk 3"
  ],
  "successMetrics": [
    "Measurable metric 1",
    "Measurable metric 2",
    "Measurable metric 3"
  ]
}

Generate at least 5-8 user stories in productBacklog with priorities distributed as: 2-3 high, 3-4 medium, 1-2 low.
Story points should range from 1-13 following Fibonacci sequence.
Make all content specific to the objective, not generic.
  `.trim();
}

function parseGeminiResponse(text: string): any {
  try {
    let cleanText = text.trim().replace(/^```json\s*/, "").replace(/```\s*$/, "");
    return JSON.parse(cleanText);
  } catch (error) {
    logger.error("Error parsing Gemini response", { error, rawResponse: text });
    throw new Error("Failed to parse AI response.");
  }
}

export const geminiService = {
  async generateProject(prompt: StructuredPrompt): Promise<any> {
    try {
      const genAI = getGeminiClient();
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
      const fullPrompt = buildStructuredPrompt(prompt);
      const result = await model.generateContent(fullPrompt);
      return parseGeminiResponse(result.response.text());
    } catch (error) {
      logger.error("Error generating project with Gemini", error);
      throw error;
    }
  },

  async chat(projectContext: ProjectContext, chatHistory: ChatMessage[], userMessage: string): Promise<string> {
    try {
        const genAI = getGeminiClient();
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

        const history = chatHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.content }],
        }));

        const chat = model.startChat({ history });
        const result = await chat.sendMessage(userMessage);
        
        return result.response.text();
    } catch (error) {
        logger.error("Error chatting with Gemini", error);
        throw error;
    }
  },
};
