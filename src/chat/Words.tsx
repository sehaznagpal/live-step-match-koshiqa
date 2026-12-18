/* a phrase as it shows: where it names the shoe, the designed 2× Shoe stands in the line */
import { ShoeIcon } from '../components/atoms';
import { plain, SHOE } from './data';

export function Words({ text }: { text: string }) {
  if (!text.includes(SHOE)) return text;
  return (
    <span className="chat-shoe-words">
      {plain(text)}
      <ShoeIcon size={16} flame="live" />
    </span>
  );
}
