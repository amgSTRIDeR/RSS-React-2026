import { useState } from 'react';
import type { SubmitEvent } from 'react';
import customsScene from '../assets/customs-scene.webp';

interface SearchHeroProps {
  initialSearch: string;
  onSearch: (search: string) => void;
}

interface SearchFormProps {
  draft: string;
  setDraft: (value: string) => void;
  onSearch: (search: string) => void;
}

function SearchForm({ draft, setDraft, onSearch }: SearchFormProps) {
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = draft.trim();
    setDraft(search);
    onSearch(search);
  }

  function clearSearch() {
    setDraft('');
    onSearch('');
  }

  return (
    <search className="search-region">
      <form className="search-form" onSubmit={submit}>
        <label className="sr-only" htmlFor="character-search">
          Search characters by name
        </label>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="search-icon">
          <circle cx="10" cy="10" r="6.5" />
          <path d="m15 15 6 6" />
        </svg>
        <input
          id="character-search"
          name="search"
          type="search"
          placeholder="Search by name…"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        {draft && (
          <button
            className="clear-search"
            type="button"
            aria-label="Clear search"
            onClick={clearSearch}
          >
            ×
          </button>
        )}
        <button className="primary-button" type="submit">
          Search
        </button>
      </form>
    </search>
  );
}

function HeroCopy({ draft, setDraft, onSearch }: SearchFormProps) {
  return (
    <div className="hero-copy">
      <span className="officer-label">OFFICER TERMINAL</span>
      <h1 id="hero-title">
        Galactic
        <br />
        Customs<span className="terminal-period">.</span>
      </h1>
      <p className="hero-tagline">
        <strong>Infinite universes.</strong>
        <br />
        Same paperwork.
      </p>
      <SearchForm draft={draft} setDraft={setDraft} onSearch={onSearch} />
      <p className="search-hint">e.g. Pickle Rick</p>
      <div className="queue-ticket">
        <span>
          <span className="warning-triangle" aria-hidden="true">
            ⚠
          </span>{' '}
          NEXT TO SCAN
        </span>
        <strong>C-137</strong>
      </div>
    </div>
  );
}

export function SearchHero({ initialSearch, onSearch }: SearchHeroProps) {
  const [draft, setDraft] = useState(initialSearch);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroCopy draft={draft} setDraft={setDraft} onSearch={onSearch} />
      <div className="hero-art">
        <img
          src={customsScene}
          alt="Rick and Morty waiting in the Galactic Customs spaceship inspection queue"
        />
      </div>
    </section>
  );
}
