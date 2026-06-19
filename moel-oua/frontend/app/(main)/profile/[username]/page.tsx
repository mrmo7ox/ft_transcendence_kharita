"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";

export default function UserProfile({ params }) {
  const [profileData, setProfileData] = useState({
    username: "Loading...",
    fullName: "Loading...",
    coalition: "Loading...",
    avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=fallback&backgroundColor=00babc",
    globalRank: 0,
    totalExp: 0,
    currentLevel: 0,
    levelProgress: 0,
    quizzesTaken: 0,
    accuracy: 0,
    bestSubject: "Loading...",
    recentActivity: [],
    subjectMastery: [],
    badges: []
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const mockData = {
        username: "jdoe",
        fullName: "John Doe",
        coalition: "Bios",
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=jdoe&backgroundColor=00babc`,
        globalRank: 42,
        totalExp: 15420,
        currentLevel: 14,
        levelProgress: 68,
        quizzesTaken: 128,
        accuracy: 87,
        bestSubject: "C & Pointers",
        recentActivity: [
          { id: 1, title: "minishell Edge Cases", score: 100, timeAgo: "2 hours ago", passed: true },
          { id: 2, title: "Exam Rank 02 Mock", score: 45, timeAgo: "Yesterday", passed: false },
          { id: 3, title: "libft Forbidden Functions", score: 90, timeAgo: "3 days ago", passed: true },
          { id: 4, title: "cub3D Raycasting Math", score: 85, timeAgo: "1 week ago", passed: true }
        ],
        subjectMastery: [
          { subject: "C & Pointers", mastery: 95 },
          { subject: "Algorithms", mastery: 82 },
          { subject: "System / DevOps", mastery: 60 },
          { subject: "Web Technologies", mastery: 40 }
        ],
        badges: [
          { id: 1, name: "Flawless", desc: "Scored 100% on an Exam Mock", icon: fas.faTrophy },
          { id: 2, name: "Grinder", desc: "Completed 100 total quizzes", icon: fas.faFire },
          { id: 3, name: "Night Owl", desc: "Passed a quiz after 3 AM", icon: fas.faMoon }
        ]
      };

      setTimeout(() => {
        setProfileData(mockData);
        setIsLoading(false);
      }, 500);
    };

    fetchUser();
  }, [params]);

  if (isLoading) {
    return (
      <main className="flex items-center justify-center min-h-screen bg-[#15181e] text-[#00babc]">
        <div className="w-12 h-12 border-4 border-[#00babc]/20 border-t-[#00babc] rounded-full animate-spin"></div>
      </main>
    );
  }

  return (
    <main className="flex flex-col items-center justify-start min-h-screen text-white pt-32 pb-32 px-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#00babc] opacity-[0.07] blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[-5%] w-[400px] h-[400px] bg-[#00babc] opacity-[0.05] blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-6xl z-10 flex flex-col gap-6">
        <div className="w-full bg-[#1e212a]/80 backdrop-blur-md rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#00babc] opacity-10 blur-[80px]"></div>
          
          <div className="p-8 md:p-10 flex flex-col md:flex-row gap-8 items-center md:items-start">
            <div className="relative w-32 h-32 rounded-full border-4 border-[#00babc]/20 shadow-[0_0_20px_rgba(0,186,188,0.2)] overflow-hidden flex-shrink-0 bg-[#15181e]">
              <Image 
                src={profileData.avatarUrl} 
                alt={profileData.username} 
                fill
                className="object-cover"
              />
            </div>

            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left w-full">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl md:text-4xl font-black italic tracking-wide text-white uppercase">
                  {profileData.fullName}
                </h1>
                <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[#8f9ba8] font-mono text-sm">
                  {profileData.username}
                </span>
              </div>
              <p className="text-[#00babc] font-bold tracking-widest text-sm uppercase mb-8">
                Quiz Challenger • {profileData.coalition}
              </p>

              <div className="w-full mt-auto">
                <div className="flex justify-between text-sm font-bold tracking-widest uppercase mb-2">
                  <span className="text-white">Quiz Level {profileData.currentLevel}</span>
                  <span className="text-[#00babc]">{profileData.totalExp} EXP</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
                  <div 
                    className="h-full bg-[#00babc] shadow-[0_0_10px_rgba(0,186,188,0.5)] transition-all duration-1000"
                    style={{ width: `${profileData.levelProgress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-white/5 bg-white/[0.02]">
            <div className="p-6 flex flex-col items-center justify-center border-r border-white/5 border-b md:border-b-0">
              <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase mb-2">Global Rank</span>
              <span className="text-2xl font-black italic text-white flex items-center gap-2">
                #{profileData.globalRank} <FontAwesomeIcon icon={fas.faGlobe} className="text-[#00babc] text-lg" />
              </span>
            </div>
            <div className="p-6 flex flex-col items-center justify-center border-r border-white/5 border-b md:border-b-0">
              <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase mb-2">Quizzes Taken</span>
              <span className="text-2xl font-black italic text-white flex items-center gap-2">
                {profileData.quizzesTaken} <FontAwesomeIcon icon={fas.faBrain} className="text-[#00babc] text-lg" />
              </span>
            </div>
            <div className="p-6 flex flex-col items-center justify-center border-r border-white/5">
              <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase mb-2">Avg Accuracy</span>
              <span className="text-2xl font-black italic text-white flex items-center gap-2">
                {profileData.accuracy}% <FontAwesomeIcon icon={fas.faBullseye} className="text-[#00babc] text-lg" />
              </span>
            </div>
            <div className="p-6 flex flex-col items-center justify-center">
              <span className="text-[#8f9ba8] text-xs font-bold tracking-widest uppercase mb-2">Best Subject</span>
              <span className="text-xl font-black italic text-white text-center">
                {profileData.bestSubject}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
          <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] flex flex-col">
            <h2 className="text-xl font-black italic tracking-wide text-white uppercase mb-8 flex items-center gap-3">
              <FontAwesomeIcon icon={fas.faHistory} className="text-[#00babc]" /> Recent Quizzes
            </h2>
            <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
              {profileData.recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">{activity.title}</span>
                    <span className="text-[#8f9ba8] text-xs">{activity.timeAgo}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-xs font-bold tracking-widest uppercase ${activity.passed ? 'text-[#00babc]' : 'text-red-400'}`}>
                      {activity.passed ? 'PASSED' : 'FAILED'}
                    </span>
                    <span className={`font-mono font-bold ${activity.passed ? 'text-white' : 'text-red-400'}`}>
                      {activity.score}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)]">
              <h2 className="text-xl font-black italic tracking-wide text-white uppercase mb-8 flex items-center gap-3">
                <FontAwesomeIcon icon={fas.faChartPie} className="text-[#00babc]" /> Subject Mastery
              </h2>
              <div className="flex flex-col gap-5">
                {profileData.subjectMastery.map((subject, idx) => (
                  <div key={idx} className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs font-bold tracking-widest uppercase">
                      <span className="text-[#8f9ba8]">{subject.subject}</span>
                      <span className="text-[#00babc]">{subject.mastery}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-[#00babc]"
                        style={{ width: `${subject.mastery}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#1e212a]/80 backdrop-blur-md p-8 rounded-3xl border border-white/5 shadow-[0_10px_40px_rgba(0,0,0,0.3)] flex-1">
              <h2 className="text-xl font-black italic tracking-wide text-white uppercase mb-6 flex items-center gap-3">
                <FontAwesomeIcon icon={fas.faMedal} className="text-[#00babc]" /> Quiz Badges
              </h2>
              <div className="flex flex-col gap-4">
                {profileData.badges.map((badge) => (
                  <div key={badge.id} className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                    <div className="w-10 h-10 rounded-full bg-[#00babc]/10 flex items-center justify-center flex-shrink-0">
                      <FontAwesomeIcon icon={badge.icon} className="text-[#00babc]" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-white font-bold text-sm mb-1">{badge.name}</span>
                      <span className="text-[#8f9ba8] text-xs leading-relaxed">{badge.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
