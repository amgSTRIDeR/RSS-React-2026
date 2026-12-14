import type { Report, SavedLocation } from '../model/types';
import { SavedSectorWeather } from './SavedSectorWeather';
import { SavedSectorStatus } from './SavedSectorStatus';
import { SavedSectorActions } from './SavedSectorActions';
import { useRefreshLocation } from './useRefreshLocation';

interface Props {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefresh: (id: string) => void;
  onSuccess: (id: string, report: Report) => void;
  onError: (id: string, message: string) => void;
}

export function SavedSectorRow({ location, onRemove, onRefresh, onSuccess, onError }: Props) {
  useRefreshLocation(location, onSuccess, onError);

  const { name, code, region, units, weather, status, error } = location;

  return (
    <li className="saved-entry">
      <div className="sector-row">
        <div className="saved-sector-info">
          <span className="sector-code">
            {code} · {units.toUpperCase()}
          </span>
          <h4 className="saved-sector-name">{name}</h4>
          <span className="saved-sector-region">{region}</span>

          {weather && <SavedSectorWeather weather={weather} units={units} />}

          <SavedSectorStatus status={status} error={error} />
        </div>

        <SavedSectorActions location={location} onRefresh={onRefresh} onRemove={onRemove} />
      </div>
    </li>
  );
}
