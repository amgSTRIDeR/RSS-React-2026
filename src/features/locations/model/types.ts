export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';
export type Severity = 'low' | 'moderate' | 'high' | 'critical';
export type ThreatKind = 'raider' | 'creature';

interface Threat {
  name: string;
  detail: string;
  severity: Severity;
  kind: ThreatKind;
}

export interface SearchRequest {
  query: string;
  units: Units;
}

export interface SavedLocation {
  id: string;
  name: string;
  region: string;
  code: string;
  temperature: number;
  weather: string;
  wind: number;
  visibility: number;
  radiation: number;
  contamination: number;
  threats: Threat[];
  units: Units;
  status: Status;
  error?: string;
}
