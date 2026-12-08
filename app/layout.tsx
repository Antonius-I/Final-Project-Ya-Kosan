import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Splash } from "@/lib/splash";
import { PwaRegister } from "@/components/pwa-register";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "Ya!Kosan",
  description: "Pay your rent and report building problems in one app.",
  appleWebApp: { capable: true, title: "Ya!Kosan", statusBarStyle: "default" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#15192B" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <head>
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body className="font-sans">
        <StoreProvider>
          <Splash />
          <PwaRegister />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
