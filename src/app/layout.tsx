import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "天機玄樞 · MingLi Studio｜五大命理體系交叉驗證平台",
  description:
    "整合九典八字、真太陽時運勢 K 線、iztro 紫微斗數（空宮借星／三方四正／化忌疊沖）、京房八宮六爻納甲、合盤擇日與跨體系交叉驗證框架。",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
