// Everything the control panel offers, and how a choice is kept in the address.

export const pairs = [
  { id: 'violet-tangerine', name: 'Violet × Tangerine' },
  { id: 'green-raspberry', name: 'Green × Raspberry' },
  { id: 'green-plum', name: 'Green × Plum' },
  { id: 'blue-red', name: 'Blue × Red' },
];

export type OptionGroup = {
  /** Also the query parameter, so not "v" or "colours". */
  id: string;
  label: string;
  /** The id of the default option. */
  recommended: string;
  options: { id: string; label: string }[];
};

/** The colour pair is a group like any other; the panel adds swatches. */
export const colours: OptionGroup = {
  id: 'colours',
  label: 'Colour pair',
  recommended: 'violet-tangerine',
  options: pairs.map(({ id, name }) => ({ id, label: name })),
};

const group = (id: string, label: string, recommended: string, options: [string, string][]): OptionGroup => ({
  id,
  label,
  recommended,
  options: options.map(([optionId, name]) => ({ id: optionId, label: name })),
});

export const sections: { title: string; groups: OptionGroup[] }[] = [
  { title: 'Colours', groups: [colours] },
  {
    title: 'Hero',
    groups: [
      group('pointer-at', 'Lead tag', 'between', [
        ['between', 'Edge'],
        ['leader', 'Center'],
      ]),
      group('live-hero', 'Bar pattern', 'jitter', [
        ['jitter', 'Jittery speed lines'],
        ['speed', 'Speed lines'],
        ['chevrons', 'Chevrons'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ]),
      group('live-badge', '2× label', 'corner', [
        ['corner', 'Corner'],
        ['pill', 'Bottom'],
        ['off', 'Off'],
      ]),
      group('big-jump', 'Big jump', 'fly', [
        ['fly', 'Flying numbers'],
        ['overlay', 'Celebration'],
      ]),
    ],
  },
  {
    title: 'Hour by hour',
    groups: [
      group('hour-whose', 'Whose wins', 'both', [
        ['both', 'Both'],
        ['mine', 'Mine'],
        ['mine-grey', 'Mine + grey'],
      ]),
      group('hour-mark', 'Win mark', 'crown', [
        ['crown', 'Crown'],
        ['square', 'Square'],
        ['gold', 'Gold crown'],
      ]),
      group('empty-hours', 'Empty hours', 'dash', [
        ['dash', 'Dash'],
        ['dot', 'Dot'],
        ['blank', 'Blank'],
      ]),
    ],
  },
  {
    title: '2× Shoe',
    groups: [
      group('ready-shoe', 'Ready flame', 'dim', [
        ['dim', 'Dim'],
        ['full', 'Full'],
      ]),
      group('shoe-button', 'Activate by', 'swipe', [
        ['ignite', 'Hold'],
        ['swipe', 'Swipe'],
        ['tap', 'Tap'],
      ]),
      group('takeover', 'Animation', 'matchstick', [
        ['surge', 'Embers'],
        ['charge', 'Charge'],
        ['slam', 'Slam'],
        ['matchstick', 'Matchstick'],
      ]),
      group('takeover-from', 'Starts from', 'sheet', [
        ['sheet', 'Morph'],
        ['centre', 'Center'],
      ]),
      group('flame-colour', 'Flame colour', 'orange', [
        ['orange', 'Orange'],
        ['green', 'Green'],
        ['blue', 'Blue'],
      ]),
    ],
  },
  {
    title: 'States',
    groups: [
      group('my-shoe', 'My Shoe', 'ready', [
        ['ready', 'Ready'],
        ['live', 'Live'],
        ['used', 'Used'],
      ]),
      group('opp-shoe', 'Saksham’s Shoe', 'unused', [
        ['unused', 'Unused'],
        ['live', 'Live'],
        ['ended', 'Just ended'],
      ]),
    ],
  },
];

const groups = sections.flatMap((section) => section.groups);

export type Selection = Record<string, string>;

const defaultsOf = (list: OptionGroup[]): Selection => Object.fromEntries(list.map((g) => [g.id, g.recommended]));

/** The States section describes the demo, not a variant. */
const states = sections.find((section) => section.title === 'States')!.groups;

/** Every variant back to its default, with the States as they are. */
export const variantDefaults = (selection: Selection): Selection => ({
  ...selection,
  ...defaultsOf(groups.filter((g) => !states.includes(g))),
});

/** The States back to the start, with the variants as they are. */
export const startingStates = (selection: Selection): Selection => ({ ...selection, ...defaultsOf(states) });

/** Gold would not tell two players apart, so it goes when both are marked. */
export const allowed = (selection: Selection, group: string, option: string) =>
  !(group === 'hour-mark' && option === 'gold' && selection['hour-whose'] === 'both');

/**
 * Gold gives way when both players are marked. Matchstick is struck by swiping,
 * so it brings Swipe with it, and picking another button drops it.
 */
export const settle = (selection: Selection, changed?: string): Selection => {
  const next = { ...selection };
  if (!allowed(next, 'hour-mark', next['hour-mark'])) next['hour-mark'] = 'crown';
  if (next.takeover === 'matchstick' && next['shoe-button'] !== 'swipe') {
    if (changed === 'shoe-button') next.takeover = 'surge';
    else next['shoe-button'] = 'swipe';
  }
  return next;
};

/** What the address asks for; anything missing or unknown falls back to recommended. */
export function fromUrl(): Selection {
  const params = new URLSearchParams(window.location.search);
  const asked = Object.fromEntries(
    groups.map((g) => {
      const asked = params.get(g.id);
      return [g.id, g.options.some((o) => o.id === asked) ? asked! : g.recommended];
    }),
  );
  return settle(asked);
}

/** Writes v=3 too, so a shared link does not open on someone's saved v2. */
export function toUrl(selection: Selection) {
  const url = new URL(window.location.href);
  url.searchParams.set('v', '3');
  for (const [id, value] of Object.entries(selection)) url.searchParams.set(id, value);
  window.history.replaceState(null, '', url);
}
