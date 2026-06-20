"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

export default function FeedbackCard({ name, level, quote, stars }) {
  return (
    <div className="group bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/30 hover:shadow-[0_10px_30px_rgba(0,186,188,0.1)] transition-all duration-500 relative overflow-hidden flex flex-col h-full">
      <FontAwesomeIcon 
        icon={fas.faQuoteLeft} 
        className="absolute top-6 right-6 text-7xl text-white/[0.02] group-hover:text-[#00babc]/5 transition-colors duration-500 pointer-events-none" 
      />
      <div className="flex gap-1 mb-6 text-[#00babc] text-sm">
        {[...Array(5)].map((_, i) => (
          <FontAwesomeIcon 
            key={i} 
            icon={fas.faStar} 
            className={i < stars ? "opacity-100" : "opacity-30"}
          />
        ))}
      </div>
      <p className="text-white/90 text-sm md:text-base leading-relaxed italic mb-8 flex-grow relative z-10">
        &quot;{quote}&quot;
      </p>
      <div className="flex items-center gap-4 mt-auto relative z-10 pt-6 border-t border-white/5">
        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center font-bold text-white shadow-inner">
          {name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h4 className="text-white font-bold tracking-wide text-sm">{name}</h4>
          <span className="text-[#00babc] text-xs font-bold tracking-widest">{level}</span>
        </div>
      </div>
    </div>
  );
}