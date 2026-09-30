import { getTranslations } from "next-intl/server";

export default async function About() {
  const t = await getTranslations("home.about");

  return (
    <section className="border-t-4 border-(--color-text)">
      
    </section>
  );
}