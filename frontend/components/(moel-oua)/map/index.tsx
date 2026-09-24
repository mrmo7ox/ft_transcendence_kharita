"use client";

import dynamic from "next/dynamic";
import { useTranslations, useLocale } from 'next-intl'; // <-- Add useLocale here
import { MapViewProps } from "./types";
import { Card } from "@/components/(moel-oua)/ui/card";

const MapLoading = () => {
  const t = useTranslations('map');
  
  return (
    <Card className="relative overflow-hidden flex items-center justify-center h-[100vh] w-full">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-black border-t-[#ccee00] rounded-full animate-spin"></div>
        <p className="font-black text-sm uppercase">{t('loading')}</p>
      </div>
    </Card>
  );
};

const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
  loading: () => <MapLoading />,
});

export function MyMap(props: MapViewProps) {
  const locale = useLocale();
  
  return <MapView {...props} locale={locale} />; 
}

export default MyMap;