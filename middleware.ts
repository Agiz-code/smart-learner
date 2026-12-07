import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher([
  "/mode(.*)",
  "/dashboard(.*)",
  "/onboarding(.*)",
  "/learn(.*)",
  "/interview(.*)",
  "/api/sessions(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|favicon.ico|.*\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)",
  ],
};
