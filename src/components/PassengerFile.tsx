import type { ReactNode } from 'react';
import type { Character } from '../domain/character';
import { getCustomsNote } from '../domain/customsNotes';
import { CharacterStatus } from './CharacterCard';

export function FilePanel({
  id,
  onClose,
  children,
}: {
  id: number | string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <aside className="passenger-file" aria-label="Passenger file">
      <div className="file-header">
        <span>PASSENGER FILE / #{typeof id === 'number' ? String(id).padStart(3, '0') : id}</span>
        <button
          type="button"
          className="close-file"
          aria-label="Close passenger file"
          onClick={onClose}
        >
          ×
        </button>
      </div>
      <div className="file-body">{children}</div>
    </aside>
  );
}

export function PassengerFile({ character }: { character: Character }) {
  const note = getCustomsNote(character);
  return (
    <>
      <div className="file-identity">
        <div className="portrait-scan">
          <img src={character.image} alt={character.name} width="142" height="142" />
          <span className="scan-beam" aria-hidden="true" />
        </div>
        <div className="file-name">
          <h2>{character.name}</h2>
          <CharacterStatus character={character} />
          <div className={`inspection-stamp tone-${note.tone}`}>⚠ {note.stamp}</div>
        </div>
      </div>
      <dl className="file-fields">
        {[
          ['Gender', character.gender],
          ['Origin', character.origin.name],
          ['Last known location', character.location.name],
          ['Episodes', String(character.episode.length)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="inspector-note">
        <span>BORDER CONTROL / HANDWRITTEN NOTE</span>
        <p>{note.message}</p>
      </div>
    </>
  );
}
