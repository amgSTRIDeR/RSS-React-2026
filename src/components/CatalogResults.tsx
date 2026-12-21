import type { CharacterPage } from '../domain/character';
import type { Result } from '../routing/loaders';
import { CharacterCard } from './CharacterCard';
import { Loading } from './Feedback';
import { Pagination } from './Pagination';

interface Props {
  result: Result<CharacterPage>;
  page: number;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
}

export function CatalogResults({
  result,
  page,
  selectedId,
  onSelect,
  onPageChange,
  onRetry,
}: Props) {
  if (result.status === 'loading') return <Loading />;
  if (result.status === 'error')
    return (
      <section>
        <h2>Could not load characters</h2>
        <button type="button" onClick={onRetry}>
          Retry
        </button>
      </section>
    );
  const { info, results } = result.data;
  return (
    <section aria-label="Character results">
      {}
      {info.pages > 0 && (
        <>
          <p>
            Page {page} of {info.pages} ({info.count} characters)
          </p>
          <Pagination page={page} total={info.pages} onPageChange={onPageChange} />
        </>
      )}
      {results.length === 0 ? (
        <h2>No characters found</h2>
      ) : (
        <ul>
          {results.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              selected={selectedId === character.id}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
