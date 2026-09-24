"use client";

import { useState, useMemo, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { CityGroup } from "./types";
import { schools, DEFAULT_CENTER, MOROCCO_BOUNDS_LEAFLET } from "./data";
import { createCityIcon, createSchoolIcon } from "./icons";
import { ZoomHandler } from "./zoom-handler";
import { useTranslations, useLocale } from 'next-intl';

export default function MapView() {
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [maskData, setMaskData] = useState<unknown>(null);
  const [borderData, setBorderData] = useState<unknown>(null);

  useEffect(() => {
    fetch("/morocco-mask.geojson")
      .then((res) => res.json())
      .then((data) => setMaskData(data))
      .catch(console.error);

    fetch("/morocco-full.geojson")
      .then((res) => res.json())
      .then((data) => setBorderData(data))
      .catch(console.error);
  }, []);

  const cityGroups = useMemo(() => {
    const groups: Record<string, CityGroup> = {};
    schools.forEach((s) => {
      if (!groups[s.city]) {
        groups[s.city] = {
          city: s.city,
          count: 0,
          coordinates: s.coordinates,
          color: s.color,
          schools: [],
        };
      }
      groups[s.city].count += 1;
      groups[s.city].schools.push(s);
    });
    return Object.values(groups);
  }, []);

  const t = useTranslations('map');
  
  const locale = useLocale();
  const isArabic = locale?.startsWith('ar');
  const dir = isArabic ? 'rtl' : 'ltr';
  const desktopPosition = isArabic ? 'sm:right-4 sm:left-auto' : 'sm:left-4 sm:right-auto';
  return (
    <div className="relative w-full h-[calc(100vh-80px)] overflow-hidden">
      
      <div 
        className={`boxeffect absolute bottom-10 left-0 z-[1000] flex w-full px-4 sm:bottom-auto sm:top-[50%] sm:-translate-y-1/2 sm:w-auto sm:px-0 ${desktopPosition} pointer-events-none`}
      >
        <div className="flex flex-row sm:flex-col flex-wrap justify-center sm:justify-start gap-2 bg-white/90 p-3 rounded-xl shadow-lg backdrop-blur-md w-full sm:w-auto pointer-events-auto">
          
          <button
            onClick={() => setSelectedCity(null)}
            className="px-3 py-1.5 rounded-lg bg-red-400 text-black font-bold text-xs uppercase cursor-pointer border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
          >
            {t('reset-map')}
          </button>
          
          {cityGroups.map((group) => (
            <button
              key={group.city}
              onClick={() => setSelectedCity(group.city)}
              className={`px-3 py-1.5 rounded-lg font-bold text-xs uppercase cursor-pointer border-2 border-black transition-all ${
                selectedCity === group.city 
                  ? "bg-black text-white shadow-none translate-x-[2px] translate-y-[2px]" 
                  : "bg-white text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              }`}
            >
              {group.city} ({group.count})
            </button>
          ))}
        </div>
      </div>

      <div className="absolute inset-0 z-0">
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={7}
          minZoom={7}
          maxZoom={18}
          zoomControl={false}
          attributionControl={false}
          maxBounds={MOROCCO_BOUNDS_LEAFLET}
          maxBoundsViscosity={1.0}
          className="w-full h-full bg-[#f4f1ea]"
        >
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />  

          {maskData && (
            <GeoJSON
              data={maskData as GeoJSON.GeoJsonObject}
              style={{
                fillColor: "#f4f1ea",
                fillOpacity: 0.72,
                stroke: false,
              }}
            />
          )}

          {borderData && (
            <GeoJSON
              data={borderData as GeoJSON.GeoJsonObject}
              style={{
                fillColor: "transparent",
                fillOpacity: 0,
                color: "#18181b",
                weight: 1.8,
                opacity: 0.75,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          )}

          <ZoomHandler 
            selectedCity={selectedCity} 
            cityGroups={cityGroups} 
            onZoomOut={() => setSelectedCity(null)}
          />
          
          <ZoomControl position="bottomright" />
          
          {!selectedCity ? (
            cityGroups.map((group) => (
              <Marker
                key={group.city}
                position={[group.coordinates[1], group.coordinates[0]]}
                icon={createCityIcon(group)}
                eventHandlers={{ click: () => setSelectedCity(group.city) }}
              />
            ))
          ) : (
            schools
              .filter((school) => school.city === selectedCity)
              .map((school) => (
                <Marker
                  key={school.id}
                  position={[school.coordinates[1], school.coordinates[0]]}
                  icon={createSchoolIcon(school)}
                >
                  <Popup>
                    <div className="p-1 text-black">
                      <h4 className="font-bold text-sm m-0">{school.name}</h4>
                      <p className="text-xs text-gray-600 m-0">{school.category}</p>
                    </div>
                  </Popup>
                </Marker>
              ))
          )}
        </MapContainer>
      </div>
    </div>
  );
}