import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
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
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-4 py-4 sm:px-6">
            <Link href="/" className="shrink-0 text-xl font-bold">
              Zomato Lite
            </Link>
            <AccountMenu />
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6">
          {children}
        </main>
      </body>
    </html>
  );
}
