'use client'

import { useState } from "react"
import { useTranslations } from "next-intl"
import { LuPlus } from "react-icons/lu"
import AddProgramModal from "./AddProgramModal"

export default function AddProgramButton() {
    const t = useTranslations('dashboard.programsDashboardTab')
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                aria-label={t('addNewProgramTitle')}
                className="group absolute bottom-[124px] right-[10px] z-[1001] w-[34px] h-[34px] flex items-center justify-center border-2 border-(--color-text) bg-(--color-accent-soft) text-black cursor-pointer hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)]">
                <LuPlus size={20} className="stroke-[3px]" />
                <span className="pointer-events-none absolute right-full mr-2 whitespace-nowrap border-2 border-(--color-text) bg-white px-3 py-1.5 text-xs font-bold uppercase text-black opacity-0 transition-opacity group-hover:opacity-100">
                    {t('addNewProgramTitle')}
                </span>
            </button>

            {isOpen && <AddProgramModal onClose={() => setIsOpen(false)} />}
        </>
    )
}