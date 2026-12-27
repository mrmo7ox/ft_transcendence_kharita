import { useState } from "react";
import Dropdown from "@/components/dropdown";
import Input from "@/components/input";
import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";
import { DiplomasType, CategoriesType, PathType } from "./types";

const NEXT_PUBLIC_PATH_API_URL = process.env.NEXT_PUBLIC_PATH_API_URL;

interface PathFormtype {
  show: boolean;
  setShow: (value: boolean) => void;
  setPaths: (value: PathType[]) => void;
  setError: (value: string) => void;
  options: CategoriesType[];
  diploms: DiplomasType[];
}

export default function PathForm(props: PathFormtype) {
  const [fieldValue, setFieldValue] = useState("");
  const [fieldError, setFieldError] = useState("");

  const [diplomaValue, setDiplomaValue] = useState("");
  const [diplomaError, setDiplomaError] = useState("");

  const [gradeValue, setGradeValue] = useState("");
  const [gradeError, setGradeError] = useState("");

  const [birthValue, setBirthValue] = useState("");
  const [birthError, setBirthError] = useState("");

  const [dYearValue, setdYearValue] = useState("");
  const [dYearError, setdYearError] = useState("");

  const current_year = new Date().getFullYear();
  const local = useLocale() === "ar" ? "rtl" : "ltr";
  const t = useTranslations("path");

  const FEILDERROR = t("errors.required");
  const DIPLOMAERROR = t("errors.required");
  const ERROR_GRADE = t("errors.grade");
  const ERROR_YEAR_OF_BIRTH = t("errors.birthYear");
  const ERROR_YEAR_OF_DIPLOMA = t("errors.graduationYear");

  function validate(
    fieldValue: string,
    diplomaValue: string,
    gradeValue: string,
    birthValue: string,
    dYearValue: string,
  ) {
    let isFlase = true;
    if (
      !fieldValue ||
      !props.options.find((e) => e.translation_name === fieldValue)
    ) {
      setFieldError(FEILDERROR);
      isFlase = false;
    } else {
      setFieldError("");
    }
    if (!diplomaValue || !props.diploms.find((e) => e.name === diplomaValue)) {
      setDiplomaError(DIPLOMAERROR);
      isFlase = false;
    } else {
      setDiplomaError("");
    }
    if (gradeValue && (parseInt(gradeValue) > 20 || parseInt(gradeValue) < 0)) {
      setGradeError(ERROR_GRADE);
      isFlase = false;
    } else {
      setGradeError("");
    }
    if (
      birthValue &&
      (birthValue.length !== 4 ||
        parseInt(birthValue) < 1900 ||
        parseInt(birthValue) > current_year)
    ) {
      setBirthError(ERROR_YEAR_OF_BIRTH);
      isFlase = false;
    } else {
      setBirthError("");
    }
    if (
      dYearValue &&
      (dYearValue.length !== 4 ||
        parseInt(dYearValue) < 1950 ||
        parseInt(dYearValue) > current_year)
    ) {
      setdYearError(ERROR_YEAR_OF_DIPLOMA);
      isFlase = false;
    } else {
      setdYearError("");
    }
    return isFlase;
  }
  const lang = useLocale();
  async function submitToMyBackend(e: React.FormEvent<HTMLFormElement>) {
    try {
      e.preventDefault();
      if (
        validate(fieldValue, diplomaValue, gradeValue, birthValue, dYearValue)
      ) {
        const category = props.options.find(
          (e) => e.translation_name === fieldValue,
        );
        const diploma = props.diploms.find((e) => e.name === diplomaValue);

        const searchQuery = new URLSearchParams({
          category_id: category ? category.id : "",
          diploma_id: diploma ? diploma.id : "",
          grade: gradeValue,
          birth_year: birthValue,
          graduation_year: dYearValue,
          locale: lang,
        });
        const res = await fetch(
          `${NEXT_PUBLIC_PATH_API_URL}/api/paths?${searchQuery}`,
        );
        if (!res.ok) {
          if (res.status === 429) {
            props.setError(t("errors.limitReached"));
          } else {
            props.setError(t("errors.generic"));
          }
          return;
        }
        const data = await res.json();
        props.setPaths(data.paths);
        props.setShow(false);
      }
    } catch (error) {
      props.setError(t("errors.generic"));
    }
  }

  return (
    <form
      onSubmit={submitToMyBackend}
      className={`md:w-[30%] w-[100%] bg-white rounded-md ${props.show === true ? "flex" : "hidden"} gap-2 flex-col px-5 py-1.5 border-2 border-(--color-text) font-semibold text-xs transition-all focus:outline-none shadow-[3px_3px_0_0_rgba(0,0,0)]`}
    >
      <div className="w-full gap-1 flex flex-col my-4">
        <h1 className="font-bold text-xl">{t("setupTitle")}</h1>
        <h3 className="text-gray-500">{t("setupText")}</h3>
      </div>
      <span className="flex gap-3 flex-col">
        <Dropdown
          label={t("category")}
          options={props.options.map((e) => e.translation_name)}
          value={fieldValue}
          placeholder={t("choose")}
          error={fieldError}
          onChange={(value) => {
            setFieldValue(value);
            setFieldError("");
          }}
        />
        <Dropdown
          label={t("currentDiploma")}
          options={props.diploms.map((e) => e.name)}
          value={diplomaValue}
          placeholder={t("choose")}
          error={diplomaError}
          onChange={(value) => {
            setDiplomaValue(value);
            setDiplomaError("");
          }}
        />
      </span>
      <h3 className="my-5 text-gray-400">{t("optionalInfo")}</h3>
      <span className="flex gap-3 flex-col">
        <Input
          placeholder="20"
          type="number"
          value={gradeValue}
          onChange={(e) => {
            const value = e.target.value.slice(0, 2);
            setGradeValue(value);
            if (value && (parseInt(value) > 20 || parseInt(value) < 0)) {
              setGradeError(ERROR_GRADE);
            } else {
              setGradeError("");
            }
          }}
          label={t("yourGrade")}
          error={gradeError}
          inputDir={local === "ltr" ? "ltr" : "rtl"}
        />
        <Input
          placeholder="2001"
          type="number"
          value={birthValue}
          onChange={(e) => {
            const value = e.target.value.slice(0, 4);
            setBirthValue(value);
            if (
              value.length === 4 &&
              (parseInt(value) < 1900 || parseInt(value) > current_year)
            ) {
              setBirthError(ERROR_YEAR_OF_BIRTH);
            } else {
              setBirthError("");
            }
          }}
          label={t("birthYear")}
          error={birthError}
          inputDir={local === "ltr" ? "ltr" : "rtl"}
        />
        <Input
          placeholder="2026"
          type="number"
          value={dYearValue}
          onChange={(e) => {
            const value = e.target.value.slice(0, 4);
            setdYearValue(value);
            if (
              value.length === 4 &&
              (parseInt(value) < 1950 || parseInt(value) > current_year)
            ) {
              setdYearError(ERROR_YEAR_OF_DIPLOMA);
            } else {
              setdYearError("");
            }
          }}
          label={t("graduationYear")}
          error={dYearError}
          inputDir={local === "ltr" ? "ltr" : "rtl"}
        />
        <button className="h-14 my-4 font-bold text-base hover:scale-99 rounded-md bg-(--color-highlight) px-5 py-1.5 border-2 border-(--color-text)  uppercase  cursor-pointer transition-all focus:outline-none shadow-[3px_3px_0_0_rgba(0,0,0)]">
          {t("showPathways")}
        </button>
      </span>
    </form>
  );
}
