"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

export default function QuizCard({ 
  rank, 
  project, 
  time, 
  question, 
  options, 
  selectedOption, 
  onSelect 
}) {
  return (
    <div className="w-full max-w-4xl bg-[#1e212a]/80 backdrop-blur-md p-8 md:p-12 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] relative overflow-hidden animate-[fadeIn_0.3s_ease-in-out]">
      
      <div className="absolute top-0 left-0 w-2 h-full bg-[#00babc]"></div>
      
      {/* Header Info (Rank, Project, Time) */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#8f9ba8] text-xs font-bold tracking-wider uppercase">
            {rank}
          </span>
          <span className="text-white font-bold text-sm">{project}</span>
        </div>
        {time && (
          <span className="text-[#00babc] text-xs font-bold tracking-widest uppercase flex items-center gap-2">
            <FontAwesomeIcon icon={fas.faClock} /> {time}
          </span>
        )}
      </div>

      <h3 className="text-xl md:text-2xl font-bold text-white mb-8 leading-relaxed min-h-[80px]">
        {question}
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {options.map((opt, i) => {
          const isSelected = selectedOption === i;
          
          return (
            <button 
              key={i} 
              onClick={() => onSelect(i)}
              className={`group p-5 rounded-xl border transition-all duration-300 flex justify-between items-center text-left ${
                isSelected 
                  ? 'border-[#00babc] bg-[#00babc]/15 shadow-[0_0_20px_rgba(0,186,188,0.2)]' 
                  : 'border-white/10 bg-[#15181e]/80 hover:border-[#00babc]/50 hover:bg-[#00babc]/5'
              }`}
            >
              <span className={`font-mono text-lg transition-colors duration-300 ${isSelected ? 'text-white' : 'text-[#8f9ba8] group-hover:text-white'}`}>
                <span className="text-white/30 mr-3">{String.fromCharCode(65 + i)}.</span> {opt}
              </span>
              
              {/* Custom Radio Button */}
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-300 ${isSelected ? 'border-[#00babc]' : 'border-white/20 group-hover:border-[#00babc]'}`}>
                <div className={`w-2 h-2 rounded-full bg-[#00babc] transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`}></div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}