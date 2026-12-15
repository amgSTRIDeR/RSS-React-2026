import { unitLabels, type SavedLocation } from '../model/types';

interface Props {
  weather: NonNullable<SavedLocation['weather']>;
  units: SavedLocation['units'];
}

export function SavedSectorWeather({ weather, units }: Props) {
  const fetchedAt = new Date(weather.fetchedAt);

  return (
    <>
      <div className="saved-sector-weather">
        <strong>
          {weather.temperature}
          {unitLabels[units].temperature}
        </strong>
        <span>{weather.weather}</span>
      </div>

      <div className="saved-sector-updated">
        Last updated:{' '}
        <time dateTime={fetchedAt.toISOString()}>{fetchedAt.toLocaleTimeString()}</time>
      </div>
    </>
  );
}
