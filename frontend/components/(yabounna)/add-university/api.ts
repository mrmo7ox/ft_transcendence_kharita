import { City, UniversityType } from "./types"
import { Language } from "./useLanguage"

const API_URL = process.env.NEXT_PUBLIC_YABOUNNA_API_URL || 'http://localhost:5003'

export async function fetchUniversityTypes(): Promise<UniversityType[]> {
    const response = await fetch(`${API_URL}/university-types`)
    const data = await response.json()
    if (!response.ok || !data.success)
        throw new Error(data.message || 'Failed to fetch university types')
    return data.types
}

export async function fetchCities(language: Language): Promise<City[]> {
    const response = await fetch(`${API_URL}/cities?lang=${language}`)
    const data = await response.json()
    if (!response.ok || !data.success)
        throw new Error(data.message || 'Failed to fetch cities')
    return data.cities
}