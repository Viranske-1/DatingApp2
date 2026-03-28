import { GoogleGenAI, Modality, Type, ThinkingLevel } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

// 1. AI Dating Coach (Multi-turn chat)
export const createDatingCoach = () => {
  return ai.chats.create({
    model: "gemini-3.1-pro-preview",
    config: {
      systemInstruction: "You are Spark's AI Dating Coach. You help users with profile advice, icebreakers, and navigating the dating world with elegance and confidence. Be supportive, insightful, and maintain a sophisticated tone.",
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    },
  });
};

// 2. Date Spot Finder (Google Maps Grounding)
export const findDateSpots = async (query: string, latitude?: number, longitude?: number) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Suggest some romantic date spots for: ${query}`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: latitude && longitude ? { latitude, longitude } : undefined
        }
      }
    },
  });
  
  return {
    text: response.text,
    groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};

// 3. Dream Date Generator (Image Generation)
export const generateDreamDate = async (prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" = "1:1") => {
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        {
          text: `A romantic, high-quality, elegant dream date scene: ${prompt}`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio,
        imageSize: "1K"
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

// 4. Text to Speech (TTS)
export const speakText = async (text: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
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
  if (base64Audio) {
    return `data:audio/wav;base64,${base64Audio}`;
  }
  return null;
};

// 5. Generate Profile Music (Lyria)
export const generateProfileMusic = async (prompt: string) => {
  const response = await ai.models.generateContentStream({
    model: "lyria-3-clip-preview",
    contents: `Generate a 30-second romantic, elegant background track for a dating profile with this vibe: ${prompt}`,
    config: {
      responseModalities: [Modality.AUDIO],
    }
  });

  let audioBase64 = "";
  let mimeType = "audio/wav";

  for await (const chunk of response) {
    const parts = chunk.candidates?.[0]?.content?.parts;
    if (!parts) continue;
    for (const part of parts) {
      if (part.inlineData?.data) {
        if (!audioBase64 && part.inlineData.mimeType) {
          mimeType = part.inlineData.mimeType;
        }
        audioBase64 += part.inlineData.data;
      }
    }
  }

  if (!audioBase64) return null;

  const binary = atob(audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
};

// 6. Generate Video Intro (Veo)
export const generateVideoIntro = async (imageBytes: string, prompt: string) => {
  let operation = await ai.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Animate this profile photo with subtle, elegant motion: ${prompt}`,
    image: {
      imageBytes: imageBytes.split(',')[1], // Remove data:image/png;base64,
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: '9:16'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    operation = await ai.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) return null;

  const response = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': process.env.GEMINI_API_KEY!,
    },
  });
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
};

// 7. Live Voice Assistant (Session Setup)
export const connectToLiveAssistant = (callbacks: any) => {
  return ai.live.connect({
    model: "gemini-3.1-flash-live-preview",
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
      },
      systemInstruction: "You are Spark's Voice Assistant. You help users hands-free with their dating profile and suggestions.",
    },
  });
};

// 8. Generate AI Insight
export const generateAiInsight = async (profile: any) => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-flash-lite-preview",
    contents: `Analyze this dating profile and provide a short, witty, and charming "AI Insight" about why they might be a good match. Profile: Name: ${profile.name}, Age: ${profile.age}, Role: ${profile.role}, Bio: ${profile.bio}, Interests: ${profile.interests?.join(', ') || 'Various'}. Keep it under 150 characters.`,
  });
  return response.text;
};
