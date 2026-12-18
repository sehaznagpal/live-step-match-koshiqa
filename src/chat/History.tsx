import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { info, instant } from '../motion';
import { Pressable } from '../components/atoms';
import { Avatar } from '../components/molecules';
import { Bubble, Sticker, tone } from './Bubble';
import { Composer, Cooldown, useTrap } from './Composer';
import type { Phrase } from './data';
import { clock, hour, type Chat, type Style } from './useChat';

export function History({ chat, style, line, deck, onMute, onClose }: { chat: Chat; style: Style; line: string; deck: Phrase[]; onMute: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useTrap(ref, onClose);
  useEffect(() => () => chat.view(), []);
  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [chat.messages.length, chat.receipt]);

  const waiting = chat.messages.filter((m) => m.from === 'me' && !m.seen);
  /* flash only for a receipt that lands while this is open */
  const [before] = useState(chat.receipt?.first);

  return (
    <motion.div className="chat-layer" initial={false} exit={{ opacity: 1 }} transition={reduced ? instant : info.spring}>
      <motion.div className="chat-scrim" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: info.scrimOpacity }} exit={{ opacity: 0 }} transition={info.scrim} />
      <motion.div
        ref={ref}
        className="chat-history"
        role="dialog"
        aria-modal
        aria-label="Chat with Saksham"
        tabIndex={-1}
        initial={reduced ? { opacity: 0 } : { y: '100%' }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduced ? { opacity: 0 } : { y: '100%' }}
        transition={reduced ? info.scrim : info.spring}
      >
        <header>
          <h2>Chat with Saksham</h2>
          <Pressable className="chat-mute" role="switch" aria-checked={chat.muted} onClick={onMute}>
            <span>Mute taunts</span>
            <span className="chat-switch" aria-hidden />
          </Pressable>
          <Pressable className="chat-close" aria-label="Close" onClick={onClose}>
            <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
          </Pressable>
        </header>
        <div className="chat-thread-zone">
          <div className="chat-thread" ref={thread} tabIndex={0} aria-label="Messages">
            {chat.messages.map((m, i) => {
              const previous = chat.messages[i - 1];
              const seen = chat.receipt?.first === m.id;
              const stopped = waiting[0]?.id === m.id;
              return (
                <Fragment key={m.id}>
                  {(!previous || hour(previous.at) !== hour(m.at)) && <p className="chat-hour">{hour(m.at)}</p>}
                  {seen && (
                    <p key={chat.receipt!.at} className={`chat-divider${before === m.id ? '' : ' is-flash'}`}>
                      Seen {clock(chat.receipt!.at)}
                    </p>
                  )}
                  {stopped && (
                    <p className="chat-divider">
                      Saksham hasn’t opened the app since 2:26 PM. {waiting.length} {waiting.length === 1 ? 'message' : 'messages'} waiting.
                    </p>
                  )}
                  <div className={`chat-line ${tone(m.from)}`}>
                    <Avatar side={m.from === 'me' ? 'You' : 'Opponent'} />
                    {style === 'sticker' ? <Sticker from={m.from} text={m.text} at={m.at} /> : <Bubble from={m.from} text={m.text} tail={m.from === 'me' ? 'right' : 'left'} />}
                    {m.from === 'me' && !m.seen && (
                      <span className="chat-clock" role="img" aria-label="Waiting" />
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
        <div className="chat-foot">
          <Cooldown id={chat.cooling} />
          <Composer chat={chat} line={line} deck={deck} />
        </div>
      </motion.div>
    </motion.div>
  );
}
