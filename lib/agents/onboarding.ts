export type OnboardingProfile = {
  name: string;
  age?: number;
  topic: string;
  field?: string;
};

const normalizeText = (value: string) =>
  value
    .replace(/\u2019/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const mapFieldValue = (value: string) => {
  const normalized = value.toLowerCase().trim();
  if (normalized === "pm") return "product management";
  if (normalized === "ux") return "design";
  if (normalized === "ml") return "machine learning";
  return normalized;
};

const extractName = (raw: string) => {
  const text = normalizeText(raw);
  const patterns = [
    /(?:my name is|i am|i'm|call me)\s+([A-Z][A-Za-z'\-]*(?:\s+[A-Z][A-Za-z'\-]*){0,3})/i,
    /(?:hello|hi)[,\s]+([A-Z][A-Za-z'\-]*(?:\s+[A-Z][A-Za-z'\-]*){0,3})/i,
    /(?:name\s*(?:is|:)|name\s+)([A-Z][A-Za-z'\-]*(?:\s+[A-Z][A-Za-z'\-]*){0,3})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      return normalizeText(match[1]).replace(/[.?!,]+$/, "");
    }
  }

  return "Unknown";
};

const extractAge = (raw: string) => {
  const text = normalizeText(raw);
  const patterns = [
    /(?:i am|i'm|age|years old)\s*(\d{1,2})\b/i,
    /^(\d{1,2})\./,
    /\b(\d{1,2})\b(?=\s*(?:years old|years|old|\.|,|$))/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const value = Number.parseInt(match[1], 10);
      if (Number.isFinite(value) && value > 0 && value < 100) {
        return value;
      }
    }
  }

  return undefined;
};

const extractTopicAndField = (raw: string) => {
  const text = normalizeText(raw);
  const lower = text.toLowerCase();

  const topics = [
    /(?:learn|study|practice|want to learn|interested in|focus on)\s+([a-z0-9 &/.-]+?)(?=\s*(?:for|and|,|\.|$))/i,
    /(?:about|on)\s+([a-z0-9 &/.-]+?)(?=\s*(?:for|and|,|\.|$))/i,
  ];

  let topic = "general learning";
  for (const pattern of topics) {
    const match = text.match(pattern);
    if (match?.[1]) {
      topic = normalizeText(match[1]).replace(/[.?!,]+$/, "");
      break;
    }
  }

  if (lower.includes("software engineering")) {
    topic = "software engineering";
  }
  if (lower.includes("product strategy")) {
    topic = "product strategy";
  }

  let field = topic;
  const fieldMatch = text.match(/(?:career in|field is|field:|role is|interview for|for a career in)\s*([A-Za-z0-9 &/.-]+)/i);

  if (/\bproduct management\b|\bpm\b/i.test(text)) {
    field = "product management";
  } else if (/\bsoftware engineering\b/i.test(text)) {
    field = "software engineering";
  } else if (fieldMatch?.[1]) {
    field = mapFieldValue(fieldMatch[1]).replace(/[.?!,]+$/, "");
  }

  if (!field || !field.trim()) {
    field = topic;
  }

  return { topic, field };
};

export function extractOnboardingProfile(raw: string): OnboardingProfile {
  const text = normalizeText(raw);
  const { topic, field } = extractTopicAndField(text);
  const age = extractAge(text);

  return {
    name: extractName(text),
    age,
    topic,
    field,
  };
}

export function isOnboardingComplete(profile: Partial<OnboardingProfile>): boolean {
  if (
    !profile.name ||
    !profile.name.trim() ||
    profile.name.trim().toLowerCase() === "unknown"
  ) return false;
  if (!(profile.topic?.trim() || profile.field?.trim())) return false;
  if (
    typeof profile.age !== "number" ||
    !Number.isInteger(profile.age) ||
    profile.age < 1 ||
    profile.age > 120
  ) {
    return false;
  }
  return true;
}

export function resolveOnboardingRoute(profile: Partial<OnboardingProfile>): "onboarding" | "mode" {
  return isOnboardingComplete(profile) ? "mode" : "onboarding";
}
