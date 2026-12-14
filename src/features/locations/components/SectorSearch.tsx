import { useEffect, useState, type SubmitEvent } from 'react';
import { Glyph } from '../../../shared/ui/Glyph';
import { errorMessage } from '../../../shared/lib/errorMessage';
import { getLocations } from '../api/locationsApi';
import './locations.css';
import type { SearchRequest, Units } from '../model/types';

function loadSectorSuggestions(
  onSuccess: (sectors: string[]) => void,
  onError: (message: string) => void,
): () => void {
  let active = true;

  void getLocations()
    .then((reports) => {
      if (active) onSuccess(reports.map(({ name }) => name));
    })
    .catch((error: unknown) => {
      if (active) onError(errorMessage(error, 'Unable to load sector suggestions.'));
    });

  return () => {
    active = false;
  };
}

function submitSearch(
  event: SubmitEvent<HTMLFormElement>,
  input: string,
  units: Units,
  onSearch: (request: SearchRequest) => void,
) {
  event.preventDefault();
  const query = input.trim();
  if (query) onSearch({ query, units });
}

function SectorOptions({ sectors }: { sectors: string[] }) {
  return (
    <datalist id="sector-options">
      {sectors.map((sector) => (
        <option key={sector} value={sector}>
          {sector}
        </option>
      ))}
    </datalist>
  );
}

export function SectorSearch({ onSearch }: { onSearch: (request: SearchRequest) => void }) {
  const [input, setInput] = useState('Megaton');
  const [units, setUnits] = useState<Units>('metric');
  const [sectors, setSectors] = useState<string[]>([]);
  const [suggestionsError, setSuggestionsError] = useState<string | null>(null);

  useEffect(() => loadSectorSuggestions(setSectors, setSuggestionsError), []);

  return (
    <form className="search" onSubmit={(event) => submitSearch(event, input, units, onSearch)}>
      <label htmlFor="sector-search">FIND A SECTOR</label>
      <div className="search-input">
        <Glyph name="search" />
        <input
          id="sector-search"
          list="sector-options"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="e.g. Megaton"
          required
        />
        <SectorOptions sectors={sectors} />
      </div>
      {suggestionsError && (
        <p role="alert" className="loading error">
          {suggestionsError}
        </p>
      )}
      <div className="search-actions">
        <label className="units-label" htmlFor="units">
          Units
        </label>
        <select
          id="units"
          value={units}
          onChange={(event) => setUnits(event.target.value === 'imperial' ? 'imperial' : 'metric')}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
        <button className="primary" type="submit" disabled={!input.trim()}>
          SEARCH
        </button>
      </div>
    </form>
  );
}
