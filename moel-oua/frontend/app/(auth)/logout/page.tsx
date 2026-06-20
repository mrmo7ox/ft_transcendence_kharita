"use client"

import { fas } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useState, useEffect } from "react";

export default function Logout()
{
    console.log("im on logout")
    const [sec, setSec] = useState(3);
    useEffect(()=>{
      document.cookie = "auth-token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      const timerEngine = setInterval(()=>{
            setSec((pre) => {
                return pre - 1;
            })
        },1000)
        return () => clearInterval(timerEngine);
    },[])

   return (
    <main className="w-[500px] flex flex-col items-center justify-center text-white px-6 relative overflow-hidden">
      <meta httpEquiv="refresh" content="5;url=/login" />
      
      <div className="z-10 w-full animate-[fadeIn_0.3s_ease-in-out]">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 shadow-inner">
            <FontAwesomeIcon icon={fas.faRightFromBracket} className="text-[#00babc] text-2xl animate-pulse" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black italic tracking-tight drop-shadow-xl uppercase text-center">
            DISCONNECTING <span className="text-[#00babc]">SESSION</span>
          </h1>
          <p className="text-[#8f9ba8] text-sm mt-2 text-center">
            Clearing your local environment...
          </p>
        </div>

        <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 md:p-10 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] relative overflow-hidden flex flex-col items-center justify-center">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#00babc]"></div>
          <div className="w-12 h-12 rounded-full border-4 border-white/5 border-l-[#00babc] animate-spin mb-6"></div>
          <p className="text-white font-mono text-sm mb-2 text-center tracking-wide">
            Terminating secure connection
          </p>
          <p className="text-[#8f9ba8] text-xs font-mono text-center">
            Redirecting to access portal in {sec} seconds...
          </p>
        </div>
      </div>
    </main>
  );
}