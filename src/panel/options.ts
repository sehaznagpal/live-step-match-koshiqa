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
  label: 'Colour pair',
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

export const sections: { title: string; groups: OptionGroup[] }[] = [
  { title: 'Colours', groups: [colours] },
  {
    title: 'Hero',
    groups: [
      group('live-hero', 'Bar pattern', 'jitter', [
        ['jitter', 'Jittery speed lines'],
        ['speed', 'Speed lines'],
        ['chevrons', 'Chevrons'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ], '(when a Shoe is live)'),
      group('live-badge', '2× label', 'corner', [
        ['corner', 'Corner'],
        ['text', 'Text'],
      ], '(on avatar, when a Shoe is live)'),
      group('big-jump', 'Big jump', 'fly', [
        ['fly', 'Flying numbers'],
        ['overlay', 'Celebration'],
      ], '(after a sync, tap below)'),
      group('summary', 'Scoreboard', 'scorecard', [
        ['scorecard', 'Scorecard'],
        ['rings', 'Player rings'],
        ['stat-rings', 'Stat rings'],
        ['single-ring', 'Single ring'],
      ]),
      group('shoe-steps', 'Shoe steps', 'both', [
        ['both', 'Both'],
        ['icon', 'Shoe icon'],
        ['total', 'Total steps'],
      ]),
    ],
  },
  {
    title: 'Hour by hour',
    groups: [
      group('empty-hours', 'Empty hours', 'dash', [
        ['dash', 'Dash'],
        ['dot', 'Dot'],
      ], '(not played or not synced)'),
      group('hour-list', 'Hourly list', 'card', [
        ['card', 'Card'],
        ['panel', 'Panel'],
      ]),
    ],
  },
  {
    title: '2× Shoe',
    groups: [
      group('ready-shoe', 'Ready flame', 'dim', [
        ['dim', 'Dim'],
        ['full', 'Full'],
      ], '(before activation)'),
      group('shoe-button', 'Activate by', 'swipe', [
        ['swipe', 'Swipe'],
        ['tap', 'Tap'],
      ], '(in the activation sheet)'),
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
      group('flame-colour', 'Flame colour', 'orange', [
        ['orange', 'Orange'],
        ['green', 'Green'],
        ['blue', 'Blue'],
      ], '(all Shoe flames)'),
      group('reminder', 'Shoe reminder', 'off', [
        ['off', 'Off'],
        ['walk', '3-4k steps'],
        ['late', '10k steps'],
      ]),
      group('limit', 'Limit bar', 'both', [
        ['both', 'Both Shoes'],
        ['one', 'One at a time'],
        ['hide', 'Hide'],
        ['joined', 'Joined'],
      ]),
      group('bar-text', 'Bar text', 'one', [
        ['one', 'One line'],
        ['two', 'Two lines'],
      ]),
      group('limit-pos', 'Limit bar position', 'below', [
        ['below', 'Below cards'],
        ['above', 'Above cards'],
      ]),
    ],
  },
  {
    title: 'Preview states',
    groups: [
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
    ],
  },
];

const groups = sections.flatMap((section) => section.groups);

export type Selection = Record<string, string>;

const defaultsOf = (list: OptionGroup[]): Selection => Object.fromEntries(list.map((g) => [g.id, g.recommended]));

const states = sections.find((section) => section.title === 'Preview states')!.groups;

export const variantDefaults = (selection: Selection): Selection => ({
  ...selection,
  ...defaultsOf(groups.filter((g) => !states.includes(g))),
});

export const startingStates = (selection: Selection): Selection => ({ ...selection, ...defaultsOf(states) });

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

const renamed: Record<string, string> = { current: 'scorecard', classic: 'single-ring' };

export function fromUrl(): Selection {
  const params = new URLSearchParams(window.location.search);
  const asked = Object.fromEntries(
    groups.map((g) => {
      const raw = params.get(g.id);
      const asked = g.id === 'summary' && raw ? (renamed[raw] ?? raw) : g.id === 'opp-shoe' && raw === 'ended' ? 'used' : raw;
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
