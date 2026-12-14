// Everything the "Explore options" panel offers, and how a choice is kept in the address.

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
  label: 'Everywhere / Colour pair',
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
      group('pointer-at', 'Hero / Pointer tag position', 'leader', [
        ['leader', 'On leader’s bar'],
        ['between', 'Between bars'],
      ]),
      group('live-hero', 'Hero / Live Shoe pattern', 'chevrons', [
        ['chevrons', 'Chevron stripes'],
        ['jitter', 'Jittery speed lines'],
        ['speed', 'Speed lines'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ]),
      group('live-badge', 'Hero / 2× on avatar', 'corner', [
        ['corner', 'Corner badge'],
        ['pill', 'Bottom pill'],
        ['off', 'Off'],
      ]),
      group('big-jump', 'Hero / Big jump', 'fly', [
        ['fly', 'Flying numbers'],
        ['overlay', 'Celebration overlay'],
        ['off', 'Off'],
      ]),
    ],
  },
  {
    title: 'Hour by hour',
    groups: [
      group('hour-whose', 'Hour by hour / Whose wins', 'both', [
        ['mine', 'Mine only'],
        ['mine-grey', 'Mine + theirs in grey'],
        ['both', 'Both players'],
      ]),
      group('hour-mark', 'Hour by hour / Win mark', 'crown', [
        ['square', 'Square'],
        ['crown', 'Crown'],
        ['gold', 'Gold crown'],
      ]),
      group('empty-hours', 'Hour by hour / Empty hours', 'dot', [
        ['dot', 'Dot'],
        ['dash', 'Dash'],
        ['blank', 'Blank'],
      ]),
    ],
  },
  {
    title: '2× Shoe',
    groups: [
      group('ready-shoe', 'Shoe cards / Ready Shoe', 'dim', [
        ['dim', 'Dim flame'],
        ['full', 'Full flame'],
      ]),
      group('shoe-button', 'Activation sheet / Activate button', 'swipe', [
        ['swipe', 'Swipe to activate'],
        ['ignite', 'Hold to ignite'],
        ['tap', 'Tap'],
      ]),
      group('takeover', 'Activation animation / Effect', 'matchstick', [
        ['matchstick', 'Matchstick'],
        ['surge', 'Ember surge'],
        ['charge', 'Charge and release'],
        ['slam', 'Power slam'],
      ]),
      group('takeover-from', 'Activation animation / Starts from', 'sheet', [
        ['centre', 'Centre'],
        ['sheet', 'Sheet to nav'],
      ]),
      group('flame-colour', 'Everywhere / Flame colour', 'orange', [
        ['orange', 'Orange'],
        ['green', 'Green'],
        ['blue', 'Blue'],
      ]),
    ],
  },
  {
    title: 'States',
    groups: [
      group('my-shoe', 'States / My Shoe', 'ready', [
        ['ready', 'Ready'],
        ['live', 'Live'],
        ['used', 'Used'],
      ]),
      group('opp-shoe', 'States / Opponent’s Shoe', 'unused', [
        ['unused', 'Not used'],
        ['live', 'Live now'],
        ['ended', 'Just ended'],
      ]),
    ],
  },
];

const groups = sections.flatMap((section) => section.groups);

export type Selection = Record<string, string>;

export const recommended = (): Selection => Object.fromEntries(groups.map((g) => [g.id, g.recommended]));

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
