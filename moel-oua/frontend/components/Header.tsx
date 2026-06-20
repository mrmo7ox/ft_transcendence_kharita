"use client";

import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";
import { useAuth } from "./AuthContext";
import logo from "@/public/logo.png";

const MAIN_NAV_ITEMS = [
  { id: 'profile', label: 'Profile', icon: far.faUser, href: '/profile/me', iconClass: 'text-[18px]' },
  { id: 'quiz', label: 'Quiz', icon: fas.faPuzzlePiece, href: '/quiz', iconClass: 'text-[18px]' },
  { id: 'rank', label: 'Rank', icon: fas.faRankingStar, href: '/rank', iconClass: 'text-[18px]' },
];

interface NavItem {
  id: string;
  label: string;
  icon: any;
  iconClass?: string; 
  href?: string;
  onClick?: () => void;
}

export default function Header() {
  const { isAuthenticated, setIsAuthenticated } = useAuth();
  const authItems = isAuthenticated 
    ? [
        { id: 'logout', label: 'Logout', icon: fas.faPersonWalkingDashedLineArrowRight, href: '/logout', iconClass: 'text-[18px]' }
      ]
    : [
        { id: 'login', label: 'Login', icon: fas.faRightToBracket, href: '/login', iconClass: 'text-[18px]' },
        { id: 'register', label: 'Register', icon: fas.faUserPlus, href: '/register', iconClass: 'text-[18px]' }
      ];

  const mobileItems = isAuthenticated ? [...MAIN_NAV_ITEMS, ...authItems] : [...authItems];

  const NavButton = ({ item, isMobile = false }: {item: NavItem; isMobile?: boolean;}) => {
    const interactableClasses = `relative group cursor-pointer flex flex-col items-center justify-center transition-all duration-300 ease-out ${
      isMobile 
        ? 'w-full h-full hover:bg-[#00babc]/10' 
        : 'w-11 h-11 rounded-full bg-white/5 hover:bg-[#00babc]/15 hover:shadow-[0_0_15px_rgba(0,186,188,0.3)] border border-transparent hover:border-[#00babc]/30'
    }`;

    const Icon = () => (
      <FontAwesomeIcon
        icon={item.icon}
        className={`${item.iconClass} text-[#8f9ba8] transition-all duration-300 group-hover:text-[#00babc] group-hover:scale-110`}
      />
    );

    const Tooltip = () => (
      !isMobile && (
        <span className="absolute top-[135%] px-3 py-1.5 bg-[#15181e] border border-white/5 text-[#00babc] text-[10px] font-bold tracking-widest uppercase rounded shadow-xl opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none whitespace-nowrap">
          {item.label}
          <div className="absolute -top-[5px] left-1/2 -translate-x-1/2 border-[5px] border-transparent border-b-[#15181e]"></div>
        </span>
      )
    );

    return item.href ? (
      <Link href={item.href} className={interactableClasses}>
        <Icon />
        <Tooltip />
      </Link>
    ) : (
      <button onClick={item.onClick} className={interactableClasses}>
        <Icon />
        <Tooltip />
      </button>
    );
  };

  return (
    <>
      <header className="hidden md:flex w-full h-[80px] justify-center items-center mt-6 px-10 fixed top-0 z-50 pointer-events-none">
        <div className="w-[85%] max-w-[1200px] h-full rounded-full flex justify-between items-center bg-[#1e212a]/95 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.3)] px-6 border border-white/10 pointer-events-auto transition-all duration-300">
          
          <div className="flex-1 flex justify-start items-center  pl-2">
            <Image src={logo} loading="eager"alt="42 Quiz Logo" className="h-9 w-9 object-contain drop-shadow-[0_0_8px_rgba(0,186,188,0.5)]" />
            <Link href="/">
              <h1 className="text-xl font-black italic tracking-widest cursor-pointer transition-colors flex items-center gap-1.5">
                <span className="text-[#00babc]">42</span>
                <span className="text-white hover:text-gray-300">QUIZ</span>
              </h1>
            </Link>
          </div>

          <div className="flex-1 flex justify-center items-center gap-3">
            {isAuthenticated && MAIN_NAV_ITEMS.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>

          <div className="flex-1 flex justify-end items-center gap-3 pr-2">
            {authItems.map((item) => (
              <NavButton key={item.id} item={item} />
            ))}
          </div>
          
        </div>
      </header>

      <aside className="md:hidden fixed z-50 bottom-6 right-6 left-6 h-[70px] bg-[#1e212a]/95 backdrop-blur-xl rounded-full overflow-hidden flex flex-row justify-center items-center shadow-[0_10px_40px_rgba(0,0,0,0.4)] border border-white/10">
        <ul className="flex flex-row w-full h-full justify-center items-center divide-x divide-white/5">
          {mobileItems.map((item) => (
            <li key={item.id} className="w-full h-full flex justify-center items-center">
              <NavButton item={item} isMobile={true} />
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
