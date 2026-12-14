import { Glyph } from '../../../shared/ui/Glyph';
import type { GlyphName } from '../../../shared/ui/Glyph';
import { unitLabels, type Report } from '../../locations/model/types';

function weatherGlyph(weather: string): GlyphName {
  const condition = weather.toLowerCase();
  if (condition.includes('radiation')) return 'rad';
  if (condition.includes('rain')) return 'drop';
  if (condition.includes('dust')) return 'wind';
  return 'sun';
}

export function WeatherConditions({ report }: { report: Report }) {
  const labels = unitLabels[report.units];
  return (
    <>
      <div className="weather">
        <Glyph name={weatherGlyph(report.weather)} />
        <div>
          <strong>
            {report.temperature}
            {labels.temperature}
          </strong>
          <p>{report.weather}</p>
        </div>
      </div>
      <div className="weather-details">
        <div>
          <Glyph name="wind" />
          <span>Wind</span>
          <b>
            {report.wind} {labels.wind}
          </b>
        </div>
        <div>
          <Glyph name="eye" />
          <span>Visibility</span>
          <b>
            {report.visibility} {labels.visibility}
          </b>
        </div>
      </div>
    </>
  );
}
