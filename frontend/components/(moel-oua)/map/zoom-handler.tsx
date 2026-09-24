"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import { CityGroup } from "./types";
import { DEFAULT_CENTER } from "./data";

interface ZoomHandlerProps {
  selectedCity: string | null;
  cityGroups: CityGroup[];
  onZoomOut: () => void;
}

export function ZoomHandler({ selectedCity, cityGroups, onZoomOut }: ZoomHandlerProps) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    map.whenReady(() => {
      if (selectedCity) {
        const city = cityGroups.find((c) => c.city === selectedCity);
        if (city) {
          map.setView([city.coordinates[1], city.coordinates[0]], 12, { animate: true });
        }
      } else {
        map.setView(DEFAULT_CENTER, 7, { animate: true });
      }
    });
  }, [selectedCity, map, cityGroups]);
  useEffect(()=>{
    if(!map)
        return;
      const handleZoomEnd = ()=>{
         if (map.getZoom() < 9)
          {
            onZoomOut();
          };
      };
      map.on("zoomend", handleZoomEnd);

      return () =>
      {
        map.off("zoomed", handleZoomEnd);
      };
    
  }, [map, onZoomOut]);
  
  return null;
}