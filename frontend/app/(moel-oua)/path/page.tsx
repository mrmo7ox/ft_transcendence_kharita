"use client";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import LoadingForm from "../../../components/(moel-oua)/LoadingForm";
import PathForm from "../../../components/(moel-oua)/PathForm";
import { useLocale } from "next-intl";
import { useAuth } from "@/app/(zguellou)/providers/AuthProvider";
import PathLaoding from "../../../components/(moel-oua)/PathLoading";
import Paths from "../../../components/(moel-oua)/paths";
import {
  PathType,
  DiplomasType,
  CategoriesType,
} from "../../../components/(moel-oua)/types";
import ErrorPath from "../../../components/(moel-oua)/ErrorPath";
import { useAuthFetch } from "@/app/(zguellou)/hooks/useAuthFetch";

const NEXT_PUBLIC_AUTH_API_URL = process.env.NEXT_PUBLIC_AUTH_API_URL;
const NEXT_PUBLIC_PATH_API_URL = process.env.NEXT_PUBLIC_PATH_API_URL;

export default function PathPage() {
  const [showForm, setShowForm] = useState(true);
  const [options, setOptions] = useState<CategoriesType[]>([]);
  const [diplomas, setDiplomas] = useState<DiplomasType[]>([]);

  const [currentPaths, setCurrentPaths] = useState<PathType[]>([]);
  const [pathError, setPathError] = useState("");

  const [isloading, setIsloading] = useState(true);
  const local = useLocale();
  const { user, isInitialized } = useAuth();
  const authfetch = useAuthFetch();
  const t = useTranslations("path");

  async function getDiplomas() {
    try {
      const req = await fetch(
        `${NEXT_PUBLIC_AUTH_API_URL}/api/diplomas?locale=${local}`,
      );
      if (req.ok) {
        const data = await req.json();
        setDiplomas(data.diplomas);
      } else {
        setPathError(t("errors.generic"));
      }
    } catch (error) {
      throw error;
    }
  }

  async function getCategories() {
    try {
      const req = await fetch(
        `${NEXT_PUBLIC_AUTH_API_URL}/api/categories?locale=${local}`,
      );
      if (req.ok) {
        const data = await req.json();
        setOptions(data.categories);
      } else {
        setPathError(t("errors.generic"));
      }
    } catch (error) {
      throw error;
    }
  }

  async function getUserpath() {
    try {
      const res = await authfetch(
        `${NEXT_PUBLIC_AUTH_API_URL}/api/auth/profile`,
      );
      if (!res.ok) {
        setPathError(t("errors.generic"));
        return;
      }

      const data = await res.json();
      const user = data.user;

      const searchQuery = new URLSearchParams({
        category_id: user.interested_categories[0]
          ? user.interested_categories[0].category_id
          : "",
        diploma_id: user.diploma ? user.diploma.diploma_id : "",
        birth_year: user.year_of_birth ? String(user.year_of_birth) : "",
        locale: local,
      });
      const pathRes = await fetch(
        `${NEXT_PUBLIC_PATH_API_URL}/api/paths?${searchQuery}`,
      );
      if (!pathRes.ok) {
        if (pathRes.status === 429) {
          setPathError(t("errors.limitReached"));
        } else {
          setPathError(t("errors.generic"));
        }
        return;
      }
      const pathData = await pathRes.json();
      setCurrentPaths(pathData.paths);
    } catch (error) {
      setPathError(t("errors.generic"));
    }
  }

  useEffect(() => {
    if (!isInitialized) return;
    if (!user) {
      (async () => {
        try {
          await getDiplomas();
          await getCategories();
        } catch (err) {
          setPathError(t("errors.generic"));
        }
      })();
    } else {
      (async () => {
        try {
          await getUserpath();
        } catch (err) {
          setPathError(t("errors.generic"));
        }
      })();
    }
    const sleep = setTimeout(() => {
      setIsloading(false);
    }, 500);
  }, [isInitialized, user]);

  if (!isInitialized) {
    return (
      <main className="squared-bg w-full flex flex-1 justify-center items-center"></main>
    );
  }

  if (isloading && !user) {
    return (
      <main className="squared-bg w-full flex flex-1 justify-center items-center">
        <LoadingForm show={true} />
      </main>
    );
  } else if (isloading && user) {
    return (
      <main className="squared-bg w-full flex flex-1 justify-center ">
        <PathLaoding />
      </main>
    );
  }

  if (pathError) {
    return (
      <main className="squared-bg w-full flex flex-1 justify-center items-center">
        <ErrorPath message={pathError} />
      </main>
    );
  }

  if (!user && !isloading && showForm) {
    return (
      <main className="squared-bg w-full flex flex-1 justify-center items-center">
        <PathForm
          diploms={diplomas}
          options={options}
          show={showForm}
          setShow={setShowForm}
          setPaths={setCurrentPaths}
          setError={setPathError}
        />
      </main>
    );
  }

  return (
    <main className="squared-bg w-full flex flex-1 justify-center items-start">
      <Paths paths={currentPaths} />
    </main>
  );
}
