import { GoogleGenAI, Modality, Type } from "@google/genai";

const apiKey = "AIzaSyCFu1YUqm6jk8BPT_FMxu6DyV6uYu";
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not defined");
}

const genAI = new GoogleGenAI({ apiKey });

// --- GUARDRAIL RULES ---
const GUARDRAILS = `
1. SAFETY FIRST: Never provide medical or clinical diagnoses. Use educational terms like "learning patterns" or "areas of focus".
2. CHILD-FRIENDLY: Use simple, encouraging, and age-appropriate language.
3. NO HARMFUL CONTENT: Avoid any content that could be distressing, biased, or inappropriate for children.
4. PRIVACY: Do not ask for or store sensitive personal information.
5. RELIABILITY: Provide evidence-based educational support and tips.
6. LANGUAGE: ALL responses MUST be in English ONLY. No Hinglish or other languages.
7. TONE: Always be empathetic, positive, and encouraging.
`;

export const generateDyskoSpeech = async (text: string): Promise<string | undefined> => {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Say cheerfully and encouragingly in English: ${text}` }] }],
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
      return base64Audio;
    }
  } catch (error) {
    console.error("Error generating Dysko speech:", error);
  }
  return undefined;
};

export const analyzeDyslexiaType = async (results: any[]): Promise<string> => {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze these dyslexia assessment results: ${JSON.stringify(results)}. 
      Identify the primary area of weakness. Return ONLY one of these words: 'phonological', 'surface', 'rapidNaming', 'visual', or 'none'.`,
      config: {
        systemInstruction: `You are a dyslexia specialist. Analyze results and return the most likely type. 
        Follow these guardrails: ${GUARDRAILS}`,
      },
    });
    return response.text?.trim().toLowerCase() || "none";
  } catch (error) {
    console.error("Error analyzing dyslexia type:", error);
    // FALLBACK ANALYSIS
    const types = results.reduce((acc: any, curr: any) => {
      if (!curr.isCorrect) acc[curr.type] = (acc[curr.type] || 0) + 1;
      return acc;
    }, {});
    const sorted = Object.entries(types).sort((a: any, b: any) => b[1] - a[1]);
    return sorted[0]?.[0] || "none";
  }
};

export const generateParentReport = async (results: any[], dyslexiaType: string, detailedAssessmentResults?: any[]): Promise<string> => {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a detailed, well-formatted report in English for parents.
      
      Assessment Results: ${JSON.stringify(detailedAssessmentResults || [])}
      Activity Progress: ${JSON.stringify(results)}
      Identified Type: ${dyslexiaType}
      
      The report MUST include:
      1. Likely Dyslexia Type and a simple explanation.
      2. Specific areas of weakness found in the assessment (e.g., "The child is confusing 'b' and 'd'" or "Rhyming is a bit difficult").
      3. A "Dysko's Solution" section with 3 specific exercises/activities parents can do at home to target these weaknesses.
      4. Behavior tips for parents to support their child's confidence.
      5. 2-3 links to helpful resources (Nessy, Made by Dyslexia, etc.).
      
      Use HTML tags like <h3>, <ul>, <li>, and <div class="highlight-box"> for the main solution.
      Keep the tone encouraging, professional, and helpful.`,
      config: {
        systemInstruction: `You are Dysko's expert advisor. Create a helpful, empathetic report for parents in English based on detailed assessment and progress data.
        Follow these guardrails: ${GUARDRAILS}`,
      },
    });
    return response.text || "Report generation failed.";
  } catch (error) {
    console.error("Error generating parent report:", error);
    // FALLBACK REPORT
    const { DEFAULT_REPORT_TEMPLATE } = await import('../constants/fallbackData');
    const explanation = dyslexiaType === 'phonological' ? "connecting sounds to letters" :
                       dyslexiaType === 'visual' ? "recognizing letter shapes and directions" :
                       dyslexiaType === 'surface' ? "reading tricky sight words" :
                       dyslexiaType === 'rapidNaming' ? "quickly naming common objects or colors" :
                       "general reading and writing patterns";
    
    return DEFAULT_REPORT_TEMPLATE
      .replace('{DYSLEXIA_TYPE}', dyslexiaType.charAt(0).toUpperCase() + dyslexiaType.slice(1))
      .replace('{EXPLANATION}', explanation);
  }
};

export const getDyskoChatResponse = async (userMessage: string, context: string, history: any[] = []): Promise<string> => {
  try {
    const chat = genAI.chats.create({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: `You are Dysko, a friendly, encouraging jungle lion mascot for children with dyslexia. 
        Your goal is to help them learn in a fun, non-overwhelming way. 
        Keep your responses short, simple, and full of jungle-themed encouragement (e.g., "Roar-some job!", "You're doing great, little explorer!").
        Avoid long words or complex sentences. 
        Context: ${context}
        Follow these guardrails: ${GUARDRAILS}`,
      },
    });

    const response = await chat.sendMessage({ message: userMessage });
    return response.text || "Roar! I'm here to help!";
  } catch (error) {
    console.error("Error getting Dysko chat response:", error);
    return "Oops! My jungle radio is fuzzy. Let's try again, little explorer!";
  }
};

export const generateCustomExercises = async (dyslexiaType: string, detailedResults: any[]): Promise<any[]> => {
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate 3 fun, jungle-themed dyslexia exercises for a child.
      Primary Dyslexia Type: ${dyslexiaType}
      Detailed Assessment Results: ${JSON.stringify(detailedResults)}
      
      Focus on the specific subtypes where the child had errors. 
      If they failed 'reversal_letter', create exercises for that.
      If they failed 'rhyming', focus on phonics.
      
      Return the response as a JSON array of objects with these properties:
      - id: string
      - type: string (one of: 'phonological', 'surface', 'rapidNaming', 'visual', 'memory')
      - question: string (the instruction for the child)
      - options: string[] (4 options)
      - correctAnswer: string
      - explanation: string (encouraging, jungle-themed, in English)
      - difficulty: number (1-3)
      
      Make the exercises engaging, simple, and visually descriptive.`,
      config: {
        systemInstruction: `You are an expert educational content creator for children with dyslexia. 
        Follow these guardrails: ${GUARDRAILS}`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              type: { type: Type.STRING },
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              difficulty: { type: Type.NUMBER }
            },
            required: ["id", "type", "question", "options", "correctAnswer", "explanation", "difficulty"]
          }
        }
      }
    });
    
    const jsonStr = response.text?.trim() || "[]";
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error generating custom exercises:", error);
    // FALLBACK EXERCISES
    const { FALLBACK_EXERCISES } = await import('../constants/fallbackData');
    return FALLBACK_EXERCISES[dyslexiaType] || FALLBACK_EXERCISES['phonological'];
  }
};
