import Header from "@/components/Header";
import "@/app/globals.css";

export default function LoginLayout({ children }) {
  return (
    <div className="flex flex-col min-h-screen bg-[#15181e]">
      <Header isAuthenticated={false} />
      <main className="flex-1 flex flex-col justify-center items-center px-4 md:px-10">
        {children}
      </main>
    </div>
  );
}