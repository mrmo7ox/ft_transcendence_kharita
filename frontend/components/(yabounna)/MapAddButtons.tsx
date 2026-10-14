import { Suspense } from "react"
import AddUniversityButton from "./add_university/AddUniversityButton"
import AddProgramButton from "./add_program/AddProgramButton"

export default function MapAddButtons() {
    return (
        <div className="absolute z-[1001] right-[10px] top-[10px] flex flex-col gap-2 sm:top-auto sm:bottom-[86px]">
            <Suspense fallback={null}>
                <AddProgramButton />
                <AddUniversityButton />
            </Suspense>
        </div>
    )
}