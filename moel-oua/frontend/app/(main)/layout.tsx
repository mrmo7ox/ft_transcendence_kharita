import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "42 Quiz",
  description: "A quiz game for 42 students",
  icons: {
    icon: "/logo.ico", 
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning 
        className={`${inter.className} min-h-full flex flex-row`}
      >
        <div className="flex-1 flex flex-col min-h-screen bg-[#15181e]">
          <Header isAuthenticated={true} />
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}
