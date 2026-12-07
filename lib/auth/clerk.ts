export function hasClerkConfig() {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";
  const secretKey = process.env.CLERK_SECRET_KEY ?? "";

  return /^(pk_test_|pk_live_)/.test(publishableKey) && /^(sk_test_|sk_live_)/.test(secretKey);
}

export const clerkStatus = hasClerkConfig() ? "configured" : "demo-mode";

export function getClerkConfig() {
  return {
    publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
    secretKey: process.env.CLERK_SECRET_KEY ?? "",
    isConfigured: hasClerkConfig(),
  };
}
