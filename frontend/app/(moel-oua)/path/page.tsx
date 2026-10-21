"use client";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Dropdown from "@/components/dropdown";
import { useAuth } from "@/app/(zguellou)/providers/AuthProvider";
import { useAuthFetch } from "@/app/(zguellou)/hooks/useAuthFetch";

const PATH_API = process.env.NEXT_PUBLIC_PATH_API_URL;
const AUTH_API = process.env.NEXT_PUBLIC_AUTH_API_URL;
const CURRENT_YEAR = new Date().getFullYear();

const box = "bg-white border-2 border-black rounded-xl p-3";

interface Option {
  id: string;
  name: string;
  translation_name?: string | null;
}

interface Program {
  id: string;
  prog_name: string;
  uni_name: string;
  uni_abrv: string;
  uni_website: string | null;
  years_of_study: number;
  monthly_subscription: number | null;
  has_concours: boolean;
  output_diploma: string | null;
  job_titles: { id: string; title: string; salary: number }[];
}

interface Path {
  programs: Program[];
  eligible: boolean;
  total_years: number;
}

type Form = { category_id: string; diploma_id: string; grade: string; birth_year: string; graduation_year: string };

const EMPTY_FORM: Form = { category_id: "", diploma_id: "", grade: "", birth_year: "", graduation_year: "" };

async function getJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const text = (value: unknown) => (value === null || value === undefined ? "" : String(value));

function validate(form: Form) {
  const errors: Partial<Record<keyof Form, string>> = {};
  const outside = (value: string, min: number, max: number) => value !== "" && !(Number(value) >= min && Number(value) <= max);

  if (!form.category_id) errors.category_id = "required";
  if (!form.diploma_id) errors.diploma_id = "required";
  if (outside(form.grade, 0, 20)) errors.grade = "grade";
  if ((form.birth_year && !/^\d{4}$/.test(form.birth_year)) || outside(form.birth_year, 1900, CURRENT_YEAR)) errors.birth_year = "birthYear";
  if ((form.graduation_year && !/^\d{4}$/.test(form.graduation_year)) || outside(form.graduation_year, 1950, CURRENT_YEAR)) errors.graduation_year = "graduationYear";
  else if (form.birth_year && form.graduation_year && Number(form.graduation_year) <= Number(form.birth_year)) errors.graduation_year = "graduationBeforeBirth";
  return errors;
}

export default function PathPage() {
  const t = useTranslations("path");
  const locale = useLocale();
  const { user, isInitialized } = useAuth();
  const authFetch = useAuthFetch();
  const userId = user?.id;

  const [categories, setCategories] = useState<Option[]>([]);
  const [diplomas, setDiplomas] = useState<Option[]>([]);
  const [form, setForm] = useState<Form>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [fromProfile, setFromProfile] = useState(false);
  const [profileCategories, setProfileCategories] = useState<string[]>([]);
  const [paths, setPaths] = useState<Path[]>([]);
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<Program | null>(null);

  const search = useCallback((values: Form) => {
    setStatus("loading");
    setSelected(null);
    const filled = Object.entries(values).filter(([, value]) => value !== "");
    const query = new URLSearchParams([...filled, ["locale", locale]]);
    getJson(`${PATH_API}/api/paths?${query}`)
      .then((data) => {
        setPaths(data.paths);
        setStatus(data.paths.length === 0 ? "noPaths" : "");
      })
      .catch(() => setStatus("error"));
  }, [locale]);

  useEffect(() => {
    getJson(`${AUTH_API}/api/categories?locale=${locale}`)
      .then((data) => setCategories(data.categories))
      .catch(() => setStatus("error"));
    getJson(`${AUTH_API}/api/diplomas?locale=${locale}`)
      .then((data) => setDiplomas(data.diplomas))
      .catch(() => setStatus("error"));
  }, [locale]);

  useEffect(() => {
    if (!isInitialized || !userId) return;
    authFetch(`${AUTH_API}/api/auth/profile`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const profile = data?.user;
        if (!profile) return;
        const interests: string[] = profile.interested_categories.map((c: { category_id: string }) => c.category_id);
        const values: Form = {
          category_id: interests[0] ?? "",
          diploma_id: text(profile.diploma?.diploma_id),
          grade: text(profile.diploma?.general_grade),
          birth_year: text(profile.year_of_birth),
          graduation_year: text(profile.diploma?.obtained_year),
        };
        setForm(values);
        setProfileCategories(interests);
        if (values.category_id && values.diploma_id && Object.keys(validate(values)).length === 0) {
          setFromProfile(true);
          search(values);
        }
      })
      .catch(() => {});
  }, [isInitialized, userId, authFetch, search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length === 0) search(form);
  };

  const update = (key: keyof Form, value: string) => {
    setForm({ ...form, [key]: value });
    setErrors({ ...errors, [key]: undefined });
  };

  const changeProfileCategory = (id: string) => {
    const values = { ...form, category_id: id };
    setForm(values);
    search(values);
  };

  const categoryOptions = categories.map((c) => ({ label: c.translation_name || c.name, value: c.id }));
  const diplomaOptions = diplomas.map((d) => ({ label: d.name, value: d.id }));
  const errorText = (key: keyof Form) => (errors[key] ? t(`errors.${errors[key]}`) : null);

  const numberField = (key: "grade" | "birth_year" | "graduation_year", label: string, min: number, max: number, step = 1) => (
    <div className="flex flex-col gap-1">
      <input
        type="number"
        inputMode="decimal"
        dir="ltr"
        min={min}
        max={max}
        step={step}
        placeholder={t(label)}
        aria-invalid={!!errors[key]}
        value={form[key]}
        onChange={(e) => update(key, e.target.value)}
        className={`${box} ${errors[key] ? "!border-red-600 bg-red-50" : ""}`}
      />
      {errors[key] && <span className="text-xs text-red-700 font-semibold">{errorText(key)}</span>}
    </div>
  );

  return (
    <div dir={locale === "ar" ? "rtl" : "ltr"} className="w-full flex-1 flex flex-col gap-4 p-4 max-w-5xl mx-auto text-black">
      {fromProfile ? (
        profileCategories.length > 1 && (
          <div className={box}>
            <Dropdown
              label={t("category")}
              placeholder={t("choose")}
              value={form.category_id}
              onChange={changeProfileCategory}
              options={categoryOptions.filter((option) => profileCategories.includes(option.value))}
            />
          </div>
        )
      ) : (
        <form onSubmit={submit} noValidate className={`${box} flex flex-col gap-3`}>
          <h1 className="text-xl font-black">{t("setupTitle")}</h1>

          <Dropdown label={t("category")} placeholder={t("choose")} value={form.category_id} onChange={(v) => update("category_id", v)} options={categoryOptions} error={errorText("category_id")} />
          <Dropdown label={t("currentDiploma")} placeholder={t("choose")} value={form.diploma_id} onChange={(v) => update("diploma_id", v)} options={diplomaOptions} error={errorText("diploma_id")} />

          <p className="text-xs text-slate-500">{t("optionalInfo")}</p>
          {numberField("grade", "yourGrade", 0, 20, 0.01)}
          {numberField("birth_year", "birthYear", 1900, CURRENT_YEAR)}
          {numberField("graduation_year", "graduationYear", 1950, CURRENT_YEAR)}

          <button type="submit" className="bg-[#ccee00] border-2 border-black rounded-xl p-2 font-black uppercase cursor-pointer">
            {t("start")}
          </button>
        </form>
      )}

      {status && <p className={`${box} font-bold text-center`}>{t(status)}</p>}

      {selected && (
        <div className={`${box} bg-[#9bf6ff] flex flex-col gap-1 text-sm`}>
          <h2 className="font-black">{selected.prog_name}</h2>
          <p>{selected.uni_name}</p>
          <p>{t("duration")}: {t("years", { count: selected.years_of_study })}</p>
          <p>{t("tuition")}: {selected.monthly_subscription ? t("amount", { amount: selected.monthly_subscription }) : t("free")}</p>
          <p>{t("entrance")}: {selected.has_concours ? t("concours") : t("direct")}</p>
          {selected.output_diploma && <p>{t("awardedDiploma")}: {selected.output_diploma}</p>}
          {selected.job_titles.map((job) => (
            <p key={job.id}>• {job.title} ({t("amount", { amount: job.salary })})</p>
          ))}
          {selected.uni_website && (
            <a href={selected.uni_website} target="_blank" rel="noopener noreferrer" className="underline font-bold">{t("website")}</a>
          )}
          <button onClick={() => setSelected(null)} className="self-start underline cursor-pointer">{t("close")}</button>
        </div>
      )}

      {paths.map((path, i) => (
        <div key={i} className={`${box} flex flex-col gap-2`}>
          <p className="text-xs font-bold">
            {t("years", { count: path.total_years })} · {path.eligible ? t("eligible") : t("notEligible")}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {path.programs.map((program, j) => (
              <div key={program.id} className="flex items-center gap-2">
                {j > 0 && <span className="font-black">{locale === "ar" ? "←" : "→"}</span>}
                <button onClick={() => setSelected(program)} className="bg-[#ffd166] border-2 border-black rounded-xl p-2 text-start text-xs cursor-pointer">
                  <span className="block font-black">{program.uni_abrv}</span>
                  <span className="block">{program.prog_name}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
