import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Archie - AI PRD & Master Prompt Generator",
  description: "Generate high-quality Master Prompts and PRDs for AI coding. Transform rough app ideas into structured, professional documentation.",
  keywords: ["PRD", "Master Prompt", "AI", "Developer Tools", "Documentation", "Archie"],
  authors: [{ name: "Archie" }],
  openGraph: {
    title: "Archie - AI PRD & Master Prompt Generator",
    description: "Generate high-quality Master Prompts and PRDs for AI coding",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased font-sans`}
      >
        <AppProviders>
          <ErrorBoundary>
            {children}
          </ErrorBoundary>
        </AppProviders>
        <Toaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
