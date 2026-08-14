import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "TT: Python Bootcamp",
  description: "Register and pay securely for the Python Bootcamp.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`${inter.variable} font-sans min-h-screen flex flex-col`} suppressHydrationWarning>
        <header className="bg-white shadow-header sticky top-0 z-50">
          <nav className="flex justify-between items-center px-6 py-4 w-full max-w-7xl mx-auto h-[64px]">
            <div className="text-xl font-bold text-brand-blue tracking-tight">TT_PYTHON</div>
            <div className="hidden md:flex gap-8 items-center h-full">
              <a className="nav-link" href="#overview">Overview</a>
              <a className="nav-link" href="#curriculum">Curriculum</a>
              <a className="nav-link" href="#instructors">Instructors</a>
              <a className="btn-primary px-4 py-2 text-sm rounded-md" href="#apply">Apply Now</a>
            </div>
          </nav>
        </header>

        {children}

        <footer className="bg-bg-gray border-t border-border-color z-40 mt-auto">
          <div className="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-6 py-8 w-full gap-4">
            <div className="flex flex-col items-center md:items-start gap-1">
              <span className="text-lg font-bold text-brand-blue">TT_PYTHON</span>
              <span className="text-sm text-text-secondary">© 2024 TT Bootcamp Inc. All rights reserved.</span>
            </div>
            <div className="flex gap-6">
              <a className="text-sm text-text-secondary hover:text-brand-blue transition-colors duration-200" href="#">Contact Us</a>
              <a className="text-sm text-text-secondary hover:text-brand-blue transition-colors duration-200" href="#">Terms</a>
              <a className="text-sm text-text-secondary hover:text-brand-blue transition-colors duration-200" href="#">Privacy</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
