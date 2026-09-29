import { getTranslations } from "next-intl/server";

export default async function Trajectories (){
    const t = await getTranslations("home.trajet");
    return(
        <section className="border-t-4 border-(--color-text)">
            <h2 className="container mx-auto px-6 py-24">
                {t("title")}
            </h2>
            <div className="max-w-sm border-2 border-(--color-text) bg-(--color-surface) shadow-[4px_4px_0_0_var(--color-text)]">
                <div className="flex justify-between bg-(--color-text) text-(--color-bg) px-4 py-2">
                <span className="text-xs font-bold uppercase">Self-taught → 1337</span>
                <span className="text-(--color-accent-soft)">{"</>"}</span>

                </div>
            </div>
        </section>
    );
}