import MyMap from "@/components/(moel-oua)/map";
import AddUniversityButton from "@/components/(yabounna)/add-university/AddUniversityButton";

export default function UniversitiesPage() {
  return (
    <div dir="ltr" className="w-full flex-1 flex flex-col bg-[var(--color-bg)] font-sans">
      <MyMap />
      <AddUniversityButton/>
    </div>
  );
}
