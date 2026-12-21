import type { ReactNode } from 'react';
import type { Character } from '../domain/character';

export function FilePanel({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <aside aria-label="Passenger file" style={{ flex: '1 1 240px' }}>
      <button type="button" aria-label="Close passenger file" onClick={onClose}>
        Close
      </button>
      {children}
    </aside>
  );
}

export function PassengerFile({ character }: { character: Character }) {
  return (
    <>
      <h2>{character.name}</h2>
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>
        <dt>Location</dt>
        <dd>{character.location.name}</dd>
      </dl>
    </>
  );
}
