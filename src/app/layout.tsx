import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import TrentChatbot from "@/components/TrentChatbot";
import AnalyticsTracker from "@/components/AnalyticsTracker";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F4F3EF",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: "Trent Kelly — The Science Beneath 22 Yards | TK Turf Services",
  description:
    "First-Class fast bowling intuition meets elite sports turf agronomy. Tournament consulting, drop-in wicket advisory, and cricket pitch engineering.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "TK Console",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${montserrat.variable} min-h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f4f4f5] text-[#121212] font-sans selection:bg-[#ffdc50] selection:text-[#121212]">
        {children}
        <AnalyticsTracker />
        <TrentChatbot />
      </body>
    </html>
  );
}
