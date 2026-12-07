export type InterviewFeedback = {
  strengths: string[];
  improvements: string[];
  score: number;
  summary: string;
};

export function generateInterviewFeedback(field: string, transcript: string): InterviewFeedback {
  const normalizedField = field.trim() || "your target field";
  const transcriptWords = transcript.trim() ? transcript.split(/\s+/).length : 0;

  const strengths = [
    `You described your goals in ${normalizedField} with a clear sense of focus.`,
    transcriptWords > 25
      ? "Your answer included specific detail and showed a strong ability to explain your experience."
      : "You communicated your perspective in a concise way that is easy to follow.",
  ];

  const improvements = [
    `Add one example that connects your experience directly to the most important skills in ${normalizedField}.`,
    "Use the STAR structure more deliberately to make your answer sound more polished and memorable.",
    "Close with a short summary of why you are a strong fit and what you want to do next.",
  ];

  return {
    strengths,
    improvements,
    score: Math.min(95, 74 + Math.max(0, Math.min(18, transcriptWords / 18))),
    summary: `Overall, your interview response showed strong intent and a good foundation in ${normalizedField}. The next step is to sharpen it with clearer examples and a stronger closing statement.`,
  };
}

export function createInterviewPrompt(field: string) {
  return "You are a professional mock interviewer for " + (field.trim() || "the user target field") + ". Ask one realistic question at a time and use relevant follow-up questions. Keep the session professional, concise, and age-appropriate. Never use romantic or intimate framing. When the user says the interview is finished, give specific feedback with strengths and actionable improvements. Do not claim skills the user did not demonstrate.";
}
