import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_TC, Noto_Serif_TC } from "next/font/google";
import { Toaster } from "sonner";
import { AppMotionProvider } from "@/components/common/MotionPrimitives";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans-tc",
  display: "swap",
});

const notoSerif = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["500", "600", "700", "900"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "天機玄樞 · MingLi Studio｜東西十脈命理交叉驗證平台",
  description:
    "整合九典八字、五格姓名學、真太陽時運勢 K 線、iztro 紫微斗數、NASA星曆西洋星盤、人類圖 BodyGraph、京房六爻與跨體系交叉驗證。支援手機 PWA 安裝。",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "天機玄樞",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4ecdc" },
    { media: "(prefers-color-scheme: dark)", color: "#13110e" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant" className={`${inter.variable} ${notoSansTC.variable} ${notoSerif.variable}`}>
      <body className="antialiased min-h-screen">
        <AppMotionProvider>{children}</AppMotionProvider>
        <Toaster
          position="top-center"
          richColors
          closeButton
          duration={2600}
          toastOptions={{
            style: {
              borderRadius: "14px",
              fontFamily: "var(--font-sans), sans-serif",
              fontSize: "13px",
            },
          }}
        />
      </body>
    </html>
  );
}
