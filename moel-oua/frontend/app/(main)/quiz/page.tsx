"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

interface Quiz {
  id: number;
  title: string;
  project: string;
  rank: string;
  subject: string;
  questions: number;
  difficulty: string;
}

interface QuizData {
  filters: {
    ranks: string[];
    subjects: string[];
  };
  quizzes: Quiz[];
}

export default function QuizPage() {
  const [quizData, setQuizData] = useState<QuizData>({
    filters: {
      ranks: [],
      subjects: []
    },
    quizzes: []
  });

  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRank, setSelectedRank] = useState("All");
  const [selectedSubject, setSelectedSubject] = useState("All");

  useEffect(() => {
    const fetchQuizzesFromBackend = async () => {
      const mockApiResponse: QuizData = {
        filters: {
          ranks: ["All", "Rank 00", "Rank 01", "Rank 02", "Rank 03", "Rank 04", "Rank 05", "Rank 06"],
          subjects: ["All", "C & Pointers", "C++", "System", "Algorithms", "DevOps", "Web Technologies"]
        },
        quizzes: [
          { id: 1, title: "Memory Leaks & Pointers", project: "libft", rank: "Rank 00", subject: "C & Pointers", questions: 15, difficulty: "Easy" },
          { id: 2, title: "File Descriptors & Pipes", project: "minishell", rank: "Rank 03", subject: "System", questions: 20, difficulty: "Medium" },
          { id: 3, title: "Raycasting & DDA Math", project: "cub3D", rank: "Rank 04", subject: "Algorithms", questions: 12, difficulty: "Hard" },
          { id: 4, title: "Orthodox Canonical Form", project: "CPP Modules", rank: "Rank 04", subject: "C++", questions: 25, difficulty: "Medium" },
          { id: 5, title: "Docker Volumes & Networks", project: "Inception", rank: "Rank 05", subject: "DevOps", questions: 18, difficulty: "Hard" },
          { id: 6, title: "WebSockets & OAuth", project: "ft_transcendence", rank: "Rank 06", subject: "Web Technologies", questions: 30, difficulty: "Expert" },
          { id: 7, title: "Variadic Functions", project: "ft_printf", rank: "Rank 01", subject: "C & Pointers", questions: 10, difficulty: "Medium" },
          { id: 8, title: "Sorting Algorithms", project: "push_swap", rank: "Rank 02", subject: "Algorithms", questions: 15, difficulty: "Hard" },
        ]
      };

      setTimeout(() => {
        setQuizData(mockApiResponse);
        setIsLoading(false);
      }, 800);
    };

    fetchQuizzesFromBackend();
  }, []);

  const filteredQuizzes = quizData.quizzes.filter((quiz) => {
    const matchesSearch = 
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      quiz.project.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRank = selectedRank === "All" || quiz.rank === selectedRank;
    const matchesSubject = selectedSubject === "All" || quiz.subject === selectedSubject;
    
    return matchesSearch && matchesRank && matchesSubject;
  });

  if (isLoading) {
    return (
      <main className="flex items-center justify-center min-h-screen bg-[#15181e] text-[#00babc]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#00babc]/20 border-t-[#00babc] rounded-full animate-spin"></div>
          <p className="font-mono text-sm tracking-widest uppercase animate-pulse">Fetching Database...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-start min-h-screen text-white pt-32 pb-32 px-6 relative overflow-hidden">
      <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] bg-[#00babc] opacity-[0.05] blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-5%] w-[400px] h-[400px] bg-[#00babc] opacity-[0.05] blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-6xl z-10 flex flex-col gap-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-white/10 pb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-black italic tracking-tight uppercase text-white drop-shadow-xl">
              QUIZ <span className="text-[#00babc]">DATABASE</span>
            </h1>
            <p className="text-[#8f9ba8] text-sm mt-2">
              Select a module or rank to begin your training session.
            </p>
          </div>
          <div className="relative w-full md:w-80 group">
            <FontAwesomeIcon 
              icon={fas.faSearch} 
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8f9ba8] group-focus-within:text-[#00babc] transition-colors duration-300" 
            />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search project or topic..." 
              className="w-full bg-[#1e212a]/80 backdrop-blur-md border border-white/10 rounded-xl px-4 py-3 pl-11 text-white placeholder-white/30 focus:outline-none focus:border-[#00babc]/50 focus:ring-1 focus:ring-[#00babc]/50 transition-all duration-300 font-mono text-sm"
            />
          </div>
        </div>
        <div className="flex flex-col gap-6 bg-[#1e212a]/40 backdrop-blur-md p-6 rounded-3xl border border-white/5">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
            <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase w-24 flex-shrink-0">
              <FontAwesomeIcon icon={fas.faLayerGroup} className="mr-2" /> Level
            </span>
            <div className="flex flex-wrap gap-2">
              {quizData.filters.ranks.map((rank) => (
                <button
                  key={rank}
                  onClick={() => setSelectedRank(rank)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 border ${
                    selectedRank === rank 
                      ? "bg-[#00babc]/20 border-[#00babc] text-[#00babc] shadow-[0_0_15px_rgba(0,186,188,0.2)]" 
                      : "bg-white/5 border-transparent text-[#8f9ba8] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {rank}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-center pt-4 border-t border-white/5">
            <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase w-24 flex-shrink-0">
              <FontAwesomeIcon icon={fas.faCodeBranch} className="mr-2" /> Subject
            </span>
            <div className="flex flex-wrap gap-2">
              {quizData.filters.subjects.map((subject) => (
                <button
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 border ${
                    selectedSubject === subject 
                      ? "bg-[#00babc]/20 border-[#00babc] text-[#00babc] shadow-[0_0_15px_rgba(0,186,188,0.2)]" 
                      : "bg-white/5 border-transparent text-[#8f9ba8] hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex justify-between items-center px-2">
          <span className="text-[#8f9ba8] text-sm font-mono">
            Showing <span className="text-white font-bold">{filteredQuizzes.length}</span> active modules
          </span>
        </div>
        {filteredQuizzes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div 
                key={quiz.id} 
                className="group bg-[#1e212a]/80 backdrop-blur-md p-6 rounded-3xl border border-white/5 hover:border-[#00babc]/40 hover:shadow-[0_10px_40px_rgba(0,186,188,0.1)] transition-all duration-500 flex flex-col relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#00babc]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[#00babc] text-[10px] font-bold tracking-widest uppercase">
                    {quiz.rank}
                  </span>
                  <span className={`text-[10px] font-bold tracking-widest uppercase px-2 py-1 rounded ${
                    quiz.difficulty === 'Easy' ? 'text-green-400 bg-green-400/10' :
                    quiz.difficulty === 'Medium' ? 'text-yellow-400 bg-yellow-400/10' :
                    quiz.difficulty === 'Hard' ? 'text-orange-400 bg-orange-400/10' :
                    'text-red-400 bg-red-400/10'
                  }`}>
                    {quiz.difficulty}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#00babc] transition-colors duration-300">
                  {quiz.project}
                </h3>
                <p className="text-[#8f9ba8] text-sm mb-6 flex-grow">
                  {quiz.title}
                </p>

                <div className="flex justify-between items-center pt-4 border-t border-white/5">
                  <span className="text-white/60 text-xs font-mono flex items-center gap-2">
                    <FontAwesomeIcon icon={fas.faListUl} /> {quiz.questions} Qs
                  </span>
                  
                  <Link 
                    href={`/quiz/${quiz.project.toLowerCase()}`}
                    className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white group-hover:bg-[#00babc] group-hover:text-[#15181e] transition-all duration-300 shadow-inner"
                  >
                    <FontAwesomeIcon icon={fas.faPlay} className="text-sm ml-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full py-20 flex flex-col items-center justify-center bg-[#1e212a]/40 backdrop-blur-md rounded-3xl border border-white/5 border-dashed">
            <FontAwesomeIcon icon={fas.faGhost} className="text-[#8f9ba8]/30 text-6xl mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No modules found</h3>
            <p className="text-[#8f9ba8] text-sm text-center max-w-md">
              Your current search and filter parameters yielded no results. Try adjusting the Rank or Subject filters.
            </p>
            <button 
              onClick={() => { setSearchQuery(""); setSelectedRank("All"); setSelectedSubject("All"); }}
              className="mt-6 px-6 py-2 rounded-full bg-white/5 border border-white/10 text-white text-xs font-bold tracking-widest hover:bg-white/10 transition-all duration-300"
            >
              CLEAR FILTERS
            </button>
          </div>
        )}

      </div>
    </main>
  );
}