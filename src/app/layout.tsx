import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navigation } from "@/components/Navigation";

export const metadata: Metadata = {
  title: "GitGlow | GitHub Profile & Repository Analytics",
  description: "Discover rich insights, activity trends, repository health, and deep repository language and dependency evolution.",
  openGraph: {
    title: "GitGlow | GitHub Profile & Repository Analytics",
    description: "Discover rich insights, activity trends, and deep repository evolution.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GitGlow | GitHub Profile & Repository Analytics",
    description: "Discover rich insights, activity trends, and deep repository evolution.",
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
      className="h-full antialiased"
      style={{
        ["--font-inter" as any]: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        ["--font-outfit" as any]: "Outfit, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <TooltipProvider>
            <Navigation />
            <div className="flex-1 flex flex-col">{children}</div>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
