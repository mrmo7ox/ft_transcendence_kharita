'use client'

import { useLocale } from  "next-intl"

export type Language = 'en' | 'fr' | 'ar'

export function useLanguage(){
    const locale = useLocale()

    let language: Language
    if(locale === 'ar')
        language = 'ar'
    else if(locale === 'fr')
        language = 'fr'
    else
        language = 'en'

    const dir = language == 'ar' ? 'rtl' : 'ltr'

    return {language , dir}

}