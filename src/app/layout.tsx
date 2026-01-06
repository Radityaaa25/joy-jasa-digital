import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
// 1. Import Toaster dari sonner
import { Toaster } from "@/src/components/ui/sonner"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Joy Jasa Digital",
  description: "Aplikasi Biro Jasa Terpercaya",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={inter.className}>
        {children}
        {/* 2. Pasang komponen Toaster di sini (sebelum penutup body) */}
        <Toaster />
      </body>
    </html>
  );
}