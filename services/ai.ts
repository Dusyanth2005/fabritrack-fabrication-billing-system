
import { GoogleGenAI, GenerateContentResponse, Modality } from "@google/genai";

/* Manual base64 decoding as required by guidelines */
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

/* Manual audio decoding for raw PCM data as required by guidelines */
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const aiService = {
  chat: async (prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[]) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview',
      history: history,
      config: {
        systemInstruction: "You are an expert Fabrication Workshop Assistant. Help the user with technical questions about welding, metal fabrication, measurements, materials, and cost optimization.",
      }
    });
    
    const response = await chat.sendMessage({ message: prompt });
    return response.text;
  },

  generateDesign: async (prompt: string, options: { modelType: 'standard' | 'pro', size?: '1K' | '2K' | '4K' }) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const model = options.modelType === 'pro' ? 'gemini-3-pro-image-preview' : 'gemini-2.5-flash-image';
    
    const response = await ai.models.generateContent({
      model: model,
      contents: [{
        parts: [{ text: `A professional 3D technical drawing and visual of a fabrication project: ${prompt}. Cinematic lighting, industrial design style, clear details.` }]
      }],
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          ...(options.modelType === 'pro' ? { imageSize: options.size || '1K' } : {})
        }
      }
    });

    // Extract the image part as per guidelines (iterate through all parts)
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          return `data:image/png;base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  },

  speak: async (text: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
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
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioContext,
        24000,
        1
      );
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();
    }
  }
};
