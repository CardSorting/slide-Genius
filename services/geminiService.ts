import { GoogleGenAI, Type } from "@google/genai";
import { SlideContent, PresentationData } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert presentation designer and content strategist. 
Your goal is to analyze provided documents (PDFs) and extract the key information to create a compelling PowerPoint presentation.

Rules:
1. Identify the main topic and structure the content into logical slides.
2. For each slide, provide a clear, punchy Title.
3. Summarize the content into bullet points (max 5 per slide). Keep them concise.
4. Write detailed Speaker Notes for each slide to help the presenter explain the content deeply.
5. Ensure the flow is narrative and engaging.
6. The output must be strictly JSON.
`;

export const generateSlidesFromPdf = async (
  base64Data: string,
  mimeType: string
): Promise<PresentationData> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: "Analyze this document and generate a structured presentation. Return a JSON object containing an array of slides.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: {
              type: Type.STRING,
              description: "The main topic or title of the document/presentation",
            },
            slides: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Title of the slide",
                  },
                  points: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Bullet points for the slide content",
                  },
                  speakerNotes: {
                    type: Type.STRING,
                    description: "Detailed notes for the speaker",
                  },
                },
                required: ["title", "points", "speakerNotes"],
              },
            },
          },
          required: ["topic", "slides"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini.");
    }

    const data = JSON.parse(text) as PresentationData;
    return data;
  } catch (error) {
    console.error("Error generating slides:", error);
    throw error;
  }
};