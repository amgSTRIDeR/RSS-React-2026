import { useState } from 'react';

export function ReportCrashTest() {
  const [shouldCrash, setShouldCrash] = useState(false);

  if (shouldCrash) {
    throw new Error('Simulated terminal failure.');
  }

  return (
    <button className="crash-test" type="button" onClick={() => setShouldCrash(true)}>
      TEST ERROR BOUNDARY
    </button>
  );
}
