export type Units = 'metric' | 'imperial';
export type Status = 'idle' | 'loading' | 'success' | 'error';
export type Severity = 'low' | 'moderate' | 'high' | 'critical';
export type ThreatKind = 'raider' | 'creature';

export interface Threat {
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
  weather?: {
    temperature: number;
    weather: string;
    wind: number;
    visibility: number;
    radiation: number;
    contamination: number;
    threats: Threat[];
    fetchedAt: number;
  };
  units: Units;
  status: Status;
  error?: string;
}

export interface Sector {
  id: string;
  name: string;
  region: string;
  code: string;
}

export interface Report extends Sector {
  units: Units;
  temperature: number;
  weather: string;
  wind: number;
  visibility: number;
  radiation: number;
  contamination: number;
  threats: Threat[];
}

export const unitLabels: Record<Units, { temperature: string; wind: string; visibility: string }> =
  {
    metric: { temperature: '°C', wind: 'km/h', visibility: 'km' },
    imperial: { temperature: '°F', wind: 'mph', visibility: 'mi' },
  };

export type SavedAction =
  | { type: 'add'; savedLocation: SavedLocation }
  | { type: 'remove'; id: string }
  | { type: 'refresh'; id: string }
  | { type: 'success'; id: string; report: Report; fetchedAt: number }
  | { type: 'error'; id: string; message: string };
