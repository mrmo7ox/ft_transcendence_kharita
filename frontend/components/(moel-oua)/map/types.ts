export interface School {
  id: string;
  name: string;
  abrv: string;
  type: string;
  city: string;
  address: string | null;
  latitude: number;
  longitude: number;
}

export interface CityGroup {
  city: string;
  center: [number, number];
  schools: School[];
}
