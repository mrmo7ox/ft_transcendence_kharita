"use client";

import MyMap from "@/components/(moel-oua)/map"; 

export default function MapPage() {
  return (
    <div dir="ltr" className="w-full min-h-screen bg-[var(--color-bg)] flex flex-col font-sans">
      <MyMap />
    </div>
  );
}