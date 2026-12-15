import { describe, expect, it } from 'vitest';
import { toSavedLocation } from './savedReducer';
import { makeReport } from '../../test/fixtures';

describe('toSavedLocation', () => {
  it('maps a report to a saved location with the supplied timestamp', () => {
    const report = makeReport();

    const result = toSavedLocation(report, 1000);

    expect(result).toEqual({
      id: 'megaton',
      name: 'Megaton',
      region: 'Capital Wasteland',
      code: 'CW-01',
      units: 'metric',
      status: 'success',
      weather: {
        temperature: 32,
        weather: 'Dust storm',
        wind: 28,
        visibility: 5,
        radiation: 18,
        contamination: 37,
        threats: report.threats,
        fetchedAt: 1000,
      },
    });
  });
});
