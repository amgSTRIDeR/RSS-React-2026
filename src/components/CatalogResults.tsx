import type { CharacterPage } from '../domain/character';
import type { Result } from '../routing/loaders';
import { CharacterCard } from './CharacterCard';
import { Feedback, Loading } from './Feedback';
import { Pagination } from './Pagination';

interface CatalogResultsProps {
  result: Result<CharacterPage>;
  page: number;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

interface CatalogHeadingProps {
  success: CharacterPage | null;
  page: number;
  onPageChange: (page: number) => void;
}

function CatalogHeading({ success, page, onPageChange }: CatalogHeadingProps) {
  const first = success?.results.length ? (page - 1) * 20 + 1 : 0;
  const last = success ? first + success.results.length - 1 : 0;

  return (
    <div className="catalog-heading">
      <div className="catalog-title">
        <h2 id="characters-heading">Characters</h2>
        {success && (
          <span className="result-count" aria-live="polite">
            {success.info.count ? `Showing ${first}–${last} of ${success.info.count}` : '0 records'}
          </span>
        )}
      </div>
      {success && <Pagination page={page} total={success.info.pages} onPageChange={onPageChange} />}
    </div>
  );
}

interface CatalogBodyProps {
  result: Result<CharacterPage>;
  success: CharacterPage | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onRetry: () => void;
}

function CatalogBody({ result, success, selectedId, onSelect, onRetry }: CatalogBodyProps) {
  if (result.status === 'loading') return <Loading />;
  if (result.status === 'error') {
    return (
      <Feedback
        title="Someone unplugged the universe. Jerry?"
        message="The Federation database cannot be reached."
        action={{ label: 'Try another timeline', onclick: onRetry }}
      />
    );
  }

  if (!success) return null;
  if (success.results.length === 0) {
    return (
      <Feedback
        title="Infinite universes. Zero results."
        message="No passenger matches your search."
      />
    );
  }

  return (
    <ul className="character-grid" aria-label="Character results">
      {success.results.map((character) => (
        <CharacterCard
          key={character.id}
          character={character}
          selected={selectedId === character.id}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

export function CatalogResults({
  result,
  page,
  selectedId,
  onSelect,
  onPageChange,
  onRetry,
}: CatalogResultsProps) {
  const success = result.status === 'success' ? result.data : null;

  return (
    <div className="master-list">
      <CatalogHeading success={success} page={page} onPageChange={onPageChange} />
      <CatalogBody
        result={result}
        success={success}
        selectedId={selectedId}
        onSelect={onSelect}
        onRetry={onRetry}
      />
    </div>
  );
}
