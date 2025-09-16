import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // Prevent zoom for gaming experience
};

export const metadata: Metadata = {
  title: "StakUp Plinko - Win Amazing Prizes!",
  description: "Drop the ball and win incredible prizes including Jordan sneakers, Rolex watches, iPhones, and more! Play StakUp Plinko now.",
  keywords: "plinko, prizes, games, win, jordan, rolex, iphone, stakup",
  authors: [{ name: "StakUp" }],
  creator: "StakUp",
  publisher: "StakUp",
  robots: "index, follow",
  openGraph: {
    title: "StakUp Plinko - Win Amazing Prizes!",
    description: "Drop the ball and win incredible prizes including Jordan sneakers, Rolex watches, iPhones, and more!",
    type: "website",
    locale: "en_US",
    siteName: "StakUp Plinko",
  },
  twitter: {
    card: "summary_large_image",
    title: "StakUp Plinko - Win Amazing Prizes!",
    description: "Drop the ball and win incredible prizes including Jordan sneakers, Rolex watches, iPhones, and more!",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
