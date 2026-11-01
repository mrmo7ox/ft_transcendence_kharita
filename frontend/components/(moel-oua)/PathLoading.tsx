import { useTranslations } from "next-intl";

export default function PathLaoding() {
  const t = useTranslations("path");

  return (
    <div className="md:w-[50%] w-[100%] flex flex-col gap-4 py-6">
      <p className="font-bold text-xl">{t("loading")}</p>

      <div className="flex gap-2">
        <div className="rounded-md bg-gray-300 w-14 h-8 animate-pulse [animation-duration:1s]"></div>
        <div className="rounded-md bg-gray-300 w-20 h-8 animate-pulse [animation-duration:1s]"></div>
        <div className="rounded-md bg-gray-300 w-24 h-8 animate-pulse [animation-duration:1s]"></div>
      </div>

      {[1, 2, 3].map((e) => (
        <div
          key={e}
          className="bg-white rounded-md flex flex-col gap-3 px-5 py-4 border-2 border-(--color-text) shadow-[3px_3px_0_0_rgba(0,0,0)] animate-pulse [animation-duration:1s]"
        >
          <div className="flex justify-between items-center">
            <div className="rounded-md bg-gray-300 w-20 h-6"></div>
            <div className="rounded-md bg-gray-300 w-28 h-4"></div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="rounded-md bg-(--color-highlight)/30 w-40 h-12"></div>
            <span className="font-bold text-gray-300">→</span>
            <div className="rounded-md bg-(--color-highlight)/30 w-40 h-12"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
