import type { Metadata } from "next";
import "./globals.css";
import Navbar from "../components/Navbar";
import DemoBanner from "../components/DemoBanner";
import { isDemoMode } from "../lib/demoMode";

export const metadata: Metadata = {
  title: "Gift Tracker",
  description: "Track gifts, friends, and gift ideas",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {isDemoMode && <DemoBanner />}
        <Navbar />
        {children}
      </body>
    </html>
  );
}