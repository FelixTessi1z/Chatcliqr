import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { ThemeProvider } from "next-themes"; // ✅ Added
import "./globals.css";
import { CliqrAIChat } from "@/components/cliqr-ai-chat"  // ⭐ ADD THIS

export const metadata: Metadata = {
  title: "Chatcliqr | AI Chatbot Builder for Business Automation",
  description:
    "Build, train, and deploy custom AI assistants that engage visitors, capture leads, and automate replies — no coding needed. Start your 7-day free trial today.",
  keywords:
    "AI chatbot builder, business automation, GPT-4o chatbot, no-code AI assistant, lead capture, customer support automation",
  generator: "v0.app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && window.ethereum) {
                try {
                  Object.defineProperty(window, 'ethereum', {
                    value: window.ethereum,
                    writable: false,
                    configurable: false
                  });
                } catch (e) {
                  // Silently ignore if property is already non-configurable
                }
              }
            `,
          }}
        />
      </head>
      <body
        className={`font-sans ${GeistSans.variable} ${GeistMono.variable} bg-background text-foreground`}
      >
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
            <Suspense fallback={null}>{children}</Suspense>
            <Analytics />
          </ThemeProvider>
        <CliqrAIChat /> {/* ⭐ ADD THIS */}
      </body>
    </html>
  );
}
