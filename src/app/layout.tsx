import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MotionProvider } from "./components/motion/MotionProvider";
import { ThemeProvider } from "./components/ThemeProvider";
import { ServiceWorkerRegistration } from "./components/ServiceWorkerRegistration";

export const metadata: Metadata = {
  title: "Wedding Planner — by KlinikTools",
  description:
    "Rencanakan hari bahagia Anda dengan tenang, rapi, dan terorganisir bersama pasangan.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
          (function () {
            var validTheme = "light";

            try {
              var savedTheme = localStorage.getItem("wedding-planner-theme");
              if (savedTheme === "dark") {
                validTheme = "dark";
              } else if (savedTheme === "system") {
                localStorage.setItem("wedding-planner-theme", "light");
              }
            } catch {
              // Abaikan kegagalan akses localStorage pada mode private/terbatas.
            }

            var isDark = validTheme === "dark";

            document.documentElement.classList.toggle("dark", isDark);
            document.documentElement.style.colorScheme = isDark ? "dark" : "light";
          })();
        `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          <ServiceWorkerRegistration />
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
