import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

import type { Metadata } from "next";
import Script from "next/script";

import { STORAGE_KEYS } from "@/lib/storage";

import "./globals.css";

export const metadata: Metadata = {
  title: "QCM Studio",
  description: "Plateforme personnelle de préparation aux examens QCM."
};

const themeScript = `
  try {
    const theme = localStorage.getItem("${STORAGE_KEYS.theme}") || "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
  } catch (error) {
    document.documentElement.classList.remove("dark");
  }
`;

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="bg-background text-foreground antialiased">
        <Script id="theme-script" strategy="beforeInteractive">
          {themeScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
