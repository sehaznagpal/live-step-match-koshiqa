import { Opponents, Winner, Ways } from './Basics';
import { Parts, Slider, Hours, Sum } from './Score';
import { Meet, Slots, Cap, Theirs } from './Shoe';
import { Sync, Pace, ChatScene, Results } from './Live';
import { Tips, Fair } from './Rules';

export const scenes = {
  opponents: Opponents,
  winner: Winner,
  ways: Ways,
  parts: Parts,
  slider: Slider,
  hourTaps: Hours,
  scoreboard: Sum,
  shoe: Meet,
  slots: Slots,
  cap: Cap,
  theirs: Theirs,
  sync: Sync,
  pace: Pace,
  chat: ChatScene,
  results: Results,
  tips: Tips,
  fair: Fair,
};

export type SceneName = keyof typeof scenes;
