"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fab } from "@fortawesome/free-brands-svg-icons";
import { fas } from "@fortawesome/free-solid-svg-icons";

export default function Footer() {
  return (
    <div className="w-full flex justify-center  mb-8 md:mb-12 px-4 md:px-10  mt-24 relative z-10">
      <footer className="w-full max-w-[1200px] bg-[#1e212a]/90 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.3)] border border-white/10 rounded-[2.5rem] p-8 md:p-12 flex flex-col">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-10">
          <div className="flex flex-col items-start max-w-sm">
            <Link href="/">
              <h2 className="text-2xl font-black italic tracking-widest cursor-pointer transition-colors flex items-center gap-1.5 mb-4">
                <span className="text-[#00babc]">42</span>
                <span className="text-white hover:text-gray-300">QUIZ</span>
              </h2>
            </Link>
            <p className="text-[#8f9ba8] text-sm leading-relaxed">
              The ultimate preparation platform for 42 students. Master your Cursus, dominate your exams, and level up your coding skills.
            </p>
          </div>

          <div className="flex flex-row gap-12 md:gap-20">
            <div className="flex flex-col gap-3">
              <h4 className="text-white font-bold tracking-widest text-xs uppercase mb-2">Platform</h4>
              <Link href="/about" className="text-[#8f9ba8] text-sm hover:text-[#00babc] hover:translate-x-1 transition-all duration-300">
                About Us
              </Link>
              <Link href="/contact" className="text-[#8f9ba8] text-sm hover:text-[#00babc] hover:translate-x-1 transition-all duration-300">
                Contact
              </Link>
              <Link href="/profile" className="text-[#8f9ba8] text-sm hover:text-[#00babc] hover:translate-x-1 transition-all duration-300">
                My Profile
              </Link>
            </div>
            
          </div>
          <div className="flex flex-col items-start md:items-end gap-4">
            <h4 className="text-white font-bold tracking-widest text-xs uppercase">Open Source</h4>
            <div className="flex gap-4">
              <a 
                href="https://github.com/mrmo7ox/ft_transcendence" 
                target="_blank" 
                rel="noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center border border-transparent hover:bg-[#00babc]/15 hover:border-[#00babc]/30 hover:shadow-[0_0_15px_rgba(0,186,188,0.3)] transition-all duration-300 group"
              >
                <FontAwesomeIcon icon={fab.faGithub} className="text-[#8f9ba8] text-lg group-hover:text-[#00babc] group-hover:scale-110 transition-all duration-300" />
              </a>
            </div>
          </div>

        </div>

        <div className="w-full mt-10 pt-6 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[#8f9ba8]/60 text-xs">
            © {new Date().getFullYear()} 42 QUIZ. All rights reserved.
          </p>
          <p className="text-[#8f9ba8]/60 text-xs flex items-center gap-2">
            Built with <FontAwesomeIcon icon={fas.faHeart} className="text-[#00babc]/70" /> for the peer-to-peer community.
          </p>
        </div>
        
        <div className="h-20 md:hidden w-full"></div>
      </footer>
    </div>
  );
}