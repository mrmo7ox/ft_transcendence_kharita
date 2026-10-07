'use client'

import { useEffect } from "react"
import { useLocale, useTranslations } from "next-intl"
import { LuX } from "react-icons/lu"

interface Props {
    onClose: () => void
}

export default function AddProgramModal({ onClose }: Props) {
    const t = useTranslations('dashboard.programsDashboardTab')
    const locale = useLocale()
    const dir = locale === 'ar' ? 'rtl' : 'ltr'

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape')
                onClose()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [onClose])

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