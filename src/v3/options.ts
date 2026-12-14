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
      group('lead-shape', 'Hero / Lead shape', 'circle', [
        ['circle', 'Circle'],
        ['coin', 'Coin'],
        ['pointer', 'Pointer tag'],
      ]),
      group('lead-gift', 'Hero / Gift', 'badge', [
        ['badge', 'Badge'],
        ['jump', 'Jump'],
        ['split', 'Split'],
      ]),
    ],
  },
  {
    title: 'Hour by hour',
    groups: [
      group('hour-whose', 'Hour by hour / Whose wins', 'mine', [
        ['mine', 'Mine only'],
        ['mine-grey', 'Mine + theirs in grey'],
        ['both', 'Both players'],
      ]),
      group('hour-mark', 'Hour by hour / Win mark', 'crown', [
        ['square', 'Square'],
        ['crown', 'Crown'],
        ['gold', 'Gold crown'],
        ['square-crown', 'Square with crown'],
      ]),
      group('empty-hours', 'Hour by hour / Empty hours', 'dot', [
        ['dot', 'Dot'],
        ['dash', 'Dash'],
        ['blank', 'Blank'],
      ]),
    ],
  },
  {
    title: 'Hourly breakdown',
    groups: [
      group('breakdown-heading', 'Hourly breakdown / Heading', 'scoreline', [
        ['scoreline', 'Scoreline'],
        ['pills', 'Two pills'],
      ]),
    ],
  },
  {
    title: '2× Shoe',
    groups: [
      group('ready-shoe', 'Shoe cards / Ready Shoe', 'spark-flame', [
        ['spark-flame', 'Spark + flame'],
        ['sparks', 'Sparks'],
        ['dim', 'Dim flame'],
        ['full', 'Full flame'],
      ]),
      group('shoe-count', 'Activation sheet / Shoe count', 'show', [
        ['show', 'Show'],
        ['hide', 'Hide'],
      ]),
      group('shoe-button', 'Activation sheet / Activate button', 'ignite', [
        ['ignite', 'Hold to ignite'],
        ['hold', 'Hold to activate'],
        ['tap', 'Tap'],
      ]),
      group('takeover', 'Activation animation / Effect', 'surge', [
        ['surge', 'Ember surge'],
        ['charge', 'Charge and release'],
        ['slam', 'Power slam'],
      ]),
      group('takeover-from', 'Activation animation / Starts from', 'centre', [
        ['centre', 'Centre'],
        ['nav', 'Nav button'],
      ]),
      group('flame-colour', 'Everywhere / Flame colour', 'orange', [
        ['orange', 'Orange'],
        ['blue', 'Blue'],
      ]),
    ],
  },
  {
    title: 'Live Shoe highlight',
    groups: [
      group('live-hero', 'Hero / Live Shoe pattern', 'chevrons', [
        ['chevrons', 'Chevron stripes'],
        ['dots', 'Rising dots'],
        ['speed', 'Speed lines'],
        ['zigzag', 'Zigzag'],
        ['footprints', 'Footprints'],
      ]),
      group('live-badge', 'Hero / 2× on avatar', 'ring', [
        ['ring', 'Moving ring'],
        ['pill', 'Bottom pill'],
        ['corner', 'Corner badge'],
        ['off', 'Off'],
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

export const settle = (selection: Selection): Selection =>
  allowed(selection, 'hour-mark', selection['hour-mark']) ? selection : { ...selection, 'hour-mark': 'crown' };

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
