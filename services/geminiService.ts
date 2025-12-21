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

export const generateSlidesFromTopic = async (
  topic: string
): Promise<PresentationData> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            text: `Create a comprehensive and structured PowerPoint presentation about the following topic: "${topic}".
            
            Requirements:
            1. Create a logical flow of slides covering key aspects of the topic.
            2. For each slide, provide a clear, punchy Title.
            3. Provide 3-5 concise bullet points per slide.
            4. Write detailed Speaker Notes for each slide.
            5. The output must be strictly JSON matching the schema provided.`,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: {
              type: Type.STRING,
              description: "The main topic or title of the presentation",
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
    console.error("Error generating slides from topic:", error);
    throw error;
  }
};

export const editImageWithGemini = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<{ base64: string; mimeType: string }> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image part
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return {
            base64: part.inlineData.data,
            mimeType: part.inlineData.mimeType || 'image/png',
          };
        }
      }
    }
    
    throw new Error("No image generated in the response.");
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};