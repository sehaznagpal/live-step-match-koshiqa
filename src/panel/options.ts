export const pairs = [
  { id: 'violet-tangerine', name: 'Violet × Tangerine' },
  { id: 'green-raspberry', name: 'Green × Raspberry' },
  { id: 'green-plum', name: 'Green × Plum' },
  { id: 'blue-red', name: 'Blue × Red' },
];

export type OptionGroup = {
  id: string;
  label: string;
  hint?: string;
  recommended: string;
  options: { id: string; label: string }[];
};

export const colours: OptionGroup = {
  id: 'colours',
  label: 'Player colours',
  hint: '(you vs opponent)',
  recommended: 'violet-tangerine',
  options: pairs.map(({ id, name }) => ({ id, label: name })),
};

const group = (
  id: string,
  label: string,
  recommended: string,
  options: [string, string][],
  hint?: string,
): OptionGroup => ({
  id,
  label,
  hint,
  recommended,
  options: options.map(([optionId, name]) => ({ id: optionId, label: name })),
});

export const states: OptionGroup[] = [
  group('my-shoe', 'My Shoe', 'ready', [
    ['ready', 'Ready'],
    ['live', 'Live'],
    ['used', 'Shoe 1 used'],
    ['both', 'Both used'],
  ]),
  group('opp-shoe', 'Saksham’s Shoe', 'unused', [
    ['unused', 'Unused'],
    ['live', 'Live'],
    ['used', 'Shoe 1 used'],
    ['both', 'Both used'],
  ]),
  group('my-steps', 'My steps', 'normal', [
    ['normal', 'Normal'],
    ['cap', 'Cap reached'],
  ]),
  group('reminder', 'Shoe reminder toast', 'off', [
    ['off', 'Off'],
    ['walk', '3-4k steps'],
    ['late', '10k steps'],
  ]),
];

export const sections: { title: string; titleFrom?: string; groups: OptionGroup[] }[] = [
  {
    title: 'Hero',
    groups: [
      group('live-hero', 'Bar pattern', 'jitter', [
        ['jitter', 'Jittery speed lines'],
        ['speed', 'Speed lines'],
        ['chevrons', 'Chevrons'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ], '(seen when a Shoe is live)'),
      group('live-badge', '2× label', 'corner', [
        ['corner', 'Corner'],
        ['text', 'Text'],
      ], '(seen when a Shoe is live)'),
      group('big-jump', 'New steps animation', 'fly', [
        ['fly', 'Flying numbers'],
        ['overlay', 'Celebration'],
      ], '(seen when new steps sync)'),
    ],
  },
  {
    title: 'Scoreboard',
    groups: [
      group('summary', 'Layout', 'table', [
        ['table', 'Table'],
        ['centred', 'Centred'],
        ['rows', 'Players as rows'],
      ]),
      group('shoe-steps', 'Shoe steps', 'both', [
        ['both', 'Both'],
        ['icon', 'Shoe icon'],
        ['total', 'Total steps'],
      ]),
    ],
  },
  {
    title: '2× Shoes',
    groups: [
      group('limit', 'Steps bar', 'both', [
        ['both', 'Both Shoes'],
        ['one', 'One at a time'],
        ['none', 'No bar'],
        ['tile', 'Tile'],
      ], '(your steps + steps from Shoes)'),
      group('bar-text', 'Bar text', 'one', [
        ['one', 'One line'],
        ['two', 'Two lines'],
      ]),
      group('card-style', 'Card style', 'status', [
        ['status', 'Status line'],
        ['pill', 'Pill'],
        ['simple', 'Simple'],
        ['first', 'Shoe first'],
      ]),
      group('result-tab', 'Result tab', 'on', [
        ['on', 'On'],
        ['off', 'Off'],
      ]),
      group('limit-pos', 'Bar position', 'below', [
        ['below', 'Below cards'],
        ['above', 'Above cards'],
      ]),
      group('ready-shoe', 'Ready flame', 'dim', [
        ['dim', 'Dim'],
        ['full', 'Full'],
      ], '(before activation)'),
      group('shoe-button', 'Activate by', 'swipe', [
        ['swipe', 'Swipe'],
        ['tap', 'Tap'],
      ]),
      group('takeover', 'Activation animation', 'surge', [
        ['surge', 'Embers'],
        ['charge', 'Charge'],
        ['slam', 'Slam'],
        ['matchstick', 'Matchstick'],
      ]),
      group('takeover-from', 'Animation starts from', 'sheet', [
        ['sheet', 'Morph'],
        ['centre', 'Center'],
      ]),
    ],
  },
  {
    title: 'Hourly Pace',
    /* the section takes the name of the chosen heading */
    titleFrom: 'hourly-heading',
    groups: [
      group('hourly-heading', 'Heading', 'pace', [
        ['pace', 'Hourly Pace'],
        ['hour', 'Hour by Hour'],
      ]),
      group('hour-squares', 'Hour squares', 'separate', [
        ['separate', 'Separate'],
        ['axis', 'On axis'],
      ]),
      group('empty-hours', 'Empty hours', 'dash', [
        ['dash', 'Dash'],
        ['dot', 'Dot'],
      ], '(not played or not synced)'),
    ],
  },
  {
    title: 'Info sheets',
    groups: [
      group('sheets', 'Sheets', 'new', [
        ['new', 'New'],
        ['current', 'Current'],
      ]),
      group('points-sheet', 'Step Match Points', 'bar', [
        ['bar', 'Stacked bar'],
        ['vs', 'You vs Saksham'],
      ]),
      group('spread-sheet', 'Spread Score', 'day', [
        ['day', 'Your day'],
        ['hour', 'Example hour'],
      ]),
    ],
  },
  {
    title: 'Colours',
    groups: [
      colours,
      group('flame-colour', 'Shoe flame', 'orange', [
        ['orange', 'Orange'],
        ['green', 'Green'],
        ['blue', 'Blue'],
      ]),
    ],
  },
];

const groups = [...states, ...sections.flatMap((section) => section.groups)];

export type Selection = Record<string, string>;

const defaultsOf = (list: OptionGroup[]): Selection => Object.fromEntries(list.map((g) => [g.id, g.recommended]));

/* what "Reset demo" restores; the reminder toast counts as a variant there */
const demo = states.filter((g) => g.id !== 'reminder');

export const variantDefaults = (selection: Selection): Selection => ({
  ...selection,
  ...defaultsOf(groups.filter((g) => !demo.includes(g))),
});

export const startingStates = (selection: Selection): Selection => ({ ...selection, ...defaultsOf(demo) });

export const settle = (selection: Selection, changed?: string): Selection => {
  const next = { ...selection };
  if (
    (changed === 'live-hero' || changed === 'live-badge') &&
    next['my-shoe'] !== 'live' &&
    next['opp-shoe'] !== 'live'
  )
    next['my-shoe'] = 'live';
  if (next.takeover === 'matchstick' && next['shoe-button'] !== 'swipe') {
    if (changed === 'shoe-button') next.takeover = 'surge';
    else next['shoe-button'] = 'swipe';
  }
  return next;
};

const oldBars: Record<string, string> = { hide: 'none', joined: 'tile' };

export function fromUrl(): Selection {
  const params = new URLSearchParams(window.location.search);
  const asked = Object.fromEntries(
    groups.map((g) => {
      const raw = params.get(g.id);
      const asked = g.id === 'opp-shoe' && raw === 'ended' ? 'used' : g.id === 'limit' && raw ? (oldBars[raw] ?? raw) : raw;
      return [g.id, g.options.some((o) => o.id === asked) ? asked! : g.recommended];
    }),
  );
  return settle(asked);
}

export function toUrl(selection: Selection) {
  const url = new URL(window.location.href);
  for (const [id, value] of Object.entries(selection)) url.searchParams.set(id, value);
  window.history.replaceState(null, '', url);
}
