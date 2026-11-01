export interface DiplomasType {
  id: string;
  rank: number;
  name: string;
}

export interface CategoriesType {
  id: string;
  translation_name: string;
}

export interface JobTitleType {
  id: string;
  title: string;
  salary: number;
}

export interface RequirementType {
  min_grade: number;
  required_diploma: string;
}

export interface ProgramType {
  id: string;
  prog_name: string;
  years_of_study: number;
  monthly_subscription: number;
  max_age: number | null;
  has_concours: boolean;
  recognition_morocco: string;
  recognition_abroad: string;
  output_diploma: string;
  uni_name: string;
  uni_desc: string;
  uni_abrv: string;
  uni_type: string;
  uni_image: string | null;
  uni_website: string;
  uni_address: string;
  internat_available: boolean;
  bourse_available: boolean;
  requirements: RequirementType[];
  job_titles: JobTitleType[];
}

export interface CheckType {
  type: string;
  ok: boolean | null;
  actual: number | null;
  required?: number;
  max?: number;
}

export interface PathType {
  checks: CheckType[][];
  concours_count: number;
  eligible: boolean;
  total_years: number;
  programs: ProgramType[];
}

export interface myprops {
  paths: PathType[];
}

export interface errortype {
  data: string;
}
