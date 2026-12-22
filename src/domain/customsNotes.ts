import type { Character } from './character';

export type Clearance = 'clear' | 'warning' | 'danger' | 'closed';

export interface CustomsNote {
  tone: Clearance;
  label: string;
  stamp: string;
  message: string;
}

const individualNotes: Readonly<Record<number, CustomsNote>> = {
  1: {
    tone: 'danger',
    label: 'Seize the portal gun',
    stamp: 'Secondary inspection',
    message: 'Portal gun declared as a lighter. Again.',
  },
  2: {
    tone: 'warning',
    label: 'Extreme nervousness',
    stamp: 'Extra tissues required',
    message: 'Sweat levels exceed intergalactic limits. Travelling under protest.',
  },
  3: {
    tone: 'clear',
    label: 'Eye roll detected',
    stamp: 'Cleared (reluctantly)',
    message: 'Attitude cleared at the previous checkpoint.',
  },
  4: {
    tone: 'warning',
    label: 'Clone check pending',
    stamp: 'Verify identity',
    message: 'Original or clone? Please tick exactly one box.',
  },
  5: {
    tone: 'warning',
    label: 'Manager requested',
    stamp: 'Please hold',
    message: 'He says he knows the manager. He does not.',
  },
  6: {
    tone: 'clear',
    label: 'Diplomatic baggage',
    stamp: 'Diplomatic clearance',
    message: 'The entire cluster technically counts as a carry-on.',
  },
  7: {
    tone: 'warning',
    label: 'Identity conflict',
    stamp: 'Verify documents',
    message: 'Two histories, one passport. The paperwork is not having a good day.',
  },
  8: {
    tone: 'closed',
    label: 'Case closed',
    stamp: 'Record archived',
    message: 'Stamp revoked across multiple timelines.',
  },
  9: {
    tone: 'closed',
    label: 'File archived',
    stamp: 'Record archived',
    message: 'Requested one last meeting. Denied.',
  },
  10: {
    tone: 'closed',
    label: 'Ghost train alert',
    stamp: 'Record archived',
    message: 'Check baggage for spectral locomotives.',
  },
  11: {
    tone: 'closed',
    label: 'Time violation',
    stamp: 'Record archived',
    message: 'Arrival before departure. Classic.',
  },
  12: {
    tone: 'closed',
    label: 'No further action',
    stamp: 'Record archived',
    message: 'Please stop calling the archive.',
  },
};

const genericNotes: readonly CustomsNote[] = [
  {
    tone: 'clear',
    label: 'Declared: everything',
    stamp: 'Probably cleared',
    message: 'Verified in at least one universe.',
  },
  {
    tone: 'warning',
    label: 'Suspiciously normal',
    stamp: 'Manual review',
    message: 'Appears entirely normal. This is statistically suspicious.',
  },
  {
    tone: 'clear',
    label: 'Nothing to declare',
    stamp: 'Cleared',
    message: 'No prohibited dimensions found in hand luggage.',
  },
  {
    tone: 'warning',
    label: 'Paperwork overflow',
    stamp: 'Manual review',
    message: 'Passport has more dimensions than its owner.',
  },
];

export function getCustomsNote(character: Character): CustomsNote {
  const personal = individualNotes[character.id];
  if (personal) return personal;

  const name = character.name.toLowerCase();
  if (name.includes('pickle')) {
    return {
      tone: 'warning',
      label: 'Undeclared vegetable',
      stamp: 'A very unusual pickle',
      message: 'Sir, vegetables also need a passport. Please stop turning into one.',
    };
  }
  if (name.includes('meeseeks')) {
    return {
      tone: 'warning',
      label: 'Single-task visa',
      stamp: 'One job only',
      message: 'Allowed one assignment. Please do not ask him to improve your golf game.',
    };
  }
  if (character.status === 'Dead') {
    return {
      tone: 'closed',
      label: 'Posthumous paperwork',
      stamp: 'Record archived',
      message: 'Deceased in this timeline. Subject to revision in another.',
    };
  }
  if (character.status === 'unknown') {
    return {
      tone: 'warning',
      label: 'Existence unverified',
      stamp: 'Manual review',
      message: 'Schrödinger’s passenger. Do not open without authorization.',
    };
  }
  return genericNotes[character.id % genericNotes.length];
}
