import { fontMono, fontSans } from "@/fonts";
import { Footer } from "@/components/footer";
import { Analytics } from "@vercel/analytics/react";
import type { Metadata } from "next";
import "./globals.css";
import Aurora from "@/backgrounds/Aurora/Aurora";

export const metadata: Metadata = {
  title: "Polkadot Next.js Starter",
  description: "A starter project for building Polkadot dApps with Next.js.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontMono.variable} font-[family-name:var(--font-sans)] antialiased dark relative`}
      >
        <div className="relative z-10 overflow-hidden pb-48">
          {children}
        </div>
      </body>
    </html>
  );
}
