import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QCM Studio",
  description: "Plateforme personnelle de préparation aux examens QCM.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}