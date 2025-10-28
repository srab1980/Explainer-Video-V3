
import { GoogleGenAI, Type } from "@google/genai";
import { AnimationType, SuggestedScene } from '../types';

if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using a placeholder key.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "YOUR_API_KEY" });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        scenes: {
            type: Type.ARRAY,
            description: "An array of scene objects.",
            items: {
                type: Type.OBJECT,
                properties: {
                    text: {
                        type: Type.STRING,
                        description: "The text for this scene, 1-3 sentences maximum."
                    },
                    keywords: {
                        type: Type.ARRAY,
                        description: "2-3 visual keywords representing key concepts in the scene text.",
                        items: { type: Type.STRING }
                    },
                    suggestedIcons: {
                        type: Type.ARRAY,
                        description: "An array of 2-3 suggested icon names based on the keywords. Choose from: Heart, Pill, CurrencyDollar, Lightbulb, CheckCircle, VideoCamera, Chat, Cloud, Users.",
                        items: { type: Type.STRING }
                    },
                    animation: {
                        type: Type.STRING,
                        description: "The suggested animation type for the scene. Choose from: fade, slide, zoom, bounce.",
                        enum: ['fade', 'slide', 'zoom', 'bounce']
                    },
                    duration: {
                        type: Type.INTEGER,
                        description: "The estimated duration of the scene in seconds, typically 5."
                    }
                },
                required: ["text", "keywords", "suggestedIcons", "animation", "duration"]
            }
        }
    },
    required: ["scenes"]
};

const systemInstruction = `You are a storyboard assistant for explainer videos. Analyze the provided script and break it into visual scenes.

Requirements:
1. Split the script at natural sentence or thought boundaries.
2. Each scene should be 1-3 sentences max.
3. Extract 2-3 visual keywords per scene.
4. Suggest 2-3 icon names from this exact list: Heart, Pill, CurrencyDollar, Lightbulb, CheckCircle, VideoCamera, Chat, Cloud, Users.
5. Choose an animation type (fade, slide, zoom, bounce) based on the scene's mood.
6. Limit to a maximum of 10 scenes.
7. Output a valid JSON object matching the provided schema.`;

export const generateScenesFromScript = async (script: string): Promise<SuggestedScene[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Script: ${script}\n\nBreak this into visual scenes for a storyboard.`,
            config: {
                systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonString = response.text.trim();
        const parsed = JSON.parse(jsonString);
        
        // Basic validation
        if (parsed && Array.isArray(parsed.scenes)) {
            return parsed.scenes.map((scene: any) => ({
                ...scene,
                animation: ['fade', 'slide', 'zoom', 'bounce'].includes(scene.animation) ? scene.animation : 'fade',
                duration: scene.duration || 5,
            })) as SuggestedScene[];
        }
        
        console.error("AI response did not match expected structure:", parsed);
        return [];
    } catch (error) {
        console.error("Error generating scenes with Gemini:", error);
        throw new Error("Failed to generate storyboard. The AI service may be unavailable.");
    }
};
