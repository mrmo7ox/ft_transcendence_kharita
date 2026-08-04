'use client'
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"
import { useRouter, useSearchParams, usePathname } from "next/navigation"
import { LuUniversity, LuGraduationCap, LuUser } from "react-icons/lu"
import UniversitiesTab from "@/components/dashboard/UniversityDashboard"

type sidebar_keys = 'universities' | 'programs' | 'users'

const sidebar_tabs = [
    {
        key: 'universities',
        icon: LuUniversity,
    },
    {
        key: 'programs',
        icon: LuGraduationCap,
    },
    {
        key: 'users',
        icon: LuUser,
    }
]

const valid_tabs: sidebar_keys[] = ['universities', 'programs', 'users']

const Page = () => {
    const t = useTranslations('dashboard')
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()
    const tabFromUrl = searchParams.get('tab') as sidebar_keys | null
    const initialTab = valid_tabs.includes(tabFromUrl as sidebar_keys) ? (tabFromUrl as sidebar_keys) : 'universities'
    const [selectedTab, setSelectedTab] = useState<sidebar_keys>(initialTab)

    useEffect(() => {
        const current = searchParams.get('tab')
        if (current !== selectedTab) 
        {
            const params = new URLSearchParams(searchParams.toString())
            params.set('tab', selectedTab)
            router.replace(`${pathname}?${params.toString()}`)
        }
    }, [selectedTab])

	return (
		<div className="squared-bg min-h-screen flex">
			<div className="hidden w-[15%] min-w-55 h-screen sticky top-0 border-r-2 border-(--color-text) bg-(--color-surface) md:flex flex-col">
				<nav className="flex-1 p-3 flex flex-col gap-2">
					{sidebar_tabs.map(({key, icon: Icon}) => {
						const isActive = selectedTab === key
						return (
							<button key={key} onClick={() => setSelectedTab(key as sidebar_keys)}
								className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-2 font-semibold uppercase text-sm tracking-wide transition-all duration-150 ${isActive ? 'border-(--color-text) bg-(--color-accent-soft) shadow-[3px_3px_0_0_rgba(0,0,0,0.15)] -translate-y-0.5' : 'border-transparent hover:border-(--color-text) hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_rgba(0,0,0,0.15)]'}`}
							>
								<Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
								<span>{t(`navbar.${key}`)}</span>
							</button>
						)
					})}
				</nav>
			</div>
			<div className="w-full md:w-[85%] min-h-screen">
				<div className="p-6">
					{selectedTab === 'universities' && (
                        <UniversitiesTab />
                    )}
				</div>
			</div>
		</div>
	)
}

export default Page