"use client";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import MapAddButtons from "@/components/(yabounna)/MapAddButtons";

const PATH_API = process.env.NEXT_PUBLIC_PATH_API_URL;

const box = "bg-white border-2 border-black rounded-xl p-3";

interface School {
  id: string;
  university_id: string;
  name: string;
  abrv: string;
  type: string;
  city: string;
}

interface University {
  name: string;
  description: string | null;
  type: string;
  locations: { id: string; city: string; address: string | null }[];
  programs: { id: string; prog_name: string; years_of_study: number }[];
}

async function getJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export default function UniversitiesPage() {
  const t = useTranslations("map");
  const tPath = useTranslations("path");
  const locale = useLocale();
  const [schools, setSchools] = useState<School[]>([]);
  const [city, setCity] = useState("");
  const [universityId, setUniversityId] = useState("");
  const [university, setUniversity] = useState<University | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getJson(`${PATH_API}/api/universities?locale=${locale}`)
      .then((data) => setSchools(data.universities))
      .catch(() => setFailed(true));
  }, [locale]);

  useEffect(() => {
    setUniversity(null);
    if (!universityId) return;
    getJson(`${PATH_API}/api/universities/${universityId}?locale=${locale}`)
      .then((data) => setUniversity(data.university))
      .catch(() => setFailed(true));
  }, [universityId, locale]);

  const cities = [...new Set(schools.map((school) => school.city))];
  const shown = schools.filter((school) => !city || school.city === city);

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} className="relative w-full flex-1 flex flex-col gap-4 p-4 pb-40 max-w-5xl mx-auto text-black">
      {failed && <p className={`${box} font-bold text-red-600`}>{t("error")}</p>}

      <div className="flex flex-wrap gap-2 pe-16">
        <button onClick={() => setCity("")} className={`${box} py-1 text-xs font-bold cursor-pointer ${city === "" ? "!bg-black text-white" : ""}`}>
          {t("reset-map")}
        </button>
        {cities.map((name) => (
          <button key={name} onClick={() => setCity(name)} className={`${box} py-1 text-xs font-bold cursor-pointer ${city === name ? "!bg-black text-white" : ""}`}>
            {name}
          </button>
        ))}
      </div>

      {universityId && (
        <div className={`${box} bg-[#ccee00] flex flex-col gap-1 text-sm`}>
          {!university && <p>{t("loading")}</p>}
          {university && (
            <>
              <h2 className="font-black text-base">{university.name}</h2>
              <p className="text-xs">{t(`type.${university.type}`)}</p>
              {university.description && <p>{university.description}</p>}
              <h3 className="font-black mt-2">{t("campuses")}</h3>
              {university.locations.map((location) => (
                <p key={location.id}>• {location.city} {location.address}</p>
              ))}
              <h3 className="font-black mt-2">{t("programs")}</h3>
              {university.programs.length === 0 && <p>{t("noPrograms")}</p>}
              {university.programs.map((program) => (
                <p key={program.id}>• {program.prog_name} ({tPath("years", { count: program.years_of_study })})</p>
              ))}
            </>
          )}
          <button onClick={() => setUniversityId("")} className="self-start underline cursor-pointer">{tPath("close")}</button>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((school) => (
          <button key={school.id} onClick={() => setUniversityId(school.university_id)} className={`${box} text-start cursor-pointer`}>
            <span className="block font-black">{school.abrv}</span>
            <span className="block text-sm">{school.name}</span>
            <span className="block text-xs text-slate-500">{school.city} · {t(`type.${school.type}`)}</span>
          </button>
        ))}
      </div>

      <MapAddButtons />
    </div>
  );
}
