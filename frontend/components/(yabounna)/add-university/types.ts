import { Language } from "./useLanguage"

export type UniversityType = string

export interface City {
    id: string
    name: Partial<Record<Language, string>>
}

export interface GeneralInfo {
    name: string
    abbreviation: string
    type: UniversityType
    description: string
    internatAvailable: boolean
    bourseAvailable: boolean
}

export const emptyGeneralInfo: GeneralInfo = {
    name: '',
    abbreviation: '',
    type: '',
    description: '',
    internatAvailable: false,
    bourseAvailable: false,
}

export interface Campus {
    key: string           
    cityId: string        
    googleMapLink: string
    website: string
    image: File | null
}

export const newCampus = (): Campus => ({
    key: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    cityId: '',
    googleMapLink: '',
    website: '',
    image: null,
})