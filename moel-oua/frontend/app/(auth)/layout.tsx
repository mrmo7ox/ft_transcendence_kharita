import Header from "@/components/Header";
import "@/app/globals.css";
import { AuthProvider } from "@/components/AuthContext";
import { cookies } from "next/headers";

export default async function LoginLayout({ 
  children 
}: { 
  children: React.ReactNode 
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token");
  const isAuth = !!token;
  
  return (
    <div className="flex flex-col min-h-screen bg-[#15181e]">
      <AuthProvider initialAuth={isAuth}>
        <Header />
        <main className="flex-1 flex flex-col justify-center items-center px-4 md:px-10">
          {children}
        </main>
      </AuthProvider>
    </div>
  );
}