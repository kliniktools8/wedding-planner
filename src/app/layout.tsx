import type { Metadata } from "next";
import "./globals.css";
import { MotionProvider } from "./components/motion/MotionProvider";

export const metadata: Metadata = {
  title: "Wedding Planner — by KlinikTools",
  description:
    "Rencanakan hari bahagia Anda dengan tenang, rapi, dan terorganisir bersama pasangan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#0F3D2E]">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
