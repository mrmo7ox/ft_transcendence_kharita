import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { fas } from "@fortawesome/free-solid-svg-icons";
import { far } from "@fortawesome/free-regular-svg-icons";
import { fab } from "@fortawesome/free-brands-svg-icons";

export default function Navmobile({ heigth }) {
  return (
    <aside
      style={{ height: `${heigth}%` }}
      className="md:hidden fixed bottom-10 top right-10 left-10 bg-[var(--dark-blue)] rounded-full flex flex-row justify-center items-center transition-all duration-300"
    >
      <ul className="flex flex-row w-full">
        <li className="w-full flex flex-col justify-center">
          <button className="h-full group rounded-l-full cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={far.faUser}
              className="h-full w-[35px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
        <li className="w-full flex justify-center">
          <button className="group  cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={fas.faPuzzlePiece}
              className="w-[35px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
        <li className="w-full flex justify-center">
          <button className="group rounded-r-full cursor-pointer flex flex-col items-center justify-center p-4 w-full transition-all duration-300 ease-in-out hover:bg-[var(--hover-dark-blue)]">
            <FontAwesomeIcon
              icon={fas.faRightFromBracket}
              className="w-[30px] text-white transition-transform duration-200 group-hover:scale-90"
            />
          </button>
        </li>
      </ul>
    </aside>
  );
}
