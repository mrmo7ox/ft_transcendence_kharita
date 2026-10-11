import MyMap from "@/components/(moel-oua)/map";
import AddUniversityButton from "@/components/(yabounna)/add_university/AddUniversityButton";
import AddProgramButton from "@/components/(yabounna)/add_program/AddProgramButton";

export default function UniversitiesPage() {
  return (
    <div dir="ltr" className="w-full flex-1 flex flex-col bg-[var(--color-bg)] font-sans">
      <MyMap />
      <AddUniversityButton/>
      <AddProgramButton/>
    </div>
  );
}
