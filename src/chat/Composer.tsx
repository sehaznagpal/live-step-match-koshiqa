import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import { chat as timing } from '../motion';
import { Pressable } from '../components/atoms';
import { emojis, groups, phrases, type Phrase } from './data';
import { boxOf } from './places';
import type { Chat } from './useChat';

/* Tab stays inside, Escape closes */
export function useTrap(ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key === 'Escape') return close.current();
      if (e.key !== 'Tab' || !box) return;
      const all = [...box.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')];
      const first = all[0];
      const last = all[all.length - 1];
      const at = document.activeElement;
      if (!box.contains(at) || at === box || (e.shiftKey ? at === first : at === last)) {
        e.preventDefault();
        (e.shiftKey ? last : first)?.focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
}

export function Composer({ chat, line, deck, actions }: { chat: Chat; line: string; deck: Phrase[]; actions?: ReactNode }) {
  const [all, setAll] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const cooling = !!chat.cooling;
  const recent = (p: Phrase) => (Date.now() - (chat.used[p.text] ?? 0) < timing.repeat * 1000 ? (chat.used[p.text] ?? 0) : 0);
  /* what I just sent goes to the back */
  const ordered = [...deck].sort((a, b) => recent(a) - recent(b));

  /* after the reorder, so snapping doesn't follow the card that just moved */
  useEffect(() => {
    row.current?.scrollTo({ left: 0 });
  }, [chat.used, all]);

  const send = (text: string) => (e: MouseEvent<HTMLButtonElement>) => {
    const screen = e.currentTarget.closest('.screen');
    if (chat.send(text, screen ? boxOf(screen, e.currentTarget) : undefined)) {
      setAll(false);
    }
  };

  const card = (p: Phrase) => (
    <Pressable key={p.text} className="chat-card chat-me" disabled={cooling || (all && !!recent(p))} onClick={send(p.text)}>
      <small>{p.mood}</small>
      <span>{p.text}</span>
    </Pressable>
  );

  return (
    <div className="chat-composer">
      <div className="chat-head">
        <p>{all ? 'All phrases' : line}</p>
        {all ? (
          <Pressable className="chat-chip" onClick={() => setAll(false)}>
            Back
          </Pressable>
        ) : (
          actions
        )}
      </div>
      {all ? (
        <div className="chat-grid" tabIndex={0} aria-label="All phrases">
          {groups.map((g) => (
            <div key={g.key} role="group" aria-label={g.label}>
              <h4>{g.label}</h4>
              {phrases[g.key].map(card)}
            </div>
          ))}
        </div>
      ) : (
        <>
          <div
            className="chat-deck"
            ref={row}
            role="group"
            aria-label="Phrases"
            onKeyDown={(e) => {
              if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
              const cards = [...e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled)')];
              cards[cards.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowRight' ? 1 : -1)]?.focus();
              e.preventDefault();
            }}
          >
            {ordered.map(card)}
            <Pressable className="chat-card chat-all" onClick={() => setAll(true)}>
              All phrases
            </Pressable>
          </div>
          <div className="chat-emojis" role="group" aria-label="Emoji">
            {Object.entries(emojis).map(([emoji, name]) => (
              <Pressable key={emoji} className="chat-emoji" aria-label={name} disabled={cooling} onClick={send(emoji)}>
                {emoji}
              </Pressable>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export const Cooldown = ({ id }: { id: number }) => (id ? <span key={id} className="chat-cool" aria-hidden /> : null);
