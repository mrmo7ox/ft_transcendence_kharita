import { getTranslations } from "next-intl/server";

export default async function Trajectories (){
    const t = await getTranslations("home.trajet");
    return(
        <section className="border-t-4 border-(--color-text) px-6 py-24">
            <h2 className="texte-4x1 sm:text-5x1 font-black uppercase mb-10">
                {t("title")}
            </h2>
            <div className="max-w-sm border-2 border-(--color-text) bg-(--color-surface) shadow-[4px_4px_0_0_var(--color-text)]">
                
            </div>
        </section>
    );
}