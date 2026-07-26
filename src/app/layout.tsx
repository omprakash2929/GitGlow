import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GitHub Profile Analyzer | Deep Insights",
  description: "Discover rich insights and activity trends for any GitHub developer in seconds. View stats, tech stacks, and repo health.",
  openGraph: {
    title: "GitHub Profile Analyzer",
    description: "Discover rich insights and activity trends for any GitHub developer in seconds.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitHub Profile Analyzer",
    description: "Discover rich insights and activity trends for any GitHub developer in seconds.",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
