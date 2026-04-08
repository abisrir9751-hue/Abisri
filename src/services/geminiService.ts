import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PatientData {
  age: string;
  gender: string;
  condition: string;
  medications: string;
  allergies: string;
  literacy: "Basic" | "Intermediate" | "Advanced";
  culturalBackground: string;
  language: string;
  learningPreference: "Text" | "Visual" | "Audio";
}

export interface EducationMaterial {
  conditionExplanation: string;
  treatments: string[];
  medicationInstructions: string;
  sideEffects: string;
  lifestyleRecommendations: string[];
  preventiveCare: string[];
  selfCareGuidance: string;
  infographicData: {
    title: string;
    points: { label: string; value: number }[];
  };
}

export async function generateEducationMaterial(data: PatientData): Promise<EducationMaterial> {
  const prompt = `
    Act as a medical educator. Generate personalized patient education material based on:
    - Age: ${data.age}
    - Gender: ${data.gender}
    - Condition: ${data.condition}
    - Medications: ${data.medications}
    - Allergies: ${data.allergies}
    - Health Literacy: ${data.literacy}
    - Cultural Background: ${data.culturalBackground}
    - Preferred Language: ${data.language}
    - Learning Preference: ${data.learningPreference}

    Tailor the tone and complexity to the literacy level (${data.literacy}).
    Use the preferred language: ${data.language}.
    Respect cultural nuances in dietary and lifestyle advice.
    
    Provide the response in JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          conditionExplanation: { type: Type.STRING },
          treatments: { type: Type.ARRAY, items: { type: Type.STRING } },
          medicationInstructions: { type: Type.STRING },
          sideEffects: { type: Type.STRING },
          lifestyleRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          preventiveCare: { type: Type.ARRAY, items: { type: Type.STRING } },
          selfCareGuidance: { type: Type.STRING },
          infographicData: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              points: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    value: { type: Type.NUMBER }
                  }
                }
              }
            },
            required: ["conditionExplanation", "treatments", "medicationInstructions", "sideEffects", "lifestyleRecommendations", "preventiveCare", "selfCareGuidance", "infographicData"]
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function generateAudio(text: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this medical information clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Failed to generate audio");
  return base64Audio;
}
