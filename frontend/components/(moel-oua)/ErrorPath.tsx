import { useTranslations } from "next-intl";

interface ErrorPathType {
  message: string;
}

export default function ErrorPath(props: ErrorPathType) {
  const t = useTranslations("path");

  return (
    <div className="md:w-[30%] w-[100%] bg-white rounded-md flex flex-col gap-4 px-5 py-6 border-2 border-(--color-text) shadow-[3px_3px_0_0_rgba(0,0,0)]">
      <h1 className="font-bold text-xl">{t("errors.title")}</h1>
      <p className="text-sm text-gray-500 font-semibold">{props.message}</p>
      <button
        onClick={() => window.location.reload()}
        className="h-12 font-bold text-base hover:scale-99 rounded-md bg-(--color-highlight) px-5 py-1.5 border-2 border-(--color-text) uppercase cursor-pointer transition-all focus:outline-none shadow-[3px_3px_0_0_rgba(0,0,0)]"
      >
        {t("errors.tryAgain")}
      </button>
    </div>
  );
}
