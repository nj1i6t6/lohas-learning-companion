import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "../contexts/AuthContext";
import ViewModeSwitcher from "../components/ViewModeSwitcher";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "樂活學伴 - 熟齡學習社交平台",
  description: "專為50歲以上熟齡族群設計的學習與社交整合平台，讓您輕鬆學習新知識，結交志同道合的朋友。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=yes" />
        <meta name="theme-color" content="#0ea5e9" />
      </head>
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          <ViewModeSwitcher />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
