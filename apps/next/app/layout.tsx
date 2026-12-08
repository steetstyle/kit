import { themeScript } from "@kit/ui/lib/theme-script";
import type { Metadata } from "next";
import type * as React from "react";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Kit UI · Next.js",
  description: "Design system starter on shadcn/ui",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The theme script sets data-theme / data-mode before hydration.
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript({ defaultTheme: "electric" }) }} />
      </head>
      <body className="min-h-dvh antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
