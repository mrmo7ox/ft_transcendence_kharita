"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

// --- IMPORT YOUR COMPONENTS ---
import QuizCard from "@/components/QuizCard"; 
import FeedbackCard from "@/components/FeedbackCard";

const QUIZ_SLIDES = [
  {
    rank: "Rank 00",
    project: "libft",
    time: "00:14",
    question: (
      <>Which of the following functions is strictly <span className="text-red-400">forbidden</span> when building your standard <span className="text-[#00babc] font-mono bg-[#00babc]/10 px-2 py-1 rounded">libft</span>?</>
    ),
    options: ['malloc()', 'write()', 'printf()', 'read()']
  },
  {
    rank: "Rank 03",
    project: "minishell",
    time: "00:28",
    question: (
      <>Which system call is required to duplicate a file descriptor and redirect <span className="text-[#00babc] font-mono bg-[#00babc]/10 px-2 py-1 rounded">stdout</span> or <span className="text-[#00babc] font-mono bg-[#00babc]/10 px-2 py-1 rounded">stdin</span>?</>
    ),
    options: ['fork()', 'execve()', 'dup2()', 'pipe()']
  },
  {
    rank: "Rank 04",
    project: "cub3D",
    time: "01:05",
    question: (
      <>When implementing your raycasting engine, which mathematical algorithm is typically used to find the next grid line intersection?</>
    ),
    options: ['DDA Algorithm', "Bresenham's Line", 'A* Search', 'Cross Product']
  }
];

const FEEDBACKS = [
  {
    name: "khalid oukoujan",
    level: "Level 4 - 21%",
    quote: "test.",
    stars: 5,
  },
  {
    name: "imad hamani",
    level: "Level 7 - 84%",
    quote: "test.",
    stars: 5,
  },
  {
    name: "zakaria kharbach",
    level: "Level 2 - 12%",
    quote: "test.",
    stars: 4,
  }
];

export default function Home() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === QUIZ_SLIDES.length - 1 ? 0 : prev + 1));
    setSelectedOption(null);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? QUIZ_SLIDES.length - 1 : prev - 1));
    setSelectedOption(null);
  };

  return (
    <main className="flex flex-col items-center justify-start min-h-screen text-white pt-32 px-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00babc] opacity-[0.07] blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-[#00babc] opacity-[0.05] blur-[100px] rounded-full pointer-events-none"></div>
      <section className="w-full max-w-5xl flex flex-col items-center text-center mt-12 md:mt-20 z-10">
        <div className="mb-8 px-4 py-1.5 rounded-full border border-[#00babc]/30 bg-[#00babc]/10 text-[#00babc] text-[11px] font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(0,186,188,0.15)] flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00babc] animate-pulse"></span>
          New: 42 Quiz is now live!
        </div>
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black italic tracking-tight mb-6 drop-shadow-2xl">
          MASTER THE <span className="text-[#00babc]">CURSUS</span>
        </h1>
        <p className="text-[#8f9ba8] text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
          Test your knowledge, prepare for evaluations, and conquer Exam Ranks with the ultimate quiz platform built for 42 students.
        </p>
        <div className="flex flex-col sm:flex-row gap-5 w-full sm:w-auto">
          <Link 
            href="/quiz" 
            className="px-8 py-4 rounded-full bg-[#00babc] text-[#15181e] font-black italic tracking-widest hover:bg-[#00d8db] hover:scale-105 hover:shadow-[0_0_30px_rgba(0,186,188,0.4)] transition-all duration-300 flex items-center justify-center gap-3"
          >
            START QUIZ <FontAwesomeIcon icon={fas.faPlay} className="text-sm" />
          </Link>
          <Link 
            href="/login" 
            className="px-8 py-4 rounded-full bg-white/5 border border-white/10 text-white font-bold tracking-widest text-sm hover:bg-white/10 hover:border-white/20 transition-all duration-300 flex items-center justify-center"
          >
            LOGIN TO SAVE PROGRESS
          </Link>
        </div>
      </section>
      <section className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-6 mt-24 md:mt-32 z-10">
        <div className="group bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/40 hover:shadow-[0_10px_40px_rgba(0,186,188,0.1)] transition-all duration-500 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#00babc]/20 transition-all duration-300 shadow-inner">
            <FontAwesomeIcon icon={fas.faTerminal} className="text-[#8f9ba8] group-hover:text-[#00babc] text-2xl transition-colors duration-300" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-white tracking-wide">minishell</h3>
          <p className="text-[#8f9ba8] text-sm leading-relaxed">
            Rebuild your own bash. Master processes, file descriptors, pipes, and signal handling in C.
          </p>
        </div>
        <div className="group bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/40 hover:shadow-[0_10px_40px_rgba(0,186,188,0.1)] transition-all duration-500 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00babc]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#00babc]/20 transition-all duration-300 shadow-inner">
            <FontAwesomeIcon icon={fas.faCube} className="text-[#8f9ba8] group-hover:text-[#00babc] text-2xl transition-colors duration-300" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-white tracking-wide">cub3D</h3>
          <p className="text-[#8f9ba8] text-sm leading-relaxed">
            Dive into raycasting. Build a 3D first-person maze runner using the miniLibX and mathematical magic.
          </p>
        </div>
        <div className="group bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 hover:border-[#00babc]/40 hover:shadow-[0_10px_40px_rgba(0,186,188,0.1)] transition-all duration-500 flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-[#00babc]/20 transition-all duration-300 shadow-inner">
            <FontAwesomeIcon icon={fas.faTrophy} className="text-[#8f9ba8] group-hover:text-[#00babc] text-2xl transition-colors duration-300" />
          </div>
          <h3 className="text-xl font-bold mb-3 text-white tracking-wide">ft_transcendence</h3>
          <p className="text-[#8f9ba8] text-sm leading-relaxed">
            The final stretch. Build a full-stack real-time multiplayer Pong contest with React, NestJS, and WebSockets.
          </p>
        </div>
      </section>
      <section className="w-full max-w-5xl mt-24 md:mt-32 z-10 flex flex-col items-center">
        <h2 className="text-3xl md:text-4xl font-black italic tracking-tight mb-10 text-white uppercase">
          Quick <span className="text-[#00babc]">Preview</span>
        </h2>
        <div className="w-full flex items-center justify-center gap-4 md:gap-8 relative">
          <button 
            onClick={prevSlide}
            className="hidden md:flex w-12 h-12 rounded-full bg-white/5 border border-white/10 items-center justify-center text-[#8f9ba8] hover:bg-[#00babc]/20 hover:text-[#00babc] hover:border-[#00babc]/50 transition-all duration-300"
          >
            <FontAwesomeIcon icon={fas.faChevronLeft} />
          </button>

          <QuizCard 
            key={currentSlide}
            rank={QUIZ_SLIDES[currentSlide].rank}
            project={QUIZ_SLIDES[currentSlide].project}
            time={QUIZ_SLIDES[currentSlide].time}
            question={QUIZ_SLIDES[currentSlide].question}
            options={QUIZ_SLIDES[currentSlide].options}
            selectedOption={selectedOption}
            onSelect={setSelectedOption}
          />
          <button 
            onClick={nextSlide}
            className="hidden md:flex w-12 h-12 rounded-full bg-white/5 border border-white/10 items-center justify-center text-[#8f9ba8] hover:bg-[#00babc]/20 hover:text-[#00babc] hover:border-[#00babc]/50 transition-all duration-300"
          >
            <FontAwesomeIcon icon={fas.faChevronRight} />
          </button>
        </div>

        <div className="flex items-center gap-6 mt-8">
          <button onClick={prevSlide} className="md:hidden text-[#8f9ba8] hover:text-[#00babc] p-2">
             <FontAwesomeIcon icon={fas.faChevronLeft} />
          </button>
          <div className="flex gap-3">
            {QUIZ_SLIDES.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentSlide(idx);
                  setSelectedOption(null);
                }}
                className={`w-3 h-3 rounded-full transition-all duration-300 ${
                  currentSlide === idx ? "bg-[#00babc] scale-125 shadow-[0_0_10px_rgba(0,186,188,0.5)]" : "bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
          <button onClick={nextSlide} className="md:hidden text-[#8f9ba8] hover:text-[#00babc] p-2">
             <FontAwesomeIcon icon={fas.faChevronRight} />
          </button>
        </div>
      </section>
      <section className="w-full max-w-6xl mt-24 md:mt-32 mb-10 z-10 flex flex-col items-center">
        <h2 className="text-3xl md:text-4xl font-black italic tracking-tight mb-10 text-white uppercase text-center">
          Peer to Peer <span className="text-[#00babc]">Reviews</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {FEEDBACKS.map((feedback, idx) => (
            <FeedbackCard 
              key={idx} 
              name={feedback.name}
              level={feedback.level}
              quote={feedback.quote}
              stars={feedback.stars}
            />
          ))}
        </div>
      </section>
    </main>
  );
}