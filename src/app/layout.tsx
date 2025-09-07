import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "free_bot",
  description: "AI assistant that automatically selects the best free(and one paid) LLM for your query",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark" />
        <style
          dangerouslySetInnerHTML={{
            __html:
              'html,body{min-height:100%;background:#000;color:#fafafa;background-image:linear-gradient(135deg,#000000,#111827,rgba(88,28,135,0.2));background-attachment:fixed;background-repeat:no-repeat;background-size:cover}'
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <div className="min-h-screen w-full bg-gradient-to-br from-black via-gray-900 to-purple-900/20">
          {children}
        </div>
      </body>
    </html>
  );
}
