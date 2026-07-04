export const API_BASE = "http://127.0.0.1:8000/api";

export interface KPIStats {
  total_accidents: number;
  avg_severity: number;
  avg_daily_accidents: number;
  most_dangerous_weather: string;
  most_dangerous_time: string;
  highest_state: string;
}

export interface SeverityDistribution {
  severity: number;
  count: number;
}

export interface WeekdayDistribution {
  weekday: string;
  count: number;
}

export interface MonthDistribution {
  month: string;
  count: number;
}

export interface HourDistribution {
  hour: number;
  count: number;
}

export interface MonthlyTrendPoint {
  date: string;
  count: number;
}

export interface StateDistribution {
  state: string;
  count: number;
}

export interface CityDistribution {
  city: string;
  count: number;
}

export interface WeatherDistribution {
  weather: string;
  count: number;
  avg_severity: number;
}

export interface RoadConditionDistribution {
  condition: string;
  count: number;
  pct: number;
}

export interface DangerousRoadDistribution {
  street: string;
  count: number;
}

export interface CorrelationPoint {
  x: string;
  y: string;
  value: number;
}

export interface BinnedSeverityPoint {
  bin: string;
  count: number;
  avg_severity: number;
}

export interface ChartsData {
  severity_distribution?: SeverityDistribution[];
  accidents_by_weekday?: WeekdayDistribution[];
  accidents_by_month?: MonthDistribution[];
  accidents_by_hour?: HourDistribution[];
  monthly_trend?: MonthlyTrendPoint[];
  accidents_by_state?: StateDistribution[];
  accidents_by_city?: CityDistribution[];
  accidents_by_weather?: WeatherDistribution[];
  road_conditions?: RoadConditionDistribution[];
  dangerous_roads?: DangerousRoadDistribution[];
  correlation_matrix?: CorrelationPoint[];
  temperature_vs_severity?: BinnedSeverityPoint[];
  visibility_vs_severity?: BinnedSeverityPoint[];
}

export interface StatsResponse {
  kpis: KPIStats;
  charts: ChartsData;
}

export interface AccidentMarker {
  id: string;
  severity: number;
  lat: number;
  lng: number;
  desc: string;
  street: string;
  city: string;
  state: string;
  weather: string;
  time: string;
  temp: number | null;
  visibility: number | null;
}

export interface AccidentsResponse {
  total_found: number;
  markers: AccidentMarker[];
}

export interface ModelClassReport {
  precision: number;
  recall: number;
  f1_score: number;
  support: number;
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  class_reports: Record<string, ModelClassReport>;
  feature_importances: FeatureImportance[];
}

export type ModelsInfoResponse = Record<string, ModelMetrics>;

export interface PredictionRequest {
  model: string;
  Start_Lat: number;
  Start_Lng: number;
  Temperature: number;
  Humidity: number;
  Pressure: number;
  Visibility: number;
  Wind_Speed: number;
  Precipitation: number;
  Hour: number;
  Month: number;
  DayOfWeek: number;
  Weather_Condition: string;
  Sunrise_Sunset: string;
  Junction: boolean;
  Crossing: boolean;
  Traffic_Signal: boolean;
  Stop: boolean;
  Station: boolean;
  Railway: boolean;
  Amenity: boolean;
}

export interface PredictionResponse {
  success: boolean;
  predicted_severity: number;
  model_used: string;
}

export interface FilterState {
  state: string;
  city: string;
  weather: string;
  severity: string;
  start_date: string;
  end_date: string;
  time_of_day: string;
  road_condition: string;
}

export const INITIAL_FILTERS: FilterState = {
  state: "All",
  city: "All",
  weather: "All",
  severity: "All",
  start_date: "",
  end_date: "",
  time_of_day: "All",
  road_condition: "All"
};

// Build query string from filter state
export function buildQueryString(filters: FilterState): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== "" && value !== "All") {
      params.append(key, value);
    }
  });
  const str = params.toString();
  return str ? `?${str}` : "";
}
