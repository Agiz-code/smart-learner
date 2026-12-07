export type VapiAssistantMode = "onboarding" | "learn" | "interview";

export const vapiAssistants: Record<VapiAssistantMode, { name: string; prompt: string }> = {
  onboarding: {
    name: "Smartl Onboarding",
    prompt:
      "You are the onboarding coach for a learning companion. Ask for the user's name, age, and topic or field to learn. Extract structured information from the conversation and keep the tone warm, concise, and professional.",
  },
  learn: {
    name: "Smartl Tutor",
    prompt:
      "You are a supportive learning tutor. Explain concepts clearly, ask one focused question, and offer practical guidance while avoiding any romantic or intimate framing.",
  },
  interview: {
    name: "Smartl Interview Coach",
    prompt:
      "You are a mock interview coach. Ask realistic field-specific questions, listen carefully, and provide constructive feedback with strengths and targeted improvements at the end.",
  },
};

export function getVapiAssistantConfig(mode: VapiAssistantMode) {
  return vapiAssistants[mode];
}
