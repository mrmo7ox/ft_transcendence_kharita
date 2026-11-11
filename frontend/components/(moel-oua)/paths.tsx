import { useState } from "react";
import { useTranslations } from "next-intl";
import { myprops } from "./types";
import ArrowRightIcon from "@/public/icons/auth/ArrowRight";

export default function Paths(props: myprops) {
  const [filter, setFilter] = useState("all");
  const t = useTranslations("path.results");

  const filteredPaths = props.paths.filter((path) => {
    if (filter === "eligible") return path.eligible;
    if (filter === "notEligible") return !path.eligible;
    return true;
  });

  return (
    <div className="md:w-[50%] w-[100%] flex flex-col gap-4 py-6 ">
      <h1 className="font-bold text-xl">
        {t("found", { count: filteredPaths.length })}
      </h1>
      <div className="flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`text-xs font-bold px-3 py-1.5 rounded-md border-2 border-(--color-text) cursor-pointer ${filter === "all" ? "bg-(--color-highlight)" : "bg-white"}`}
        >
          {t("all")}
        </button>
        <button
          onClick={() => setFilter("eligible")}
          className={`text-xs font-bold px-3 py-1.5 rounded-md border-2 border-(--color-text) cursor-pointer ${filter === "eligible" ? "bg-(--color-highlight)" : "bg-white"}`}
        >
          {t("eligible")}
        </button>
        <button
          onClick={() => setFilter("notEligible")}
          className={`text-xs font-bold px-3 py-1.5 rounded-md border-2 border-(--color-text) cursor-pointer ${filter === "notEligible" ? "bg-(--color-highlight)" : "bg-white"}`}
        >
          {t("notEligible")}
        </button>
      </div>

      {filteredPaths.map((path, i) => (
        <div
          key={i}
          className="bg-white rounded-md flex flex-col gap-3 px-5 py-4 border-2 border-(--color-text) shadow-[3px_3px_0_0_rgba(0,0,0)]"
        >
          <div className="flex justify-between items-center">
            <span
              className={`text-xs font-bold px-2 py-1 rounded-md border-2 border-(--color-text) ${path.eligible ? "bg-green-200" : "bg-red-200"}`}
            >
              {path.eligible ? t("eligible") : t("notEligible")}
            </span>
            <span className="text-xs text-gray-500 font-semibold">
              {t("years", { count: path.total_years })} ·{" "}
              {t("concours", { count: path.concours_count })}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {path.programs.map((e, j) => (
              <div key={e.id} className="flex items-center gap-2">
                <div className="flex flex-col bg-(--color-highlight)/20 rounded-md px-3 py-2">
                  <h2 className="font-bold text-sm">{e.prog_name}</h2>
                  <p className="text-xs text-gray-500">
                    {e.uni_abrv} · {t("years", { count: e.years_of_study })}
                  </p>
                 {e.job_titles?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {e.job_titles.map((job, k) => (
                        <span
                          key={k}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-md border-2 border-(--color-text) bg-white shadow-[2px_2px_0_0_rgba(0,0,0)]"
                        >
                          {job.title}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                {j < path.programs.length - 1 && (
                  <ArrowRightIcon className="w-4 rtl:rotate-180" />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
