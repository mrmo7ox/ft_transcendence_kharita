import { getTranslations } from "next-intl/server";
import Link from "next/link";

export default async function Hero() {
  const t = await getTranslations("home.hero");

  return (
    <section>
      <p className="inline-block border-2 border-black bg-lime-300 px-4 py-1 mb-6 text-xs font-bold uppercase">
        {t("badge")}
      </p>

      <h1 className="text-5xl font-black uppercase">
        {t("titleLine1")} {t("titleLine2")}
      </h1>

      <p className="mt-8 max-w-2xl border-2 border-black p-6 text-lg">
        {t("description")}
      </p>

      <div className="mt-8 flex gap-4">
        <Link href="#" className="border-2 border-black bg-lime-300 px-6 py-3 font-bold uppercase">
          {t("enterGrid")} →
        </Link>
        <a href="#contact" className="border-2 border-black bg-white px-6 py-3 font-bold uppercase">
          {t("contactUs")}
        </a>
      </div>
    </section>
  );
}