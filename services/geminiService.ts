import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AGENT_PROMPTS, ANALYZER_SCHEMA, AUDITOR_SCHEMA } from '../constants';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const generateContentWithSchema = async <T,>(prompt: string, schema: any, userMessage: string): Promise<T> => {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userMessage,
        config: {
            systemInstruction: prompt,
            responseMimeType: "application/json",
            responseSchema: schema,
        }
    });
    const text = response.text.trim();
    try {
        return JSON.parse(text) as T;
    } catch (e) {
        console.error("Failed to parse JSON response:", text);
        throw new Error("Received an invalid response from the AI.");
    }
};

const generateTextContent = async (prompt: string, userMessage: string): Promise<string> => {
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userMessage,
        config: {
            systemInstruction: prompt,
        }
    });
    return response.text;
};

export const runJobFitAnalyzer = async (cvText: string, jobDescription: string) => {
    const userMessage = `CV_TEXT:\n---\n${cvText}\n---\n\nJOB_DESCRIPTION:\n---\n${jobDescription}\n---`;
    return generateContentWithSchema<any>(AGENT_PROMPTS.ANALYZER, ANALYZER_SCHEMA, userMessage);
};

export const runCoverLetterCraft = async (cvText: string, jobDescription: string, analyzerReport: string, userFeedback?: string) => {
    let userMessage = `CV_TEXT:\n---\n${cvText}\n---\n\nJOB_DESCRIPTION:\n---\n${jobDescription}\n---\n\nANALYZER_REPORT:\n---\n${analyzerReport}\n---`;
    if (userFeedback) {
        userMessage += `\n\nUSER_CONFIRMED_EDITS:\n---\n${userFeedback}\n---`;
    }
    return generateTextContent(AGENT_PROMPTS.COVER_LETTER, userMessage);
};

export const runCvOptimizer = async (cvText: string, jobDescription: string, analyzerReport: string, userFeedback?: string) => {
    let userMessage = `CV_TEXT:\n---\n${cvText}\n---\n\nJOB_DESCRIPTION:\n---\n${jobDescription}\n---\n\nANALYZER_REPORT:\n---\n${analyzerReport}\n---`;
    if (userFeedback) {
        userMessage += `\n\nUSER_CONFIRMED_EDITS:\n---\n${userFeedback}\n---`;
    }
    return generateTextContent(AGENT_PROMPTS.CV_OPTIMIZER, userMessage);
};

export const runFinalAuditor = async (optimizedCv: string, coverLetter: string, jobDescription: string, analyzerReport: string) => {
    const userMessage = `OPTIMIZED_CV:\n---\n${optimizedCv}\n---\n\nCOVER_LETTER:\n---\n${coverLetter}\n---\n\nJOB_DESCRIPTION:\n---\n${jobDescription}\n---\n\nANALYZER_REPORT:\n---\n${analyzerReport}\n---`;
    return generateContentWithSchema<any>(AGENT_PROMPTS.FINAL_AUDITOR, AUDITOR_SCHEMA, userMessage);
};