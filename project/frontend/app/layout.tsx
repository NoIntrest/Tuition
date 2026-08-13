import type { Metadata } from "next";
import type { ReactNode } from "react";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains-mono", weight: ["400", "500"] });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk", weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "TT: Minimalist Techno Python Bootcamp",
  description: "Register and pay securely for the Python Bootcamp.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`${jetbrainsMono.variable} ${spaceGrotesk.variable} min-h-screen flex flex-col antialiased`} suppressHydrationWarning>
        <header className="bg-background-matte docked full-width top-0 border-b border-grid-line z-50">
          <nav className="flex justify-between items-center px-margin-lg py-grid-unit w-full max-w-container-max mx-auto h-[64px]">
            <div className="text-headline-md font-display text-primary tracking-widest">TT_PYTHON</div>
            <div className="hidden md:flex gap-gutter items-center h-full">
              <a className="text-label-sm font-sans text-primary active-nav h-full flex items-center hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300 px-4" href="#overview">01. OVERVIEW</a>
              <a className="text-label-sm font-sans text-on-surface-variant h-full flex items-center hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300 px-4" href="#curriculum">02. CURRICULUM</a>
              <a className="text-label-sm font-sans text-on-surface-variant h-full flex items-center hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300 px-4" href="#instructors">03. INSTRUCTORS</a>
              <a className="text-label-sm font-sans text-on-surface-variant h-full flex items-center hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300 px-4" href="#apply">04. APPLY</a>
            </div>
            <a className="wireframe-border px-4 py-2 text-label-sm font-sans hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300" href="#">LOGIN</a>
          </nav>
        </header>

        {children}

        <footer className="bg-background-matte docked full-width bottom-0 border-t border-grid-line z-40">
          <div className="flex flex-col md:flex-row justify-center items-center gap-gutter py-margin-sm w-full">
            <span className="text-label-sm font-sans text-text-muted">© TT BOOTCAMP 2024</span>
            <span className="hidden md:inline text-grid-line">|</span>
            <div className="flex gap-gutter">
              <a className="text-label-sm font-sans text-text-muted hover:text-primary transition-all duration-300" href="#">CONTACT: COMS@TT.DEV</a>
              <a className="text-label-sm font-sans text-text-muted hover:text-primary transition-all duration-300" href="#">TERMS OF SERVICE</a>
              <a className="text-label-sm font-sans text-text-muted hover:text-primary transition-all duration-300" href="#">PRIVACY POLICY</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
