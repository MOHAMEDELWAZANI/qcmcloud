import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QCM Studio",
  description: "Plateforme personnelle de préparation aux examens QCM.",
  icons: {
    icon: "/QCMIcon.png",
    shortcut: "/QCMIcon.png",
    apple: "/QCMIcon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {/* Applique le theme avant le premier rendu pour eviter un flash blanc. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("qcm-theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}