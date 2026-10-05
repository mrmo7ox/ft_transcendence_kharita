'use client'

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { LuPlus, LuX } from "react-icons/lu"
import { toast } from "sonner"
import { useLanguage } from "./useLanguage"
import { fetchCities, fetchUniversityTypes } from "./api"
import { Campus, City, GeneralInfo, UniversityType, emptyGeneralInfo, newCampus } from "./types"
import GeneralInfoSection from "./GeneralInfoSection"
import CampusSection from "./CampusSection"

interface Props {
    onClose: () => void
}

export default function AddUniversityModal({ onClose }: Props) {
    const t = useTranslations('addUniversity')
    const { language, dir } = useLanguage()

    const [types, setTypes] = useState<UniversityType[]>([])
    const [cities, setCities] = useState<City[]>([])

    const [generalInfo, setGeneralInfo] = useState<GeneralInfo>(emptyGeneralInfo)
    const [campuses, setCampuses] = useState<Campus[]>([newCampus()])

    useEffect(() => {
        fetchUniversityTypes()
            .then(setTypes)
            .catch(() => toast.error(t('errors.generic')))
        fetchCities(language)
            .then(setCities)
            .catch(() => toast.error(t('errors.citiesLoad')))
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [language])

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape')
                onClose()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [onClose])

    const updateGeneralInfo = (changes: Partial<GeneralInfo>) => {
        setGeneralInfo(prev => ({ ...prev, ...changes }))
    }

    const updateCampus = (key: string, changes: Partial<Campus>) => {
        setCampuses(prev => prev.map(campus => campus.key === key ? { ...campus, ...changes } : campus))
    }

    const addCampus = () => {
        setCampuses(prev => [...prev, newCampus()])
    }

    const removeCampus = (key: string) => {
        setCampuses(prev => prev.length > 1 ? prev.filter(campus => campus.key !== key) : prev)
    }

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1002] p-4">
            <div
                dir={dir}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]">

                <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text)">
                    <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text)">
                        {t('title')}
                    </h1>
                    <button type="button" onClick={onClose} className="p-1 border-2 border-transparent hover:border-(--color-text) cursor-pointer">
                        <LuX size={24} className="stroke-[3px]" />
                    </button>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="overflow-y-auto p-4 md:p-6 flex flex-col gap-8">
                    <GeneralInfoSection types={types} value={generalInfo} onChange={updateGeneralInfo} />

                    <div className="flex flex-col gap-4">
                        <h2 className="font-bold uppercase text-lg">{t('campuses')}</h2>
                        {campuses.map((campus, index) => (
                            <CampusSection
                                key={campus.key}
                                index={index}
                                campus={campus}
                                cities={cities}
                                canRemove={campuses.length > 1}
                                onChange={(changes) => updateCampus(campus.key, changes)}
                                onRemove={() => removeCampus(campus.key)}
                            />
                        ))}
                        <button type="button" onClick={addCampus}
                            className="flex items-center justify-center gap-2 w-full py-3 mt-2 border-2 border-dashed border-(--color-text) font-bold text-sm uppercase tracking-wide hover:bg-gray-50 hover:border-solid text-(--color-text) cursor-pointer">
                            <LuPlus size={18} className="stroke-[3px]" />
                            {t('addCampus')}
                        </button>
                    </div>
                </form>

                <div className="p-4 md:p-6 border-t-2 border-(--color-text) flex justify-end gap-4">
                    <button type="button" onClick={onClose}
                        className="px-6 py-2.5 border-2 border-(--color-text) bg-white font-bold text-sm uppercase hover:bg-gray-100 cursor-pointer">
                        {t('cancel')}
                    </button>
                </div>
            </div>
        </div>
    )
}