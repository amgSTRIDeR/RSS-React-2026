import { useState } from 'react';
import type { SubmitEvent } from 'react';

export function SearchForm({
  initialSearch,
  onSearch,
}: {
  initialSearch: string;
  onSearch: (search: string) => void;
}) {
  const [draft, setDraft] = useState(initialSearch);
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = draft.trim();
    setDraft(search);
    onSearch(search);
  }
  return (
    <search>
      <form onSubmit={submit}>
        <label htmlFor="search">Search by name</label>
        <input
          id="search"
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit">Search</button>
        {draft && (
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onSearch('');
            }}
          >
            Clear search
          </button>
        )}
      </form>
    </search>
  );
}
