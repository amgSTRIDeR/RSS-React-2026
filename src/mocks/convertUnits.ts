import type { Report, Units } from '../features/locations/model/types';

const round = (value: number) => Math.round(value * 10) / 10;

export function inUnits(report: Report, units: Units): Report {
  if (units === 'metric') return report;
  return {
    ...report,
    units,
    temperature: round((report.temperature * 9) / 5 + 32),
    wind: round(report.wind / 1.609344),
    visibility: round(report.visibility / 1.609344),
  };
}
