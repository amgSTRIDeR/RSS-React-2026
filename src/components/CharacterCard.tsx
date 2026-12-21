import type { Character } from '../domain/character';

export function CharacterCard({ character }: { character: Character }) {
  return (
    <li>
      <strong>{character.name}</strong> — {character.status}, {character.species}
    </li>
  );
}
