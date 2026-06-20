import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuthProvider } from "@/components/AuthContext";
import { cookies } from "next/headers";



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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token");
  const isAuth = !!token;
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
          <AuthProvider initialAuth={isAuth}>
            <Header />
            {children}
            <Footer />
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
