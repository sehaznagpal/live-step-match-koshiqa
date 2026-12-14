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
  hint: string;
  /** The id of the default option. */
  recommended: string;
  options: { id: string; label: string }[];
};

export const sections: { title: string; groups: OptionGroup[] }[] = [
  {
    title: 'Variants',
    groups: [
      {
        id: 'middle-circle',
        label: 'Middle circle',
        hint: 'The circle between the bars.',
        recommended: 'number',
        options: [
          { id: 'number', label: 'Lead number' },
          { id: 'gift', label: 'Gift loop' },
          { id: 'peek', label: 'Number + gift peek' },
          { id: 'pulse', label: 'Lead pulse' },
        ],
      },
      {
        id: 'opp-hero',
        label: 'Opponent’s Shoe in the hero',
        hint: 'Shows while their 2× Shoe is live.',
        recommended: 'ring',
        options: [
          { id: 'ring', label: 'Avatar flame ring' },
          { id: 'bars', label: 'Bar flames' },
          { id: 'tag', label: '2× tag on score' },
        ],
      },
      {
        id: 'booster-line',
        label: 'Booster Card line',
        hint: 'Where the prize is mentioned.',
        recommended: 'tap',
        options: [
          { id: 'tap', label: 'Tap the circle' },
          { id: 'hero', label: 'Under the hero' },
          { id: 'summary', label: 'In Match summary' },
        ],
      },
      {
        id: 'empty-hours',
        label: 'Empty hours',
        hint: 'How hours without a winner look in the hour strip.',
        recommended: 'dot',
        options: [
          { id: 'dot', label: 'Dot' },
          { id: 'dash', label: 'Dash' },
        ],
      },
      {
        id: 'shoe-style',
        label: 'Active Shoe style',
        hint: 'How a live Shoe is marked.',
        recommended: 'stroke',
        options: [
          { id: 'stroke', label: 'Fire stroke' },
          { id: 'flames', label: 'Flame edge' },
          { id: 'moving', label: 'Moving border' },
          { id: 'tint', label: 'Tinted fill' },
        ],
      },
      {
        id: 'shoe-sheet',
        label: 'Activation sheet',
        hint: 'The step before a Shoe starts.',
        recommended: 'hold',
        options: [
          { id: 'hold', label: 'Hold to activate' },
          { id: 'dark', label: 'Darker sheet' },
          { id: 'count', label: 'Shoe count' },
        ],
      },
      {
        id: 'takeover',
        label: 'Activation takeover',
        hint: 'The moment a Shoe starts.',
        recommended: 'rising',
        options: [
          { id: 'rising', label: 'Rising flames' },
          { id: 'embers', label: 'Embers' },
          { id: 'edges', label: 'Edge flames' },
        ],
      },
      {
        id: 'hour-winners',
        label: 'Hour winners',
        hint: 'How won hours are marked on the hour strip.',
        recommended: 'crown',
        options: [
          { id: 'crown', label: 'Crown for my wins' },
          { id: 'mine', label: 'My wins only' },
          { id: 'all', label: 'All wins' },
          { id: 'gold', label: 'Gold crown on top' },
        ],
      },
      {
        id: 'breakdown-heading',
        label: 'Hourly breakdown heading',
        hint: 'What opens the hour-by-hour list.',
        recommended: 'scoreline',
        options: [
          { id: 'scoreline', label: 'Scoreline' },
          { id: 'pills', label: 'Two pills' },
          { id: 'tug', label: 'Tug bar' },
        ],
      },
      {
        id: 'flame-colour',
        label: 'Flame colour',
        hint: 'The colour of every flame and 2× effect.',
        recommended: 'orange',
        options: [
          { id: 'orange', label: 'Orange' },
          { id: 'blue', label: 'Blue' },
        ],
      },
    ],
  },
  {
    title: 'States',
    groups: [
      {
        id: 'my-shoe',
        label: 'My 2× Shoe',
        hint: 'Where your Shoe 1 is.',
        recommended: 'ready',
        options: [
          { id: 'ready', label: 'Ready' },
          { id: 'live', label: 'Live' },
          { id: 'used', label: 'Used' },
        ],
      },
      {
        id: 'opp-shoe',
        label: 'Opponent’s 2× Shoe',
        hint: 'What Saksham’s Shoe has done today.',
        recommended: 'unused',
        options: [
          { id: 'unused', label: 'Not used' },
          { id: 'live', label: 'Live now' },
          { id: 'ended', label: 'Just ended' },
        ],
      },
    ],
  },
];

/** The colour pair is a group like any other; the panel adds swatches. */
export const colours: OptionGroup = {
  id: 'colours',
  label: 'Colour pair',
  hint: 'Your colour and your opponent’s.',
  recommended: 'violet-tangerine',
  options: pairs.map(({ id, name }) => ({ id, label: name })),
};

const groups = [colours, ...sections.flatMap((section) => section.groups)];

export type BoosterLine = 'tap' | 'hero' | 'summary';

export type Selection = Record<string, string>;

export const recommended = (): Selection => Object.fromEntries(groups.map((g) => [g.id, g.recommended]));

/** What the address asks for; anything missing or unknown falls back to recommended. */
export function fromUrl(): Selection {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(
    groups.map((g) => {
      const asked = params.get(g.id);
      return [g.id, g.options.some((o) => o.id === asked) ? asked! : g.recommended];
    }),
  );
}

/** Writes v=3 too, so a shared link does not open on someone's saved v2. */
export function toUrl(selection: Selection) {
  const url = new URL(window.location.href);
  url.searchParams.set('v', '3');
  for (const [id, value] of Object.entries(selection)) url.searchParams.set(id, value);
  window.history.replaceState(null, '', url);
}
