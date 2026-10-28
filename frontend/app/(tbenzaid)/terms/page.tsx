import { getTranslations } from "next-intl/server"

type Section = { title: string; body?: string[]; list?: string[] };

export default async function TermsOfService() {
  const t = await getTranslations("terms")
  const sections = Object.values(t.raw("sections")) as Section[];

  return (
    <section className="flex-1 border-t-4 border-(--color-text) squared-bg">
      <div className="container mx-auto px-2 py-6 sm:p-6 sm:py-8">
        <h1 className="text-4xl sm:text-5xl font-black uppercase leading-tight mb-6">
          {t("title")}
        </h1>

        <div className="flex flex-col gap-6">
          {sections.map((s, i) => (
            <div
              key={s.title}
              className="border-2 border-(--color-text) bg-(--color-accent-soft)/10 p-6 shadow-[4px_4px_0_0_var(--color-text)]"
            >
              <h2 className="text-xl font-black uppercase mb-3">
                {i + 1}. {s.title}
              </h2>
              {s.body?.map((p) => (
                <p key={p} className="text-lg">
                  {p}
                </p>
              ))}
              {s.list && (
                <ul className="list-disc ps-6 text-lg space-y-1">
                  {s.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}