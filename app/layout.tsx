import type { Metadata } from "next";
import Link from "next/link";
import {
  ClerkProvider,
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import { hasClerkConfig } from "@/lib/auth/clerk";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smartl | Voice Learning Companion",
  description: "A voice-first learning companion for guided study and mock interview practice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const clerkEnabled = hasClerkConfig();

  const authActions = clerkEnabled ? (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <button className="rounded-full border border-slate-700 px-4 py-2 text-sm font-medium text-slate-100 hover:border-slate-500 hover:bg-slate-900">
            Sign in
          </button>
        </SignInButton>
        <SignUpButton mode="modal">
          <button className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400">
            Create account
          </button>
        </SignUpButton>
      </Show>
      <Show when="signed-in">
        <UserButton />
      </Show>
    </>
  ) : (
    <div className="rounded-full border border-dashed border-slate-600 px-3 py-1.5 text-xs uppercase tracking-[0.2em] text-slate-300">
      Demo auth mode
    </div>
  );

  const shell = (
    <>
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <a href="/" className="text-lg font-semibold tracking-tight text-white">
            SmartLearner
          </a>
          <div className="flex items-center gap-3">{authActions}</div>
        </div>
      </header>
      {children}
    </>
  );

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full bg-slate-950 text-slate-50">
        {clerkEnabled ? (
          <ClerkProvider
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            appearance={{
              elements: {
                formButtonPrimary: "bg-cyan-500 hover:bg-cyan-400 text-slate-950",
              },
            }}
          >
            {shell}
          </ClerkProvider>
        ) : (
          shell
        )}
      </body>
    </html>
  );
}
