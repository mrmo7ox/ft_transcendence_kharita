"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

export default function RegisterPage() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Standard register attempted with:", { username, password });
  };

  
  const handleIntraRegister = () => {
    console.log("Redirecting to 42 Intranet OAuth...");
  };

  return (
    <main className="w-[500px] flex flex-col items-center justify-center text-white px-6 relative overflow-hidden">
      <div className="z-10 w-full animate-[fadeIn_0.3s_ease-in-out]">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4 shadow-inner">
            <FontAwesomeIcon icon={fas.faRightToBracket} className="text-[#00babc] text-2xl" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black italic tracking-tight drop-shadow-xl uppercase text-center">
            REGISTER <span className="text-[#00babc]">PORTAL</span>
          </h1>
          <p className="text-[#8f9ba8] text-sm mt-2 text-center">
            Enter your information to continue.
          </p>
        </div>
        <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 md:p-10 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-[#00babc]"></div>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="relative group">
              <FontAwesomeIcon 
                icon={fas.faUser} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f9ba8] group-focus-within:text-[#00babc] transition-colors duration-300" 
              />
              <input 
                type="text" 
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Username" 
                className="w-full bg-[#15181e]/80 border border-white/10 rounded-xl px-4 py-3.5 pl-11 text-white placeholder-white/30 focus:outline-none focus:border-[#00babc]/50 focus:ring-1 focus:ring-[#00babc]/50 focus:bg-[#00babc]/5 transition-all duration-300 font-mono text-sm"
              />
            </div>
            <div className="relative group">
              <FontAwesomeIcon 
                icon={fas.faEnvelope} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f9ba8] group-focus-within:text-[#00babc] transition-colors duration-300" 
              />
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email" 
                className="w-full bg-[#15181e]/80 border border-white/10 rounded-xl px-4 py-3.5 pl-11 text-white placeholder-white/30 focus:outline-none focus:border-[#00babc]/50 focus:ring-1 focus:ring-[#00babc]/50 focus:bg-[#00babc]/5 transition-all duration-300 font-mono text-sm"
              />
            </div>
              
            <div className="relative group">
              <FontAwesomeIcon 
                icon={fas.faLock} 
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f9ba8] group-focus-within:text-[#00babc] transition-colors duration-300" 
              />
              <input
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password" 
                className="w-full bg-[#15181e]/80 border border-white/10 rounded-xl px-4 py-3.5 pl-11 text-white placeholder-white/30 focus:outline-none focus:border-[#00babc]/50 focus:ring-1 focus:ring-[#00babc]/50 focus:bg-[#00babc]/5 transition-all duration-300 font-mono text-sm"
              />
            </div>
          <div className="flex flex-col gap-3">
          <button 
            type="submit"
            className="group cursor-pointer w-full mt-2 px-8 py-3.5 rounded-xl bg-[#00babc] text-[#15181e] font-black italic tracking-widest hover:bg-[#00d8db] hover:-translate-y-1 hover:shadow-[0_10px_20px_-10px_rgba(0,186,188,0.8)] transition-all duration-300 flex items-center justify-center gap-2"
          >
            REGISTER 
            <FontAwesomeIcon 
              icon={fas.faArrowRight} 
              className="text-sm transition-transform duration-300 group-hover:translate-x-1" 
            />
          </button>
          <button 
            type="button"
            onClick={handleIntraRegister}
            className="group cursor-pointer w-full px-8 py-3.5 rounded-xl bg-white text-[#15181e] font-black italic tracking-widest hover:bg-[#e8ecef] hover:-translate-y-1 hover:shadow-[0_10px_20px_-10px_rgba(255,255,255,0.5)] transition-all duration-300 flex items-center justify-center gap-2"
          >
            REGISTER WITH 42 INTRA 
            <FontAwesomeIcon 
              icon={fas.faArrowRight} 
              className="text-sm transition-transform duration-300 group-hover:translate-x-1" 
            />
          </button>
        </div>
          </form>
          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-[#8f9ba8] text-sm">
              you already have an account?{' '}
              <Link href="/login" className="text-white font-bold hover:text-[#00babc] transition-colors duration-300">
                login here
              </Link>
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}