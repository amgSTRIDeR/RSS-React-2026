import type { Character } from '../domain/character';
import { getCustomsNote } from '../domain/customsNotes';

interface CharacterCardProps {
  character: Character;
  selected: boolean;
  onSelect: (id: number) => void;
}

export function CharacterStatus({ character }: { character: Character }) {
  return (
    <span className="character-status">
      <span className={`status-dot status-${character.status.toLowerCase()}`} aria-hidden="true" />
      {character.status === 'unknown' ? 'Unknown' : character.status} · {character.species}
    </span>
  );
}

export function CharacterCard({ character, selected, onSelect }: CharacterCardProps) {
  const note = getCustomsNote(character);

  return (
    <li>
      <button
        className={`character-card${selected ? ' is-selected' : ''}`}
        type="button"
        aria-pressed={selected}
        aria-label={`Inspect ${character.name}`}
        onClick={() => onSelect(character.id)}
      >
        <img src={character.image} alt="" loading="lazy" width="86" height="86" />
        <span className="card-copy">
          <strong className="character-name">{character.name}</strong>
          <CharacterStatus character={character} />
          <span className={`customs-tag tone-${note.tone}`} title={note.message}>
            {note.label}
          </span>
        </span>
        <span className="card-arrow" aria-hidden="true">
          →
        </span>
      </button>
    </li>
  );
}
