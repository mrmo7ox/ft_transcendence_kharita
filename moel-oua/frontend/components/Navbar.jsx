import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";
import { fab } from "@fortawesome/free-brands-svg-icons";

export default function Navbar({ width }) {
  return (
    <aside
      style={{ width: `${width}%` }}
      className="hidden fixed top-0 left-0 h-full bg-[var(--dark-blue)] rounded-r-4xl md:flex flex-col justify-center items-center min-w-[80px] max-w-[250px] transition-all duration-300"
    >
      <ul className="flex flex-col gap-6 w-full">
        <li className="w-full flex justify-center">
          <button className="group rounded-tr-2xl cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={far.faUser}
              className="w-[35px] h-[35px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
        <li className="w-full flex justify-center">
          <button className="group  cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={fas.faPuzzlePiece}
              className="w-[35px] h-[35px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
        <li className="w-full flex justify-center">
          <button className="group rounded-br-2xl cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={fas.faRightFromBracket}
              className="w-[30px] h-[30px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
      </ul>
    </aside>
  );
}
