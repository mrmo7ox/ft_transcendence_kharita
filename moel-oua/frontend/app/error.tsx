"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExclamationTriangle, faRotateRight, faHome } from "@fortawesome/free-solid-svg-icons";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Critical Error:", error);
  }, [error]);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen text-white p-6 bg-[#0d1017]">
      <div className="absolute w-[400px] h-[400px] bg-[#00babc] opacity-[0.05] blur-[100px] rounded-full pointer-events-none"></div>

      <div className="z-10 flex flex-col items-center text-center max-w-lg">
        <div className="w-24 h-24 rounded-full bg-[#00babc]/10 flex items-center justify-center mb-8 border border-[#00babc]/20">
          <FontAwesomeIcon icon={faExclamationTriangle} className="text-[#00babc] text-4xl" />
        </div>
        
        <h1 className="text-6xl font-black italic tracking-tighter mb-4">SEGFAULT</h1>
        <p className="text-[#8f9ba8] text-lg mb-8 leading-relaxed">
          The process encountered an unexpected error. Don't worry, the kernel is still stable.
        </p>

        <div className="flex gap-4">
          <button
            onClick={() => reset()}
            className="px-6 py-3 rounded-full bg-[#00babc] text-[#15181e] font-black italic tracking-widest hover:bg-[#00d8db] transition-all duration-300 flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faRotateRight} /> RETRY
          </button>
          <Link
            href="/"
            className="px-6 py-3 rounded-full bg-white/5 border border-white/10 text-white font-bold tracking-widest hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
          >
            <FontAwesomeIcon icon={faHome} /> GO HOME
          </Link>
        </div>
      </div>
    </main>
  );
}