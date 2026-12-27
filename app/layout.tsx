import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Zomato Lite",
  description: "Read and write restaurant reviews.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="font-sans antialiased">
        <header className="bg-brand text-white">
          <p className="mx-auto max-w-5xl px-4 py-4 text-xl font-bold sm:px-6">
            <Link href="/">Zomato Lite</Link>
          </p>
        </header>
        <main className="mx-auto max-w-5xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6">
          {children}
        </main>
      </body>
    </html>
  );
}
