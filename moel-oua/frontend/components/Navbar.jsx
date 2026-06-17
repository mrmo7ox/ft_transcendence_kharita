"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";

const DEFAULT_NAV_ITEMS = [
  { id: 'profile', icon: far.faUser, href: '/profile', iconClass: 'text-[30px]' },
  { id: 'plugins', icon: fas.faPuzzlePiece, href: '/plugins', iconClass: 'text-[30px]' },
  { id: 'logout', icon: fas.faRightFromBracket, onClick: () => console.log('Log out'), iconClass: 'text-[30px]' },
];

export default function Navigation({ items = DEFAULT_NAV_ITEMS, heightClass = "h-[75px]", width }) {
  
  const renderNavItems = () => {
    return items.map((item) => {
      const interactableClasses = "w-full h-full group cursor-pointer flex flex-col items-center justify-center p-4 transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]";
      
      const Icon = () => (
        <FontAwesomeIcon
          icon={item.icon}
          className={`${item.iconClass} text-white transition-transform duration-200 group-hover:scale-90`}
        />
      );

      return (
        <li key={item.id} className="w-full h-full md:h-auto flex justify-center items-center">
          {item.href ? (
            <Link href={item.href} className={interactableClasses}>
              <Icon />
            </Link>
          ) : (
            <button onClick={item.onClick} className={interactableClasses}>
              <Icon />
            </button>
          )}
        </li>
      );
    });
  };

  return (
    <>
      <aside
        className={`md:hidden fixed z-50 bottom-10 right-10 left-10 ${heightClass} bg-[var(--dark-blue)] rounded-full overflow-hidden flex flex-row justify-center items-center shadow-lg transition-all duration-300`}
      >
        <ul className="flex flex-row w-full h-full justify-center items-center">
          {renderNavItems()}
        </ul>
      </aside>

      <aside
        style={width ? { width: `${width}%` } : undefined}
        className="hidden md:flex fixed z-50 top-0 left-0 h-full bg-[var(--dark-blue)] rounded-r-4xl overflow-hidden flex-col justify-center items-center min-w-[80px] max-w-[250px] transition-all duration-300 shadow-lg"
      >
        <ul className="flex flex-col w-full h-full justify-center items-center">
          {renderNavItems()}
        </ul>
      </aside>
    </>
  );
}