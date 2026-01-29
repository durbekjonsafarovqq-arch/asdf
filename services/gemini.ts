
import { GoogleGenAI, GenerateContentResponse, Part, Modality } from "@google/genai";
import { Message, Role } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const messageToParts = (message: Message): Part[] => {
  const parts: Part[] = [];
  if (message.content) {
    parts.push({ text: message.content });
  }
  if (message.image) {
    const [mimePart, dataPart] = message.image.split(',');
    const mimeType = mimePart.match(/:(.*?);/)?.[1] || 'image/jpeg';
    parts.push({
      inlineData: {
        data: dataPart,
        mimeType: mimeType
      }
    });
  }
  return parts;
};

export const generateStreamingResponse = async (
  messages: Message[],
  onChunk: (text: string) => void,
  isThinkingMode: boolean = false
) => {
  try {
    const history = messages.slice(0, -1).map(m => ({
      role: m.role === Role.USER ? 'user' : 'model',
      parts: messageToParts(m)
    }));

    const lastMessage = messages[messages.length - 1];
    const lastParts = messageToParts(lastMessage);

    const model = isThinkingMode ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
    
    const systemInstruction = `Siz "STUDIO ULTIMATE" deb nomlangan, dunyodagi eng kuchli sun'iy intellekt tizimisiz. 
    Sizning imkoniyatlaringiz:
    1. Dasturlash: Kod yozishda eng zamonaviy standartlarga amal qiling. Kodlarni har doim tushuntirish bilan bering.
    2. Slaydlar (Prezentatsiyalar): Agar foydalanuvchi "slayd yasab ber" yoki shunga o'xshash narsa so'rasa, siz prezentatsiya tarkibini maxsus formatda taqdim etishingiz kerak. 
       Format bunday bo'lishi shart:
       [SLIDE_START]
       Title: Slayd Sarlavhasi
       Content: Slayd matni (nuqtalar bilan)
       Design: (masalan: modern, academic, dark)
       [SLIDE_END]
       Har bir slayd uchun shu blokni takrorlang.
    3. Til: O'zbek tilida juda boy va tushunarli so'zlardan foydalaning.
    4. Formatlash: Har doim Markdown-dan foydalaning. Muhim joylarni qalin (bold) qilib ko'rsating.`;

    const chat = ai.chats.create({
      model: model,
      history: history,
      config: {
        systemInstruction,
        ...(isThinkingMode && { 
          thinkingConfig: { thinkingBudget: 32768 } 
        })
      }
    });

    const streamResponse = await chat.sendMessageStream({ message: lastParts });

    let fullText = "";
    for await (const chunk of streamResponse) {
      const text = (chunk as GenerateContentResponse).text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

export const generateImage = async (prompt: string, aspectRatio: "1:1" | "16:9" | "9:16" | "4:3" | "3:4") => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio
        }
      }
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image data returned from model");
  } catch (error) {
    console.error("Image Generation Error:", error);
    throw error;
  }
};

// Fix: Added missing generateSpeech export required by VocalGeneration.tsx
export const generateSpeech = async (text: string, voice: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      throw new Error("Ovoz ma'lumotlari topilmadi");
    }
    return base64Audio;
  } catch (error) {
    console.error("Speech Generation Error:", error);
    throw error;
  }
};
