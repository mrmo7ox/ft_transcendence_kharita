'use client'

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { LuCheck, LuX } from "react-icons/lu"
import { toast } from "sonner"
import Input from "@/components/input"
import Dropdown from "@/components/dropdown"
import { Languages } from "@/components/(ctoujana)/dashboard/UniversityDashboard"
import {
    Category, Diploma, DiplomaRecognitionStatus, DiplomasCategories, UniversityForProgram,
} from "@/components/(ctoujana)/dashboard/ProgramsDashboard"
import { getCategory, getDiplomaCategories } from "@/components/(ctoujana)/dashboard/ViewProgram"

const API_URL = process.env.NEXT_PUBLIC_YABOUNNA_API_URL
const DASHBOARD_API_URL = process.env.NEXT_PUBLIC_DASHBOARD_API_URL
const RECOGNITION_STATUSES: DiplomaRecognitionStatus[] = ['RECOGNIZED', 'NOT_RECOGNIZED', 'EVALUATION_REQUIRED']

interface Props {
    onClose: () => void
}

async function loadList<T>(url: string, key: string): Promise<T[]> {
    const response = await fetch(url)
    const data = await response.json()
    if (!data.success)
        throw new Error(data.message)
    return data[key]
}

export default function AddProgramModal({ onClose }: Props) {
    const t = useTranslations('dashboard.programsDashboardTab')
    const locale = useLocale() as Languages
    const dir = locale === 'ar' ? 'rtl' : 'ltr'

    const [categories, setCategories] = useState<Category[]>([])
    const [diplomas, setDiplomas] = useState<Diploma[]>([])
    const [universities, setUniversities] = useState<UniversityForProgram[]>([])

    const [name, setName] = useState('')
    const [categoryId, setCategoryId] = useState('')
    const [diplomaFilter, setDiplomaFilter] = useState<DiplomasCategories | ''>('')
    const [outputDiplomaId, setOutputDiplomaId] = useState('')
    const [universityId, setUniversityId] = useState('')
    const [yearsOfStudy, setYearsOfStudy] = useState('')
    const [monthlySubscription, setMonthlySubscription] = useState('')
    const [maxAge, setMaxAge] = useState('')
    const [recognitionAbroad, setRecognitionAbroad] = useState<DiplomaRecognitionStatus | ''>('')
    const [recognitionMorocco, setRecognitionMorocco] = useState<DiplomaRecognitionStatus | ''>('')
    const [hasConcours, setHasConcours] = useState(false)

    useEffect(() => {
        const loadLists = async () => {
            try {
                const [categoriesList, diplomasList, universitiesList] = await Promise.all([
                    loadList<Category>(`${DASHBOARD_API_URL}/programs/categories-names?lang=${locale}`, 'categories'),
                    loadList<Diploma>(`${API_URL}/programs/diplomas`, 'diplomas'),
                    loadList<UniversityForProgram>(`${API_URL}/programs/universities`, 'universities'),
                ])
                setCategories(categoriesList)
                setDiplomas(diplomasList)
                setUniversities(universitiesList)
            }
            catch {
                toast.error(t('fetchProgramsError'))
            }
        }
        loadLists()
    }, [locale, t])

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape')
                onClose()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [onClose])

    const onlyNumbers = (value: string, setter: (value: string) => void) => {
        if (value === '' || !Number.isNaN(Number(value)))
            setter(value)
    }

    const toOptions = (items: { id: string, name: Partial<Record<Languages, string>> }[]) =>
        items
            .filter(item => item.name[locale])
            .map(item => ({ value: item.id, label: item.name[locale] as string }))

    const filteredDiplomas = diplomaFilter
        ? diplomas.filter(diploma => getCategory(diploma.rank) === diplomaFilter)
        : diplomas

    const recognitionOptions = RECOGNITION_STATUSES.map(status => ({ value: status, label: t(status) }))

    return (
        <div onClick={onClose} className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1002] p-4">
            <div
                dir={dir}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]">

                <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text)">
                    <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text)">
                        {t('addNewProgramTitle')}
                    </h1>
                    <button type="button" onClick={onClose}
                        className="p-1 border-2 border-transparent hover:border-(--color-text) cursor-pointer">
                        <LuX size={24} className="stroke-[3px]" />
                    </button>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="overflow-y-auto p-4 md:p-6 flex flex-col gap-8">
                    <div className="flex flex-col gap-5 p-5 border-2 border-(--color-text) bg-gray-50/50">
                        <h2 className="font-bold uppercase text-lg border-b-2 border-(--color-text) pb-2 mb-2">
                            {t('generalInfo')}
                        </h2>

                        <Input
                            label={t('name')}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />

                        <Dropdown
                            label={t('programCategory')}
                            placeholder={t('programCategoryPlaceholder')}
                            options={toOptions(categories)}
                            value={categoryId}
                            onChange={setCategoryId}
                        />

                        <div className="flex flex-col md:flex-row gap-4 border-2 p-4">
                            <Dropdown
                                label={t('diplomaCategory')}
                                placeholder={t('diplomaCategoryPlaceholder')}
                                options={getDiplomaCategories(locale)}
                                value={diplomaFilter}
                                onChange={(value) => { setDiplomaFilter(value as DiplomasCategories); setOutputDiplomaId('') }}
                            />
                            <Dropdown
                                label={t('outputDiploma')}
                                placeholder={t('outputDiplomaPlaceholder')}
                                options={toOptions(filteredDiplomas)}
                                value={outputDiplomaId}
                                onChange={setOutputDiplomaId}
                            />
                        </div>

                        <Dropdown
                            label={t('university')}
                            placeholder={t('universityPlaceholder')}
                            options={toOptions(universities)}
                            value={universityId}
                            onChange={setUniversityId}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <Input
                                inputDir="ltr"
                                label={t('yearsOfStudy')}
                                value={yearsOfStudy}
                                onChange={(e) => onlyNumbers(e.target.value, setYearsOfStudy)}
                            />
                            <Input
                                inputDir="ltr"
                                label={t('monthlySubscription')}
                                value={monthlySubscription}
                                onChange={(e) => onlyNumbers(e.target.value, setMonthlySubscription)}
                            />
                            <Input
                                inputDir="ltr"
                                label={t('maxAge')}
                                value={maxAge}
                                onChange={(e) => onlyNumbers(e.target.value, setMaxAge)}
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Dropdown
                                label={t('DiplomaRecognitionAbroad')}
                                placeholder={t('diplomaRecognitionPlaceholder')}
                                options={recognitionOptions}
                                value={recognitionAbroad}
                                onChange={(value) => setRecognitionAbroad(value as DiplomaRecognitionStatus)}
                            />
                            <Dropdown
                                label={t('DiplomaRecognitionMorocco')}
                                placeholder={t('diplomaRecognitionPlaceholder')}
                                options={recognitionOptions}
                                value={recognitionMorocco}
                                onChange={(value) => setRecognitionMorocco(value as DiplomaRecognitionStatus)}
                            />
                        </div>

                        <div onClick={() => setHasConcours(!hasConcours)} className="flex items-center gap-3 cursor-pointer select-none pt-2 border-t-2 border-(--color-text)/20">
                            <div className={`w-5 h-5 border-2 border-(--color-text) flex items-center justify-center ${hasConcours ? 'bg-[#ccee00]' : 'bg-white'}`}>
                                {hasConcours && <LuCheck size={14} className="stroke-[3px] text-black" />}
                            </div>
                            <p className="text-sm font-semibold uppercase">{t('hasConcours')}</p>
                        </div>
                    </div>
                </form>

                <div className="p-4 md:p-6 border-t-2 border-(--color-text) flex justify-end gap-4">
                    <button type="button" onClick={onClose}
                        className="px-6 py-2.5 border-2 border-(--color-text) bg-white font-bold text-sm uppercase hover:bg-gray-100 cursor-pointer">
                        {t('cancel')}
                    </button>
                    <button type="button"
                        className="px-6 py-2.5 border-2 border-(--color-text) bg-(--color-text) text-white font-bold text-sm uppercase hover:opacity-90 cursor-pointer">
                        {t('save')}
                    </button>
                </div>
            </div>
        </div>
    )
}