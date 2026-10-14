'use client'

import { useEffect, useRef, useState } from "react"
import { useLocale, useTranslations } from "next-intl"
import { LuCheck, LuPlus, LuTrash, LuX } from "react-icons/lu"
import { toast } from "sonner"
import Input from "@/components/input"
import Dropdown from "@/components/dropdown"
import { useAuth } from "@/app/(zguellou)/providers/AuthProvider"
import {
    Campus, City, Languages, isValidGoogleMapsLink, isValidImage, isValidUrl,
} from "@/components/(ctoujana)/dashboard/UniversityDashboard"

const API_URL = process.env.NEXT_PUBLIC_YABOUNNA_API_URL
const DASHBOARD_API_URL = process.env.NEXT_PUBLIC_DASHBOARD_API_URL

interface Props {
    onClose: () => void
}

interface Coordinates {
    latitude: string
    longitude: string
}

const emptyCampus = (): Campus => ({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    city: "",
    image: null,
    imageName: "",
    googleMapLink: "",
    website: "",
    cityError: null,
    googleMapLinkError: null,
    websiteError: null,
    imageError: null,
})

export default function AddUniversityModal({ onClose }: Props) {
    const t = useTranslations('addUniversity')
    const tDashboard = useTranslations('dashboard')
    const locale = useLocale() as Languages
    const { getAccessToken } = useAuth()
    const dir = locale === 'ar' ? 'rtl' : 'ltr'
    const formRef = useRef<HTMLFormElement | null>(null)

    const [name, setName] = useState('')
    const [abbreviation, setAbbreviation] = useState('')
    const [type, setType] = useState('')
    const [description, setDescription] = useState('')
    const [internat, setInternat] = useState(false)
    const [bourse, setBourse] = useState(false)

    const [nameError, setNameError] = useState<string | null>(null)
    const [abbreviationError, setAbbreviationError] = useState<string | null>(null)
    const [typeError, setTypeError] = useState<string | null>(null)
    const [descriptionError, setDescriptionError] = useState<string | null>(null)

    const [cities, setCities] = useState<City[]>([])
    const [campuses, setCampuses] = useState<Campus[]>([emptyCampus()])
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        const loadCities = async () => {
            try {
                const response = await fetch(`${DASHBOARD_API_URL}/cities`)
                const data = await response.json()
                if (!data.success) {
                    toast.error(t('errors.citiesLoad'))
                    return
                }
                setCities(data.cities)
            }
            catch {
                toast.error(t('errors.citiesLoad'))
            }
        }
        loadCities()
    }, [t])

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

    useEffect(() => {
        formRef.current?.scrollTo({ top: formRef.current.scrollHeight, behavior: 'smooth' })
    }, [campuses.length])

    const updateCampus = (id: string, changes: Partial<Campus>) => {
        setCampuses(prev => prev.map(campus => campus.id === id ? { ...campus, ...changes } : campus))
    }

    const handleAddCampus = () => {
        setCampuses(prev => [...prev, emptyCampus()])
    }

    const handleRemoveCampus = (id: string) => {
        if (campuses.length > 1)
            setCampuses(prev => prev.filter(campus => campus.id !== id))
    }

    const handleCampusImage = async (id: string, file: File | null) => {
        if (!file) {
            updateCampus(id, { image: null, imageName: "", imageError: null })
            return
        }
        const error = await isValidImage(tDashboard, file)
        updateCampus(id, { image: error ? null : file, imageName: error ? "" : file.name, imageError: error })
    }

    const validateForm = () => {
        let hasError = false

        if (!name.trim()) {
            setNameError(tDashboard('universities.universityNameError'))
            hasError = true
        }
        if (!abbreviation.trim()) {
            setAbbreviationError(tDashboard('universities.universityAbbreviationError'))
            hasError = true
        }
        if (!type) {
            setTypeError(tDashboard('universities.universityTypeError'))
            hasError = true
        }
        if (!description.trim()) {
            setDescriptionError(tDashboard('universities.universityDescriptionError'))
            hasError = true
        }

        const seenCities = new Set<string>()
        const checkedCampuses = campuses.map(campus => {
            const checked: Campus = { ...campus, cityError: null, googleMapLinkError: null, websiteError: null }

            if (!campus.city)
                checked.cityError = tDashboard('universities.universityCityError')
            else if (seenCities.has(campus.city))
                checked.cityError = t('errors.duplicateCity')
            seenCities.add(campus.city)

            if (!campus.googleMapLink.trim())
                checked.googleMapLinkError = tDashboard('universities.universityGoogleMapLinkError')
            else if (!isValidGoogleMapsLink(campus.googleMapLink.trim()))
                checked.googleMapLinkError = tDashboard('universities.universityGoogleMapLinkErrorRegex')

            if (!campus.website.trim())
                checked.websiteError = tDashboard('universities.universityWebsiteError')
            else if (!isValidUrl(campus.website.trim()))
                checked.websiteError = tDashboard('universities.universityWebsiteErrorRegex')

            if (!campus.image && !campus.imageError)
                checked.imageError = tDashboard('universities.universityImageError')

            if (checked.cityError || checked.googleMapLinkError || checked.websiteError || checked.imageError)
                hasError = true
            return checked
        })
        setCampuses(checkedCampuses)

        return !hasError
    }

    const resolveCoordinates = async (url: string): Promise<Coordinates | { error: string }> => {
        try {
            const response = await fetch(`${DASHBOARD_API_URL}/resolve-link?url=${encodeURIComponent(url)}&lang=${locale}`)
            const data = await response.json()
            if (data.success)
                return { latitude: String(data.latitude), longitude: String(data.longitude) }
            return { error: data.message }
        }
        catch {
            return { error: tDashboard('universities.branches.googleMapsUnableToResolve') }
        }
    }

    const handleSubmit = async () => {
        if (!validateForm())
            return

        setIsSubmitting(true)
        try {
            const coordinates: Coordinates[] = []
            for (const campus of campuses) {
                const result = await resolveCoordinates(campus.googleMapLink.trim())
                if ('error' in result) {
                    updateCampus(campus.id, { googleMapLinkError: result.error })
                    toast.error(result.error)
                    return
                }
                coordinates.push(result)
            }

            const formData = new FormData()
            formData.append('name', name.trim())
            formData.append('abbreviation', abbreviation.trim())
            formData.append('type', type)
            formData.append('description', description.trim())
            formData.append('internatAvailable', String(internat))
            formData.append('bourseAvailable', String(bourse))
            formData.append('campuses', JSON.stringify(campuses.map((campus, index) => ({
                city: campus.city,
                website: campus.website.trim(),
                latitude: coordinates[index].latitude,
                longitude: coordinates[index].longitude,
            }))))
            campuses.forEach((campus, index) => {
                if (campus.image)
                    formData.append(`image_${index}`, campus.image)
            })

            const token = getAccessToken()
            const universityResponse = await fetch(`${API_URL}/universities?lang=${locale}`, {
                method: 'POST',
                headers: token ? { Authorization: `Bearer ${token}` } : {},
                body: formData,
            })
            const universityData = await universityResponse.json()
            if (!universityData.success) {
                toast.error(universityData.message)
                return
            }

            toast.success(universityData.message)
            onClose()
        }
        catch {
            toast.error(tDashboard('universities.addUniFetchError'))
        }
        finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div onClick={handleClose} className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1002] p-4">
            <div
                dir={dir}
                onClick={(e) => e.stopPropagation()}
                className="bg-white border-2 border-(--color-text) w-full max-w-xl md:max-w-3xl max-h-[90vh] flex flex-col shadow-[8px_8px_0_0_rgba(0,0,0,0.15)]">

                <div className="flex items-center justify-between p-4 md:p-6 border-b-2 border-(--color-text)">
                    <h1 className="text-base md:text-xl font-bold uppercase tracking-wide text-(--color-text)">
                        {t('title')}
                    </h1>
                    <button type="button" onClick={handleClose} disabled={isSubmitting}
                        className="p-1 border-2 border-transparent hover:border-(--color-text) cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                        <LuX size={24} className="stroke-[3px]" />
                    </button>
                </div>

                <form ref={formRef} onSubmit={(e) => e.preventDefault()} className="overflow-y-auto p-4 md:p-6 flex flex-col gap-8">
                    <div className="flex flex-col gap-5 p-5 border-2 border-(--color-text) bg-gray-50/50">
                        <h2 className="font-bold uppercase text-lg border-b-2 border-(--color-text) pb-2 mb-2">
                            {t('generalInfo')}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <Input
                                label={t('name')}
                                placeholder={t('namePlaceholder')}
                                value={name}
                                error={nameError}
                                onChange={(e) => { setName(e.target.value); setNameError(null) }}
                            />
                            <Input
                                label={t('abbreviation')}
                                placeholder={t('abbreviationPlaceholder')}
                                value={abbreviation}
                                error={abbreviationError}
                                inputDir="ltr"
                                onChange={(e) => { setAbbreviation(e.target.value.toUpperCase()); setAbbreviationError(null) }}
                            />
                            <Dropdown
                                label={t('type')}
                                placeholder={t('typePlaceholder')}
                                options={[
                                    { label: t('typePublic'), value: 'PUBLIC' },
                                    { label: t('typeSemiPublic'), value: 'SEMI_PUBLIC' },
                                    { label: t('typePrivate'), value: 'PRIVATE' },
                                ]}
                                value={type}
                                error={typeError}
                                onChange={(value) => { setType(value); setTypeError(null) }}
                            />
                        </div>

                        <Input
                            multiline
                            label={t('description')}
                            placeholder={t('descriptionPlaceholder')}
                            value={description}
                            error={descriptionError}
                            onChange={(e) => { setDescription(e.target.value); setDescriptionError(null) }}
                        />

                        <div className="flex flex-col sm:flex-row gap-6 mt-2 pt-4 border-t-2 border-(--color-text)/20">
                            <Checkbox checked={internat} label={t('dormAvailable')} onToggle={() => setInternat(!internat)} />
                            <Checkbox checked={bourse} label={t('scholarshipAvailable')} onToggle={() => setBourse(!bourse)} />
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <h2 className="font-bold uppercase text-lg">{t('campuses')}</h2>

                        {campuses.map((campus, index) => (
                            <div key={campus.id} className="border-2 border-(--color-text) p-5 relative bg-white mt-3">
                                <span className="absolute -top-3.5 -start-3.5 bg-[#ccee00] border-2 border-(--color-text) px-3 py-1 text-xs font-bold uppercase shadow-[2px_2px_0_0_rgba(0,0,0,1)]">
                                    {t('campus', { number: index + 1 })}
                                </span>

                                {campuses.length > 1 && (
                                    <button type="button" onClick={() => handleRemoveCampus(campus.id)} disabled={isSubmitting}
                                        className="absolute -top-3.5 -end-3.5 bg-red-900 text-white border-2 border-(--color-text) p-1 hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] z-10 cursor-pointer">
                                        <LuTrash size={16} />
                                    </button>
                                )}

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                                    <Dropdown
                                        label={t('city')}
                                        placeholder={t('selectCity')}
                                        options={cities.map(city => city.name[locale]).filter(Boolean)}
                                        value={campus.city}
                                        maxVisible={5}
                                        error={campus.cityError}
                                        onChange={(city) => updateCampus(campus.id, { city, cityError: null })}
                                    />
                                    <Input
                                        label={t('googleMaps')}
                                        placeholder="https://maps.app.goo.gl/..."
                                        inputDir="ltr"
                                        value={campus.googleMapLink}
                                        error={campus.googleMapLinkError}
                                        onChange={(e) => updateCampus(campus.id, { googleMapLink: e.target.value, googleMapLinkError: null })}
                                    />
                                    <Input
                                        type="url"
                                        label={t('website')}
                                        placeholder="https://"
                                        inputDir="ltr"
                                        value={campus.website}
                                        error={campus.websiteError}
                                        onChange={(e) => updateCampus(campus.id, { website: e.target.value, websiteError: null })}
                                    />

                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-bold uppercase tracking-wide text-(--color-text)">
                                            {t('campusImage')}
                                        </span>
                                        <div className={`flex items-center gap-4 w-full border-2 p-1 bg-white text-sm font-semibold ${campus.imageError ? 'border-red-600 bg-red-50' : 'border-(--color-text)'}`}>
                                            <label htmlFor={`campus-image-${campus.id}`}
                                                className="py-1.5 px-3 border-2 border-(--color-text) bg-gray-100 text-(--color-text) font-bold uppercase text-xs cursor-pointer hover:bg-(--color-text) hover:text-white">
                                                {t('chooseFile')}
                                            </label>
                                            <span className="text-gray-500 truncate">
                                                {campus.imageName || t('noFileChosen')}
                                            </span>
                                        </div>
                                        <input
                                            id={`campus-image-${campus.id}`}
                                            type="file"
                                            accept="image/jpeg,image/png"
                                            className="hidden"
                                            onChange={(e) => handleCampusImage(campus.id, e.target.files?.[0] ?? null)}
                                        />
                                        {campus.imageError && (
                                            <span className="text-xs text-red-700 font-semibold">{campus.imageError}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button type="button" onClick={handleAddCampus} disabled={isSubmitting}
                            className="flex items-center justify-center gap-2 w-full py-3 mt-2 border-2 border-dashed border-(--color-text) font-bold text-sm uppercase tracking-wide hover:bg-gray-50 hover:border-solid text-(--color-text) cursor-pointer">
                            <LuPlus size={18} className="stroke-[3px]" />
                            {t('addCampus')}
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

function Checkbox({ checked, label, onToggle }: { checked: boolean, label: string, onToggle: () => void }) {
    return (
        <div onClick={onToggle} className="flex items-center gap-3 cursor-pointer select-none">
            <div className={`w-5 h-5 border-2 border-(--color-text) flex items-center justify-center ${checked ? 'bg-[#ccee00]' : 'bg-white'}`}>
                {checked && <LuCheck size={14} className="stroke-[3px] text-black" />}
            </div>
            <p className="text-sm font-semibold uppercase">{label}</p>
        </div>
    )
}