import { getTranslations } from "next-intl/server";

export default async function About() {
  const t = await getTranslations("home.about");

  return (
    <section className="border-t-4 border-(--color-text)">
      <div className="container mx-auto px-6 py-24">
        
        <div className="flex items-center gap-3 mb-8">
            <h2 className="text-3x1 font-black uppercase"> {t("title")}</h2>
        </div>

        <blockquote className="border-s-4 border-(--color-accent) ps-4 mb-8">
            <p className="text-x1 font-bold">{t("quote")}</p>
        </blockquote>

        <p className="max-w-2x1 text-base text-(--color-muted)">
            {t("description")}
        </p>

      </div>
    </section>
  );
}