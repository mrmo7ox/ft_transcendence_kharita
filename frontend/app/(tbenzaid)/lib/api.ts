import en from "@/messages/en.json";
import fr from "@/messages/fr.json";
import ar from "@/messages/ar.json";

const chatbotMessages: Record<string, any> = {
  en: en.chatbot,
  fr: fr.chatbot,
  ar: ar.chatbot,
};

export async function sendMessage(
  userId: string,
  question: string,
  locale: string,
  onChunk: (chunk: string) => void,
) {
  const messages = chatbotMessages[locale] ?? chatbotMessages.en;
  const ERROR_TEXT = messages.error;
  const RATE_LIMIT_TEXT = messages.rateLimit;

  let res: any;

  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_RAG_API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: userId,
        question: question,
        locale: locale,
      }),
    });
  } catch {
    onChunk(ERROR_TEXT);
    return;
  }

  if (res.status === 429) {
    onChunk(RATE_LIMIT_TEXT);
    return;
  }

  if (!res.ok || !res.body) {
    onChunk(ERROR_TEXT);
    return;
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { value, done } = await reader.read();

    if (done) {
      break;
    }

    const chunk = decoder.decode(value, { stream: true });

    if (chunk.includes("LLM_ERROR")) {
      onChunk(ERROR_TEXT);
      return;
    }

    onChunk(chunk);
  }
}
