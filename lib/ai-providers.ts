export const aiProviderOptions = [
  { name: "Victopia", address: "https://llm.victopialabs.com/v1" },
  {
    name: "Gemini",
    address: "https://generativelanguage.googleapis.com/v1beta/openai",
  },
  { name: "DeepSeek", address: "https://api.deepseek.com/v1" },
  { name: "OpenAI", address: "https://api.openai.com/v1" },
  { name: "OpenRouter", address: "https://openrouter.ai/api/v1" },
  { name: "Groq", address: "https://api.groq.com/openai/v1" },
  { name: "Vercel", address: "https://ai-gateway.vercel.sh/v1" },
  { name: "Other", address: "" },
] as const;

export type AiProviderName = (typeof aiProviderOptions)[number]["name"];

export const aiProviderNames = aiProviderOptions.map(
  (provider) => provider.name,
) as AiProviderName[];

export function isAiProviderName(value: string): value is AiProviderName {
  return (aiProviderNames as string[]).includes(value);
}

export type AiProviderView = {
  name: string;
  address: string;
  model: string;
  hint: string;
  active: boolean;
};
