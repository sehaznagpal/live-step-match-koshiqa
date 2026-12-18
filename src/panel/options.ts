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
  options: { id: string; label: string; note?: string }[];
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
    ['live', 'Shoe 1 live'],
    ['used', 'Shoe 1 used'],
    ['both', 'Both used'],
  ]),
  group('opp-shoe', 'Saksham’s Shoe', 'unused', [
    ['unused', 'Ready'],
    ['live', 'Shoe 1 live'],
    ['used', 'Shoe 1 used'],
    ['both', 'Both used'],
  ]),
  group('my-steps', 'My steps', 'normal', [
    ['normal', 'Normal'],
    ['cap', 'Cap reached'],
  ]),
  group('reminder', 'Shoe reminder toast', 'off', [
    ['off', 'Off'],
    ['walk', 'At 3-4k steps'],
    ['late', 'At 10k steps'],
  ]),
];

const chatGroup = (id: string, label: string, options: [string, string, string][]): OptionGroup => ({
  id,
  label,
  recommended: options[0][0],
  options: options.map(([optionId, name, note]) => ({ id: optionId, label: name, note })),
});

export const chatText = chatGroup('chat-text', 'Text arrives as', [
  ['sweep', 'Broadcast sweep', 'Slides across the arena to the other player'],
  ['drift', 'Drift and linger', 'Floats in, bobs, then leaves a dot'],
  ['edge', 'Edge cue', 'A colour sweep on the sender’s side, then a slide-in'],
]);

export const chatEmoji = chatGroup('chat-emoji', 'Emoji arrives as', [
  ['flip', 'Avatar flip', 'The avatar flips to show the emoji'],
  ['drift', 'Drift and linger', 'Same as Drift for text'],
]);

export const sections: { title: string; groups: OptionGroup[] }[] = [
  {
    title: 'Hero',
    groups: [
      group('live-hero', 'Bar pattern', 'jitter', [
        ['jitter', 'Jittery speed lines'],
        ['speed', 'Speed lines'],
        ['chevrons', 'Chevrons'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ]),
      group('live-badge', '2× label', 'corner', [
        ['corner', 'Corner'],
        ['text', 'Text'],
      ]),
      group('big-jump', 'New steps animation', 'fly', [
        ['fly', 'Flying numbers'],
        ['overlay', 'Celebration'],
      ]),
    ],
  },
  {
    title: 'Scoreboard',
    groups: [
      group('summary', 'Layout', 'rows', [
        ['rows', 'Players as rows'],
        ['table', 'Table'],
        ['centred', 'Centred'],
      ]),
      group('shoe-steps', 'Shoe steps', 'both', [
        ['both', 'Icon + label'],
        ['icon', 'Icon only'],
        ['total', 'Label only'],
      ]),
    ],
  },
  {
    title: '2× Shoes',
    groups: [
      group('limit', 'Steps bar', 'both', [
        ['both', 'Bar'],
        ['tile', 'Tile'],
        ['none', 'Off'],
      ], '(your steps + steps from Shoes)'),
      group('card-layout', 'Card layout', 'corner', [
        ['corner', 'Corner pill'],
        ['row', 'Row'],
      ]),
      group('ready-shoe', 'Ready flame', 'dim', [
        ['dim', 'Dim'],
        ['full', 'Full'],
      ], '(before activation)'),
      group('shoe-button', 'Activate by', 'swipe', [
        ['swipe', 'Swipe to activate'],
        ['tap', 'Tap to activate'],
      ]),
      group('takeover', 'Activation animation', 'surge', [
        ['surge', 'Embers'],
        ['charge', 'Charge'],
        ['slam', 'Slam'],
        ['matchstick', 'Matchstick'],
      ]),
      group('takeover-from', 'Animation starts from', 'sheet', [
        ['sheet', 'From the button'],
        ['centre', 'From the centre'],
      ]),
    ],
  },
  {
    title: 'Hourly Pace',
    groups: [
      group('empty-hours', 'Empty hours', 'dot', [
        ['dot', 'Dot'],
        ['dash', 'Dash'],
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

/* picking one of these shows it straight away */
export const activation = ['shoe-button', 'takeover', 'takeover-from'];
export const previewed = ['live-hero', 'live-badge', 'big-jump', 'shoe-steps', ...activation, 'sheets'];

const groups = [...states, chatText, chatEmoji, ...sections.flatMap((section) => section.groups)];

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
  if (changed === 'shoe-steps' && !['my-shoe', 'opp-shoe'].some((id) => ['used', 'both'].includes(next[id])))
    next['my-shoe'] = 'used';
  if (changed && activation.includes(changed)) next['my-shoe'] = 'ready';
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
