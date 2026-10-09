import Link from "next/link";
import { getTranslations } from "next-intl/server";

const buttonBase =
  "border-2 border-(--color-text) px-6 py-3 font-bold uppercase text-black " +
  "shadow-[4px_4px_0_0_var(--color-text)] transition-all duration-100 " +
  "hover:rotate-0 hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0_0_var(--color-text)]";

export default async function HelpUs() {
  const t = await getTranslations("home.helpUs");

  return (
    <section id="help-us" className="border-t-4 border-(--color-text)">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 items-center px-6 py-24">
        <div>
          <h2 className="text-4xl sm:text-5xl font-black uppercase leading-tight mb-6">
            {t("title")}
          </h2>
          <div className="border-2 border-(--color-text) bg-(--color-accent-soft)/10 p-6 shadow-[4px_4px_0_0_var(--color-text)]">
            <p className="text-lg">{t("description")}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/universities?add=university" className={`${buttonBase} bg-(--color-highlight) -rotate-2`}>
            {t("addUniversity")}
          </Link>
          <Link href="/universities?add=program" className={`${buttonBase} bg-(--color-accent-soft) rotate-2`}>
            {t("addProgram")}
          </Link>
        </div>
      </div>
    </section>
  );
}