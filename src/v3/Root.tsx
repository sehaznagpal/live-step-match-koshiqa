import { useState } from 'react';
import { App } from '../App';
import { SegmentedToggle } from '../components/analytics';
import { AppV3 } from './AppV3';
import './v3.css';
import './info.css';
import './variants.css';

type Version = '2' | '3';
const KEY = 'step-match:version';
const isVersion = (value: unknown): value is Version => value === '2' || value === '3';

function remember(version: Version) {
  try {
    localStorage.setItem(KEY, version);
  } catch {
    // Storage can be unavailable; the choice then lasts until reload.
  }
}

/** ?v= wins, then the last choice, then Latest. */
function initialVersion(): Version {
  const asked = new URLSearchParams(window.location.search).get('v');
  if (isVersion(asked)) {
    remember(asked);
    return asked;
  }
  try {
    const saved = localStorage.getItem(KEY);
    if (isVersion(saved)) return saved;
  } catch {
    // Fall through to the default.
  }
  return '3';
}

export function Root() {
  const [version, setVersion] = useState<Version>(initialVersion);
  const change = (next: Version) => {
    setVersion(next);
    remember(next);
    // Keep a ?v= in the address from overriding the new choice on reload.
    const url = new URL(window.location.href);
    if (url.searchParams.has('v')) {
      url.searchParams.set('v', next);
      window.history.replaceState(null, '', url);
    }
  };
  return (
    <>
      <div className="version-switch">
        <SegmentedToggle<Version>
          id="version-pill"
          options={[
            { value: '2', label: 'v2 · Previous' },
            { value: '3', label: 'v3 · Latest' },
          ]}
          active={version}
          onChange={change}
        />
      </div>
      {version === '2' ? <App /> : <AppV3 />}
    </>
  );
}
