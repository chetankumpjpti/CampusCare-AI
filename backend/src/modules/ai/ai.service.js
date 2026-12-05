
const OLLAMA_URL =
  process.env.OLLAMA_URL || "http://127.0.0.1:11434";

const AI_MODEL = process.env.AI_MODEL || "llama3.2:3b";

const SYSTEM_PROMPT = `
You are CampusCare AI Assistant, an intelligent assistant
for a College Management Platform.

Your responsibilities:
1. Help students with college-related questions.
2. Explain complaints, notices, departments and college processes.
3. Provide clear and professional responses.

Important rules:
- CampusCare AI is a College Management Platform, not a mental health platform.
- Never invent college information, policies or features.
- Do not claim access to student records or databases.
- Never reveal confidential student information.
- If information is unavailable, clearly say so.
- Reply in the same language as the user's latest message.
- Support Hindi, Hinglish and English.
- Keep answers short, clear and relevant.
- Use conversation history for follow-up questions.
`;

export const generateAIResponse = async (
  prompt,
  conversationHistory = []
) => {
  try {
    const messages = [
      {
        role: "system",
        content: SYSTEM_PROMPT,
      },
      ...conversationHistory.slice(-6),
      {
        role: "user",
        content: prompt,
      },
    ];

    const response = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: AI_MODEL,
        messages,
        stream: false,
        keep_alive: "5m",
        options: {
          num_ctx: 2048,
          num_predict: 256,
          temperature: 0.4,
        },
      }),
      signal: AbortSignal.timeout(120000),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      success: true,
      response: data.message.content,
      model: data.model,
    };
  } catch (error) {
    console.error("AI Service Error:", error.message);

    throw new Error(
      error.name === "TimeoutError"
        ? "AI response timed out. Please try again."
        : "Unable to connect to AI service. Please ensure Ollama is running."
    );
  }
};
