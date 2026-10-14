import MyMap from "@/components/(moel-oua)/map";
import MapAddButtons from "@/components/(yabounna)/MapAddButtons";
import Footer from "@/components/footer";

export default function UniversitiesPage() {
  return (
    <div dir="ltr" className="w-full flex-1 flex flex-col bg-[var(--color-bg)] font-sans">
      <div className="relative flex-1 flex flex-col">
        <MyMap />
        <MapAddButtons />
      </div>
    </div>
  );
}