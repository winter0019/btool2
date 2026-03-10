import { GoogleGenAI, Type, Modality } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const SUBJECTS = {
  ENGLISH: "English",
  SCIENCE: "Science",
  ARITHMETIC: "Arithmetic",
  ART: "Art and Creativity",
  CULTURE: "Nigerian Culture",
};

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  visualHint?: string;
}

async function callWithRetry(fn: () => Promise<any>, maxRetries = 3, initialDelay = 2000) {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      const is429 = error?.message?.includes('429') || error?.status === 429;
      if (is429 && i < maxRetries - 1) {
        const delay = initialDelay * Math.pow(2, i);
        console.warn(`Gemini API 429 (Quota Exceeded). Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export async function generateLesson(subject: string, studentName: string, teacher: any): Promise<string> {
  const prompt = `Act as ${teacher.name}, a ${teacher.personality} Nigerian primary school teacher. 
  The student's name is ${studentName}.
  Give a very short, fun, and engaging lesson (max 4-5 sentences) for a 5-12 year old on the subject of ${subject}. 
  Use a warm, conversational tone. Address ${studentName} directly and warmly.
  Use simple words and relatable Nigerian examples (like market days, local foods, or festivals). 
  Make it sound like you are talking to them in person.
  End with "Are you ready for a quick quiz, ${studentName}? Oya, let's go!"`;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
    }));
    return response.text || `Let's learn something new today, ${studentName}!`;
  } catch (error) {
    console.error("Error generating lesson:", error);
    return `Let's learn something new today, ${studentName}!`;
  }
}

export async function generateQuiz(subject: string, studentName: string, level: number = 1): Promise<Question[]> {
  const prompt = `Generate 10 fun and educational quiz questions for a Nigerian primary school student named ${studentName} (age 5-12) for the subject: ${subject}. 
  The level is ${level}. 
  Include cultural context where appropriate.
  Each question should have 4 options and a clear, encouraging explanation.`;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              text: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              visualHint: { type: Type.STRING },
            },
            required: ["id", "text", "options", "correctAnswer", "explanation"],
          },
        },
      },
    }));
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error generating quiz:", error);
    return [];
  }
}

export async function getAIFeedback(results: any, studentName: string, teacher: any): Promise<string> {
  const prompt = `Act as ${teacher.name}, a ${teacher.personality} Nigerian primary school teacher. 
  Review these quiz results for ${studentName}: ${JSON.stringify(results)}.
  Provide a warm, encouraging summary (about 3-4 sentences). 
  Address ${studentName} by name.
  Highlight their strengths and gently suggest what to practice next. 
  Use a conversational, supportive tone with a bit of Nigerian flair (like "Well done, my pikin!" or "You try well well!").`;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
    }));
    return response.text || "Great job today! Keep learning!";
  } catch (error) {
    console.error("Error getting feedback:", error);
    return "Great job today! Keep learning!";
  }
}

const speechCache = new Map<string, string>();

export async function generateSpeech(text: string, personality: string, mood: string = 'warm'): Promise<string | undefined> {
  const cacheKey = `${personality}-${mood}-${text}`;
  if (speechCache.has(cacheKey)) {
    return speechCache.get(cacheKey);
  }

  const voiceMap: Record<string, string> = {
    cheerful: 'Kore', // Warm, friendly female
    energetic: 'Puck', // Youthful, vibrant
    calm: 'Charon', // Mature, steady
    'strict-but-kind': 'Fenrir', // Deep, authoritative but warm
  };

  const voiceName = voiceMap[personality] || 'Kore';
  
  // Refined prompts to emphasize natural prosody and Nigerian lilt
  const moodPrompts: Record<string, string> = {
    warm: `As a friendly Nigerian teacher, say this warmly and naturally to your student: "${text}"`,
    excited: `As an enthusiastic Nigerian teacher, say this with great joy and energy: "${text}"`,
    calm: `As a patient Nigerian teacher, say this in a soft, soothing, and steady voice: "${text}"`,
    serious: `As a focused Nigerian teacher, say this clearly and firmly, but with underlying kindness: "${text}"`,
    question: `As a curious Nigerian teacher, ask this question with an engaging and inquisitive tone: "${text}"`,
  };

  const styledText = moodPrompts[mood] || moodPrompts.warm;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: styledText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    }));

    const audioData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (audioData) {
      speechCache.set(cacheKey, audioData);
      // Limit cache size to 50 items to prevent memory issues
      if (speechCache.size > 50) {
        const firstKey = speechCache.keys().next().value;
        if (firstKey) speechCache.delete(firstKey);
      }
    }
    return audioData;
  } catch (error: any) {
    // Gracefully handle 429 errors without spamming the console
    if (error?.message?.includes('429') || error?.status === 429) {
      console.warn("Gemini TTS Quota exceeded (429). Falling back to browser TTS.");
    } else {
      console.error("Error generating speech:", error);
    }
    return undefined;
  }
}

export interface StudentAnalysis {
  emotion: string;
  confidence: number; // 0-100
  focus: number; // 0-100
  summary: string;
}

export async function smartMatchOption(
  transcript: string, 
  options: string[], 
  openaiKey?: string
): Promise<string | null> {
  const prompt = `A student said: "${transcript}". 
  Which of these options were they trying to say? 
  Options: ${options.join(', ')}.
  Return ONLY the exact option text that matches best, or "null" if no match is clear.`;

  if (openaiKey) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0
        })
      });
      const data = await response.json();
      const result = data.choices[0].message.content.trim();
      return result === 'null' ? null : result;
    } catch (error) {
      console.error("OpenAI matching failed:", error);
    }
  }

  // Fallback to Gemini
  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
    }));
    const result = response.text.trim();
    return result === 'null' ? null : result;
  } catch (error) {
    console.error("Gemini matching failed:", error);
    return null;
  }
}
export async function analyzeStudentState(base64Image: string): Promise<StudentAnalysis> {
  const prompt = `Analyze this student's face during a quiz. 
  Identify their primary emotion (e.g., happy, confused, focused, frustrated, neutral).
  Estimate their confidence level (0-100) and focus level (0-100).
  Provide a very brief summary (1 sentence).
  Return as JSON.`;

  try {
    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: [
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: base64Image,
          },
        },
        { text: prompt },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            emotion: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            focus: { type: Type.NUMBER },
            summary: { type: Type.STRING },
          },
          required: ["emotion", "confidence", "focus", "summary"],
        },
      },
    }));
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Error analyzing student state:", error);
    return { emotion: "neutral", confidence: 50, focus: 50, summary: "Analysis unavailable." };
  }
}
