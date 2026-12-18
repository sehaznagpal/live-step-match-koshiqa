import { Opponents, Winner, Ways } from './Basics';
import { Parts, Slider, Hours, Board } from './Score';
import { Meet, Slots, Cap, Theirs } from './Shoe';
import { Sync, Pace, ChatScene, Results } from './Live';

export const scenes = {
  opponents: Opponents,
  winner: Winner,
  ways: Ways,
  parts: Parts,
  slider: Slider,
  hourTaps: Hours,
  scoreboard: Board,
  shoe: Meet,
  slots: Slots,
  cap: Cap,
  theirs: Theirs,
  sync: Sync,
  pace: Pace,
  chat: ChatScene,
  results: Results,
};

export type SceneName = keyof typeof scenes;
