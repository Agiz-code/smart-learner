import assert from "node:assert/strict";
import test from "node:test";

import {
  extractOnboardingProfile,
  isOnboardingComplete,
  resolveOnboardingRoute,
} from "../lib/agents/onboarding";

test("extracts a clean onboarding profile from a conversational answer", () => {
  const profile = extractOnboardingProfile(
    "Hi, I’m Priya. I’m 24 and I want to learn product strategy for a career in PM."
  );

  assert.equal(profile.name, "Priya");
  assert.equal(profile.age, 24);
  assert.equal(profile.topic, "product strategy");
  assert.equal(profile.field, "product management");
});

test("accepts a terse answer with field-only information", () => {
  const profile = extractOnboardingProfile("19. software engineering.");

  assert.equal(profile.name, "Unknown");
  assert.equal(profile.age, 19);
  assert.equal(profile.topic, "software engineering");
  assert.equal(profile.field, "software engineering");
});

test("requires a complete profile to pass the onboarding guard", () => {
  assert.equal(isOnboardingComplete({ name: "Sam", age: 26, topic: "math" }), true);
  assert.equal(isOnboardingComplete({ name: "Sam", age: 26, field: "design" }), true);
  assert.equal(
    isOnboardingComplete({ name: "", age: 12, topic: "biology" }),
    false
  );
  assert.equal(
    isOnboardingComplete({ name: "Alex", age: 17, topic: "" }),
    false
  );
  assert.equal(
    isOnboardingComplete({ name: "Alex", age: 121, topic: "biology" }),
    false
  );
});

test("routes users to the mode selector only after onboarding is complete", () => {
  assert.equal(
    resolveOnboardingRoute({ name: "Dana", age: 22, topic: "design" }),
    "mode"
  );
  assert.equal(
    resolveOnboardingRoute({ name: "", age: 21, topic: "design" }),
    "onboarding"
  );
});
