"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Option } from "./types";

interface PathSetupProps {
  categories: Option[];
  diplomas: Option[];
  categoryId: string;
  diplomaId: string;
  onStart: (categoryId: string, diplomaId: string) => void;
}

const selectClass = "w-full border-2 border-black bg-white text-black font-bold text-sm px-3 py-2 rounded-xl outline-none cursor-pointer";

export default function PathSetup({ categories, diplomas, categoryId, diplomaId, onStart }: PathSetupProps) {
  const t = useTranslations("path");
  const [category, setCategory] = useState(categoryId);
  const [diploma, setDiploma] = useState(diplomaId);

  return (
    <div className="squared-bg w-full flex-1 flex items-center justify-center p-4 font-sans">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onStart(category, diploma);
        }}
        className="w-full max-w-md flex flex-col gap-4 bg-white border-2 border-black rounded-2xl shadow-[6px_6px_0px_#000] p-6"
      >
        <div>
          <h1 className="text-xl font-black text-black">{t("setupTitle")}</h1>
          <p className="text-sm text-slate-600">{t("setupText")}</p>
        </div>

        <SetupSelect label={t("category")} value={category} onChange={setCategory} options={categories} placeholder={t("choose")} />
        <SetupSelect label={t("currentDiploma")} value={diploma} onChange={setDiploma} options={diplomas} placeholder={t("choose")} />

        <button
          type="submit"
          disabled={!category || !diploma}
          className="py-2.5 rounded-xl border-2 border-black bg-[#ccee00] text-black font-black text-sm uppercase shadow-[3px_3px_0px_#000] cursor-pointer active:translate-y-0.5 active:shadow-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t("start")}
        </button>
      </form>
    </div>
  );
}

interface SetupSelectProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Option[];
  placeholder: string;
}

function SetupSelect({ label, value, onChange, options, placeholder }: SetupSelectProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-black uppercase text-slate-700">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={selectClass}>
        <option value="" disabled>{placeholder}</option>
        {options.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select>
    </label>
  );
}
