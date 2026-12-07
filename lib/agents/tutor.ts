export type LessonPlan = {
  topic: string;
  objective: string;
  checkpoints: string[];
};

export function buildLessonPlan(topic: string): LessonPlan {
  const normalizedTopic = topic.trim() || "general learning";

  return {
    topic: normalizedTopic,
    objective: `Build a practical mastery plan for ${normalizedTopic} with clear examples, guided practice, and a final recap.`,
    checkpoints: [
      `Define the core idea behind ${normalizedTopic}.`,
      `Work through one concrete example and one common misconception.`,
      `Practice a short application exercise and review the answer.`,
      `End with a summary of what to study next.`,
    ],
  };
}

export function createTutorPrompt(topic: string) {
  return `You are a calm, encouraging learning coach. Help the user learn ${topic} through concise explanations, examples, and active recall. Keep responses practical, brief, and adaptive.`;
}
