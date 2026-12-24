import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TicketsProvider } from "@/components/tickets-provider";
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
  title: "Support Desk",
  description: "Report and track college support tickets.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TicketsProvider>{children}</TicketsProvider>
      </body>
    </html>
  );
}
