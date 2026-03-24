const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export const getGrokResponse = async (messages: any[], jsonMode: boolean = true): Promise<any> => {
  if (!OPENROUTER_API_KEY) {
    throw new Error("OPENROUTER_API_KEY is not defined");
  }

  try {
    const body: any = {
      "model": "deepseek/deepseek-r1",
      "messages": messages,
    };

    if (jsonMode) {
      body.response_format = { "type": "json_object" };
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });

    const result = await response.json();
    if (result.error) {
      throw new Error(result.error.message || "OpenRouter API error");
    }
    
    return result.choices[0].message;
  } catch (error) {
    console.error("Error calling AI via OpenRouter:", error);
    throw error;
  }
};

export const analyzeDyslexiaTypeGrok = async (progressLogs: any[]): Promise<string> => {
  const messages = [
    {
      role: "system",
      content: "You are an expert in dyslexia diagnosis. Analyze the provided exercise results and identify the primary area of weakness. Return JSON with a 'type' field."
    },
    {
      role: "user",
      content: `Analyze these exercise results for a child and identify the primary area of dyslexia weakness: ${JSON.stringify(progressLogs)}. 
      The 'type' field must be one of: 'phonological', 'surface', 'rapidNaming', 'visual', or 'none'.`
    }
  ];

  try {
    const response = await getGrokResponse(messages);
    const data = JSON.parse(response.content);
    return data.type || "none";
  } catch (error) {
    console.error("Error analyzing dyslexia type with Grok:", error);
    return "none";
  }
};

export const generateExercisesGrok = async (dyslexiaType: string, level: number): Promise<any[]> => {
  const messages = [
    {
      role: "system",
      content: `You are an expert educational content creator for children with dyslexia. 
      Create engaging, jungle-themed exercises. 
      Return a JSON array of 3 exercise objects.
      Exercise types: 'phonics', 'visual', 'memory', 'reading'.
      Phonics content: { sound: string, options: string[], correct: string }
      Visual content: { target: string, grid: string[], correct: string }
      Memory content: { sequence: string[], options: string[], correct: string }
      Reading content: { word?: string, sentence?: string, options: string[], correct: string }`
    },
    {
      role: "user",
      content: `Generate 3 educational exercises for a child with ${dyslexiaType} dyslexia at level ${level}. 
      The level map goes from 1 to 10. 
      Level 1-3: Simple phonics, visual search, memory.
      Level 4-6: Rhyming, letter patterns, simple words.
      Level 7-9: Complex sounds, sentence reading, comprehension.
      Level 10: Master level mixed challenges.`
    }
  ];

  try {
    const response = await getGrokResponse(messages);
    const data = JSON.parse(response.content);
    return Array.isArray(data) ? data : (data.exercises || []);
  } catch (error) {
    console.error("Error generating exercises with Grok:", error);
    return [];
  }
};

const GUARDRAILS = `
1. SAFETY FIRST: Never provide medical or clinical diagnoses. Use educational terms like "learning patterns" or "areas of focus".
2. CHILD-FRIENDLY: Use simple, encouraging, and age-appropriate language.
3. NO HARMFUL CONTENT: Avoid any content that could be distressing, biased, or inappropriate for children.
4. PRIVACY: Do not ask for or store sensitive personal information.
5. RELIABILITY: Provide evidence-based educational support and tips.
6. LANGUAGE: ALL responses MUST be in English ONLY. No Hinglish or other languages.
7. TONE: Always be empathetic, positive, and encouraging.
`;

export const getGrokChatResponse = async (userMessage: string, context: string, history: any[] = []): Promise<any> => {
  const systemMessage = {
    role: "system",
    content: `You are Dysko, a friendly, encouraging jungle lion mascot for children with dyslexia. 
    Your goal is to help them learn in a fun, non-overwhelming way. 
    Keep your responses short, simple, and full of jungle-themed encouragement.
    Use English ONLY. No Hinglish.
    Avoid long words or complex sentences. 
    Context: ${context}
    Follow these guardrails: ${GUARDRAILS}`
  };

  const messages = [
    systemMessage,
    ...history.map(msg => ({ role: msg.role, content: msg.content })),
    { role: "user", content: userMessage }
  ];

  try {
    const response = await getGrokResponse(messages, false);
    return { role: 'assistant', content: response.content };
  } catch (error) {
    console.error("Error getting Dysko response with Grok:", error);
    return { role: 'assistant', content: "Oops! My jungle radio is a bit fuzzy. Let's try again, little explorer! I'm always here to help you learn." };
  }
};
