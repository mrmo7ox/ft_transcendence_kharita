import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGhost } from "@fortawesome/free-solid-svg-icons";

export default function NotFound() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen text-white p-6 bg-[#0d1017]">
      <h1 className="text-[120px] font-black italic text-[#00babc] opacity-20 select-none">404</h1>
      <h2 className="text-3xl font-bold -mt-10 mb-4">PATH NOT FOUND</h2>
      <p className="text-[#8f9ba8] mb-8">The route you are looking for does not exist in the curriculum.</p>
      
      <Link 
        href="/" 
        className="px-8 py-3 rounded-full border border-[#00babc] text-[#00babc] font-bold hover:bg-[#00babc] hover:text-[#15181e] transition-all duration-300"
      >
        RETURN TO CURSUS
      </Link>
    </main>
  );
}