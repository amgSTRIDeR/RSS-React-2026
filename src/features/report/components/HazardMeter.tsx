import { Glyph } from '../../../shared/ui/Glyph';
import type { GlyphName } from '../../../shared/ui/Glyph';
import type { Severity } from '../../locations/model/types';

interface HazardMeterProps {
  name: string;
  value: number;
  icon: GlyphName;
  unit: string;
}

function severityFor(value: number): Severity {
  if (value >= 75) return 'critical';
  if (value >= 45) return 'high';
  if (value >= 15) return 'moderate';
  return 'low';
}

export function HazardMeter({ name, value, icon, unit }: HazardMeterProps) {
  return (
    <div className={`meter ${severityFor(value)}`}>
      <div className="meter-heading">
        <Glyph name={icon} />
        <span>{name}</span>
        <strong>
          {value} <small>{unit}</small>
        </strong>
      </div>
      <meter className="meter-track" aria-label={name} min={0} max={100} value={value} />
    </div>
  );
}
