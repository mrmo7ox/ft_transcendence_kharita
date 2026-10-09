'use client'

import { useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTranslations } from "next-intl"
import { LuPlus } from "react-icons/lu"
import AddProgramModal from "./AddProgramModal"

export default function AddProgramButton() {
    const t = useTranslations('dashboard.programsDashboardTab')
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const openFromLink = searchParams.get('add') === 'program'
    const [isOpen, setIsOpen] = useState(openFromLink)

    useEffect(() => {
        if (openFromLink) setIsOpen(true)
    }, [openFromLink])

    const handleClose = () => {
        setIsOpen(false)
        if (openFromLink) router.replace(pathname, { scroll: false })
    }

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

            {isOpen && <AddProgramModal onClose={handleClose} />}
        </>
    )
}