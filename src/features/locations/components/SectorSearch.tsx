import { useState, type SubmitEvent } from 'react';
import { Glyph } from '../../../shared/ui/Glyph';
import './locations.css';
import type { SearchRequest, Units } from '../model/types';

export function SectorSearch({ onSearch }: { onSearch: (request: SearchRequest) => void }) {
  const [input, setInput] = useState('Megaton');
  const [units, setUnits] = useState<Units>('metric');

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = input.trim();
    if (query) onSearch({ query, units });
  }

  return (
    <form className="search" onSubmit={submit}>
      <label htmlFor="sector-search">FIND A SECTOR</label>
      <div className="search-input">
        <Glyph name="search" />
        <input
          id="sector-search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="e.g. Megaton"
          required
        />
      </div>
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
