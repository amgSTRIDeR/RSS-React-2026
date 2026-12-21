import type { SubmitEvent } from 'react';

export function SearchForm({
  initialSearch,
  onSearch,
}: {
  initialSearch: string;
  onSearch: (search: string) => void;
}) {
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    onSearch(typeof value === 'string' ? value.trim() : '');
  }

  return (
    <search>
      <form onSubmit={submit}>
        <label htmlFor="search">Search by name</label>
        <input id="search" name="search" type="search" defaultValue={initialSearch} />
        <button type="submit">Search</button>
      </form>
    </search>
  );
}
