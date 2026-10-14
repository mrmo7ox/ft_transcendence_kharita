'use client'

import { useEffect, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { LuCheck, LuPlus, LuTrash2, LuX } from "react-icons/lu"
import { toast } from "sonner"
import Input from "@/components/input"
import Dropdown from "@/components/dropdown"
import { useAuth } from "@/app/(zguellou)/providers/AuthProvider"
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

interface Requirement {
    id: string
    filter: DiplomasCategories | ''
    requiredDiplomaId: string
    minGrade: string
    maxYearsSinceGraduation: string
}

interface RequirementErrors {
    requiredDiploma?: string
    minGrade?: string
}

type FieldErrors = Partial<Record<'name' | 'category' | 'outputDiploma' | 'university' | 'yearsOfStudy' | 'monthlySubscription' | 'maxAge', string>>

const emptyRequirement = (): Requirement => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    filter: '',
    requiredDiplomaId: '',
    minGrade: '',
    maxYearsSinceGraduation: '',
})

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
    const { getAccessToken } = useAuth()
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
    const [requirements, setRequirements] = useState<Requirement[]>([])

    const [errors, setErrors] = useState<FieldErrors>({})
    const [requirementErrors, setRequirementErrors] = useState<Record<string, RequirementErrors>>({})
    const [isSubmitting, setIsSubmitting] = useState(false)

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

    const handleClose = () => {
        if (!isSubmitting)
            onClose()
    }

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isSubmitting)
                onClose()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [onClose, isSubmitting])

    const clearError = (field: keyof FieldErrors) => {
        setErrors(prev => ({ ...prev, [field]: undefined }))
    }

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

    const updateRequirement = (id: string, changes: Partial<Requirement>) => {
        setRequirements(prev => prev.map(requirement => requirement.id === id ? { ...requirement, ...changes } : requirement))
        setRequirementErrors(prev => ({
            ...prev,
            [id]: {
                ...prev[id],
                ...('requiredDiplomaId' in changes ? { requiredDiploma: undefined } : {}),
                ...('minGrade' in changes ? { minGrade: undefined } : {}),
            },
        }))
    }

    const validateForm = () => {
        const newErrors: FieldErrors = {}
        if (!name.trim())
            newErrors.name = t('programNameError')
        if (!categoryId)
            newErrors.category = t('programCategoryError')
        if (!outputDiplomaId)
            newErrors.outputDiploma = t('programOutputDiplomaError')
        if (!universityId)
            newErrors.university = t('programUniversityError')
        if (!yearsOfStudy.trim())
            newErrors.yearsOfStudy = t('yearsOfStudyError')
        else if (Number(yearsOfStudy) < 1)
            newErrors.yearsOfStudy = t('yearsOfStudyMinError')
        if (!monthlySubscription.trim())
            newErrors.monthlySubscription = t('monthlySubscriptionError')

        const newRequirementErrors: Record<string, RequirementErrors> = {}
        let hasRequirementError = false
        requirements.forEach(requirement => {
            const requirementError: RequirementErrors = {}
            if (!requirement.requiredDiplomaId)
                requirementError.requiredDiploma = t('requiredDiplomaError')
            if (!requirement.minGrade.trim())
                requirementError.minGrade = t('minGradeError')
            else if (Number(requirement.minGrade) < 10 || Number(requirement.minGrade) > 20)
                requirementError.minGrade = t('minGradeNotInRangeError')
            if (requirementError.requiredDiploma || requirementError.minGrade)
                hasRequirementError = true
            newRequirementErrors[requirement.id] = requirementError
        })

        setErrors(newErrors)
        setRequirementErrors(newRequirementErrors)
        return Object.keys(newErrors).length === 0 && !hasRequirementError
    }

    const showServerError = (data: { message?: string, field?: string, index?: number }) => {
        const message = data.message || t('programCreateGeneralError')
        const requirement = data.index !== undefined ? requirements[data.index] : undefined
        if (requirement && (data.field === 'requiredDiploma' || data.field === 'minGrade'))
            setRequirementErrors(prev => ({ ...prev, [requirement.id]: { ...prev[requirement.id], [data.field as string]: message } }))
        else if (data.field)
            setErrors(prev => ({ ...prev, [data.field as string]: message }))
        toast.error(message)
    }

    const handleSubmit = async () => {
        if (!validateForm())
            return

        setIsSubmitting(true)
        try {
            const token = getAccessToken()
            const response = await fetch(`${API_URL}/programs?lang=${locale}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    name: name.trim(),
                    categoryId,
                    outputDiplomaId,
                    universityId,
                    yearsOfStudy: Number(yearsOfStudy),
                    monthlySubscription: Number(monthlySubscription),
                    maxAge: maxAge.trim() ? Number(maxAge) : null,
                    hasConcours,
                    diplomaRecognitionAbroadStatus: recognitionAbroad || null,
                    diplomaRecognitionMoroccoStatus: recognitionMorocco || null,
                    requirements: requirements.map(requirement => ({
                        requiredDiplomaId: requirement.requiredDiplomaId,
                        minGrade: Number(requirement.minGrade),
                        maxYearsSinceGraduation: requirement.maxYearsSinceGraduation.trim()
                            ? Number(requirement.maxYearsSinceGraduation)
                            : null,
                    })),
                }),
            })
            const data = await response.json()
            if (!data.success) {
                showServerError(data)
                return
            }
            toast.success(data.message)
            onClose()
        }
        catch {
            toast.error(t('programCreateGeneralError'))
        }
        finally {
            setIsSubmitting(false)
        }
    }

    const recognitionOptions = RECOGNITION_STATUSES.map(status => ({ value: status, label: t(status) }))

    return (
        <div onClick={handleClose} className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1002] p-4">
            <div
                dir={dir}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]">

                <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text)">
                    <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text)">
                        {t('addNewProgramTitle')}
                    </h1>
                    <button type="button" onClick={handleClose} disabled={isSubmitting}
                        className="p-1 border-2 border-transparent hover:border-(--color-text) cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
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
                            error={errors.name}
                            onChange={(e) => { setName(e.target.value); clearError('name') }}
                        />

                        <Dropdown
                            label={t('programCategory')}
                            placeholder={t('programCategoryPlaceholder')}
                            options={toOptions(categories)}
                            value={categoryId}
                            error={errors.category}
                            onChange={(value) => { setCategoryId(value); clearError('category') }}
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
                                error={errors.outputDiploma}
                                onChange={(value) => { setOutputDiplomaId(value); clearError('outputDiploma') }}
                            />
                        </div>

                        <Dropdown
                            label={t('university')}
                            placeholder={t('universityPlaceholder')}
                            options={toOptions(universities)}
                            value={universityId}
                            error={errors.university}
                            onChange={(value) => { setUniversityId(value); clearError('university') }}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                            <Input
                                inputDir="ltr"
                                label={t('yearsOfStudy')}
                                value={yearsOfStudy}
                                error={errors.yearsOfStudy}
                                onChange={(e) => { onlyNumbers(e.target.value, setYearsOfStudy); clearError('yearsOfStudy') }}
                            />
                            <Input
                                inputDir="ltr"
                                label={t('monthlySubscription')}
                                value={monthlySubscription}
                                error={errors.monthlySubscription}
                                onChange={(e) => { onlyNumbers(e.target.value, setMonthlySubscription); clearError('monthlySubscription') }}
                            />
                            <Input
                                inputDir="ltr"
                                label={t('maxAge')}
                                value={maxAge}
                                error={errors.maxAge}
                                onChange={(e) => { onlyNumbers(e.target.value, setMaxAge); clearError('maxAge') }}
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

                    <div className="flex flex-col gap-4">
                        <h2 className="font-bold uppercase text-lg">{t('requirements')}</h2>
                        {requirements.map((requirement, index) => {
                            const eligibleDiplomas = requirement.filter
                                ? diplomas.filter(diploma => getCategory(diploma.rank) === requirement.filter)
                                : diplomas
                            return (
                                <div key={requirement.id} className="border-2 border-(--color-text) p-5 relative bg-white mt-3">
                                    <span className="absolute -top-3.5 -start-3.5 bg-[#ccee00] border-2 border-(--color-text) px-3 py-1 text-xs font-bold uppercase shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                                        {`${t('requirement')} ${index + 1}`}
                                    </span>
                                    <button type="button" onClick={() => setRequirements(prev => prev.filter(r => r.id !== requirement.id))}
                                        className="absolute -top-3.5 -end-3.5 bg-red-900 text-white border-2 border-(--color-text) p-1 hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] cursor-pointer">
                                        <LuTrash2 size={16} className="stroke-[2px]" />
                                    </button>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <Dropdown
                                            label={t('diplomaCategory')}
                                            placeholder={t('diplomaCategoryPlaceholder')}
                                            options={getDiplomaCategories(locale)}
                                            value={requirement.filter}
                                            onChange={(value) => updateRequirement(requirement.id, { filter: value as DiplomasCategories, requiredDiplomaId: '' })}
                                        />
                                        <Dropdown
                                            label={t('requiredDiploma')}
                                            placeholder={t('requiredDiplomaPlaceholder')}
                                            options={toOptions(eligibleDiplomas)}
                                            value={requirement.requiredDiplomaId}
                                            error={requirementErrors[requirement.id]?.requiredDiploma}
                                            onChange={(value) => updateRequirement(requirement.id, { requiredDiplomaId: value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <Input
                                            inputDir="ltr"
                                            label={t('minGrade')}
                                            value={requirement.minGrade}
                                            error={requirementErrors[requirement.id]?.minGrade}
                                            onChange={(e) => onlyNumbers(e.target.value, (value) => updateRequirement(requirement.id, { minGrade: value }))}
                                        />
                                        <Input
                                            inputDir="ltr"
                                            label={t('maxYearsSinceGraduation')}
                                            value={requirement.maxYearsSinceGraduation}
                                            onChange={(e) => onlyNumbers(e.target.value, (value) => updateRequirement(requirement.id, { maxYearsSinceGraduation: value }))}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                        <button type="button" onClick={() => setRequirements(prev => [...prev, emptyRequirement()])}
                            className="flex items-center justify-center gap-2 py-2 border-2 border-(--color-text) border-dashed hover:border-solid text-base font-semibold hover:bg-gray-100 cursor-pointer">
                            <LuPlus size={14} className="stroke-[3px]" />
                            {t('addRequirement')}
                        </button>
                    </div>
                </form>

                <div className="p-4 md:p-6 border-t-2 border-(--color-text) flex justify-end gap-4">
                    <button type="button" onClick={handleClose} disabled={isSubmitting}
                        className="px-6 py-2.5 border-2 border-(--color-text) bg-white font-bold text-sm uppercase hover:bg-gray-100 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {t('cancel')}
                    </button>
                    <button type="button" onClick={handleSubmit} disabled={isSubmitting}
                        className="px-6 py-2.5 border-2 border-(--color-text) bg-(--color-text) text-white font-bold text-sm uppercase hover:opacity-90 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSubmitting ? t('saving') : t('save')}
                    </button>
                </div>
            </div>
        </div>
    )
}