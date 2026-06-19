"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { fab } from "@fortawesome/free-brands-svg-icons";

export default function AboutPage() {
  const [stats, setStats] = useState({
    projects: "24+",
    questions: "500+",
    examRanks: "06",
    peerDriven: "100%"
  });

  return (
    <main className="flex flex-col items-center justify-start min-h-screen text-white pt-32 pb-32 px-6 relative overflow-hidden">
      
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00babc] opacity-[0.07] blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-[#00babc] opacity-[0.05] blur-[100px] rounded-full pointer-events-none"></div>
      
      <section className="w-full max-w-5xl flex flex-col items-center text-center mt-12 md:mt-20 z-10">
        <div className="mb-8 px-4 py-1.5 rounded-full border border-[#00babc]/30 bg-[#00babc]/10 text-[#00babc] text-[11px] font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(0,186,188,0.15)] flex items-center gap-2">
          <FontAwesomeIcon icon={fas.faTerminal} className="text-[#00babc]" />
          System_Info
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black italic tracking-tight mb-6 drop-shadow-2xl uppercase">
          BUILT FOR THE <span className="text-[#00babc]">PEERS</span>
        </h1>
        
        <p className="text-[#8f9ba8] text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
          42 Quiz is an open-source initiative designed to help students master the Common Core, survive evaluations, and ace Exam Ranks.
        </p>
      </section>

      <section className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-4 z-10 mb-24">
        {[
          { label: "Projects", value: stats.projects, icon: fas.faFolderOpen },
          { label: "Questions", value: stats.questions, icon: fas.faDatabase },
          { label: "Exam Ranks", value: stats.examRanks, icon: fas.faTrophy },
          { label: "Peer Driven", value: stats.peerDriven, icon: fas.faUsers },
        ].map((stat, idx) => (
          <div key={idx} className="bg-[#1e212a]/60 backdrop-blur-md p-6 rounded-2xl border border-white/5 flex flex-col items-center text-center hover:border-[#00babc]/30 transition-all duration-300">
            <FontAwesomeIcon icon={stat.icon} className="text-[#00babc] text-2xl mb-3 opacity-80" />
            <span className="text-3xl font-black italic text-white mb-1">{stat.value}</span>
            <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase">{stat.label}</span>
          </div>
        ))}
      </section>

      <section className="w-full max-w-5xl z-10 mb-24">
        <div className="w-full bg-[#1e212a]/80 backdrop-blur-xl p-8 md:p-12 rounded-[2.5rem] border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] relative overflow-hidden flex flex-col md:flex-row gap-12 items-center">
          
          <div className="absolute top-0 right-0 w-2 h-full bg-[#00babc]"></div>
          
          <div className="w-full md:w-1/3 flex justify-center">
            <div className="w-48 h-48 rounded-full bg-white/5 border-4 border-[#00babc]/20 flex items-center justify-center relative shadow-[0_0_30px_rgba(0,186,188,0.1)]">
              <div className="absolute inset-0 rounded-full border-t-2 border-[#00babc] animate-spin" style={{ animationDuration: '3s' }}></div>
              <FontAwesomeIcon icon={fas.faGraduationCap} className="text-6xl text-[#00babc]" />
            </div>
          </div>

          <div className="w-full md:w-2/3 flex flex-col items-start text-left">
            <h2 className="text-3xl font-black italic tracking-wide text-white mb-6 uppercase">
              The <span className="text-[#00babc]">Origin</span> Story
            </h2>
            <p className="text-[#8f9ba8] text-base leading-relaxed mb-6">
              It all started when a notoriously strict team took over evaluations, making the modules especially the CPP ones unnecessarily complicated. Evaluators were handing out unfair 'Cheat' flags to students they didn't personally know, creating a toxic environment where passing felt like a gamble.
            </p>
            <p className="text-[#8f9ba8] text-base leading-relaxed mb-6">
              To survive the cursus, I built a simple static page that loaded JSON quizzes just to help me memorize the edge cases and defend my code. What began as a personal survival tool to fight back against unfair grading has now evolved into a full platform for the entire network.
            </p>
            <p className="text-white font-bold italic">
              That's why 42 Quiz exists.
            </p>
          </div>
        </div>
      </section>

      <section className="w-full max-w-6xl z-10 mb-24">
        <h2 className="text-3xl md:text-4xl font-black italic tracking-tight mb-12 text-white uppercase text-center">
          Core <span className="text-[#00babc]">Values</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/30 transition-all duration-500">
            <div className="w-12 h-12 rounded-xl bg-[#00babc]/10 flex items-center justify-center mb-6">
              <FontAwesomeIcon icon={fas.faUsers} className="text-[#00babc] text-xl" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">Peer to Peer</h3>
            <p className="text-[#8f9ba8] text-sm leading-relaxed">
              No teachers. No classes. This platform relies entirely on the community. Questions are crowdsourced from actual student evaluations.
            </p>
          </div>

          <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/30 transition-all duration-500">
            <div className="w-12 h-12 rounded-xl bg-[#00babc]/10 flex items-center justify-center mb-6">
              <FontAwesomeIcon icon={fas.faCodeBranch} className="text-[#00babc] text-xl" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">Open Source</h3>
            <p className="text-[#8f9ba8] text-sm leading-relaxed">
              Find a bug in a question? Want to add questions for a new project? The entire codebase and question bank is open for pull requests.
            </p>
          </div>

          <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/30 transition-all duration-500">
            <div className="w-12 h-12 rounded-xl bg-[#00babc]/10 flex items-center justify-center mb-6">
              <FontAwesomeIcon icon={fas.faShieldHalved} className="text-[#00babc] text-xl" />
            </div>
            <h3 className="text-xl font-bold mb-3 text-white">Safe Practice</h3>
            <p className="text-[#8f9ba8] text-sm leading-relaxed">
              Fail here so you don't fail in the cluster. Our exam simulation mode mimics real conditions without the penalty of losing your Blackhole days.
            </p>
          </div>
        </div>
      </section>

      <section className="w-full max-w-3xl z-10 flex flex-col items-center text-center bg-[#15181e]/90 p-10 md:p-14 rounded-3xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <FontAwesomeIcon icon={fas.faHeart} className="text-red-500 text-3xl mb-6 animate-pulse" />
        <h2 className="text-2xl md:text-3xl font-black italic text-white mb-4">
          WANT TO CONTRIBUTE?
        </h2>
        <p className="text-[#8f9ba8] text-sm md:text-base mb-8 max-w-lg">
          We are always looking for more questions, better explanations, and feature upgrades. Check out the repository to get involved.
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <a 
            href="https://github.com/mrmo7ox/ft_transcendence" 
            target="_blank" 
            rel="noreferrer"
            className="px-8 py-3.5 rounded-full bg-white text-[#15181e] font-bold tracking-widest hover:bg-gray-200 transition-all duration-300 flex items-center justify-center gap-3 text-sm"
          >
            <FontAwesomeIcon icon={fab.faGithub} className="text-lg" /> VIEW ON GITHUB
          </a>
          <Link 
            href="/register" 
            className="px-8 py-3.5 rounded-full bg-transparent border border-[#00babc]/50 text-[#00babc] font-bold tracking-widest hover:bg-[#00babc]/10 transition-all duration-300 flex items-center justify-center text-sm"
          >
            CREATE ACCOUNT
          </Link>
        </div>
      </section>

    </main>
  );
}
