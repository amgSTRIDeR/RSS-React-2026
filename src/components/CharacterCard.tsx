import type { Character } from '../domain/character';

export function CharacterCard({
  character,
  selected,
  onSelect,
}: {
  character: Character;
  selected: boolean;
  onSelect: (id: number) => void;
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`Inspect ${character.name}`}
        onClick={() => onSelect(character.id)}
      >
        {character.name} — {character.status}, {character.species}
      </button>
    </li>
  );
}
