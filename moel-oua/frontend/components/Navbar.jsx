"use client";

import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";

const DEFAULT_NAV_ITEMS = [
  { id: 'profile', icon: far.faUser, href: '/profile', iconClass: 'w-[35px] h-[35px]' },
  { id: 'plugins', icon: fas.faPuzzlePiece, href: '/plugins', iconClass: 'w-[35px] h-[35px]' },
  { id: 'logout', icon: fas.faRightFromBracket, onClick: () => console.log('Log out'), iconClass: 'w-[30px] h-[30px]' },
];

export default function Navigation({ items = DEFAULT_NAV_ITEMS, heightClass = "h-[50px]", width }) {
  
  const renderNavItems = () => {
    return items.map((item) => {
      // Added h-full here so the hover background fills the mobile navbar completely
      const interactableClasses = "w-full h-full group cursor-pointer flex flex-col items-center justify-center p-4 transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]";
      
      const Icon = () => (
        <FontAwesomeIcon
          icon={item.icon}
          className={`${item.iconClass} text-white transition-transform duration-200 group-hover:scale-90`}
        />
      );

      return (
        // Added md:h-auto. This stops the items from stretching vertically on desktop, allowing justify-center to cluster them strictly in the middle.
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
      {/* Mobile Navbar */}
      <aside
        className={`md:hidden fixed z-50 bottom-10 right-10 left-10 ${heightClass} bg-[var(--dark-blue)] rounded-full overflow-hidden flex flex-row justify-center items-center shadow-lg transition-all duration-300`}
      >
        <ul className="flex flex-row w-full h-full justify-center items-center">
          {renderNavItems()}
        </ul>
      </aside>

      {/* Desktop Sidebar */}
      <aside
        style={width ? { width: `${width}%` } : undefined}
        className="hidden md:flex fixed z-50 top-0 left-0 h-full bg-[var(--dark-blue)] rounded-r-4xl overflow-hidden flex-col justify-center items-center min-w-[80px] max-w-[250px] transition-all duration-300 shadow-lg"
      >
        {/* The h-full and justify-center here ensure the tightly-wrapped list items are pushed to the exact vertical center */}
        <ul className="flex flex-col w-full h-full justify-center items-center">
          {renderNavItems()}
        </ul>
      </aside>
    </>
  );
}