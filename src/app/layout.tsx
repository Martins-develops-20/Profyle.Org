import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Profyle — Your experience. Your story. Your next opportunity.",
  description:
    "AI-powered resume builder that helps you turn real professional experience into clear, truthful, polished resumes.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#18181B] antialiased">
        {children}
      </body>
    </html>
  );
}
