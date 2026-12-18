import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import lottie from 'lottie-web/build/player/lottie_light';
import type { AnimationItem } from 'lottie-web';

/* Google Noto Animated Emoji, CC BY 4.0 */
const url = (char: string, file: string) => `https://fonts.gstatic.com/s/e/notoemoji/latest/${char.codePointAt(0)!.toString(16)}/${file}`;

/* 🙌 starts off canvas, so it rests part way through instead */
const REST: Record<string, number> = { '🙌': 0.5 };

const cache = new Map<string, Promise<object>>();
function load(char: string) {
  let found = cache.get(char);
  if (!found) {
    found = fetch(url(char, 'lottie.json')).then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    found.catch(() => cache.delete(char));
    cache.set(char, found);
  }
  return found;
}

/* rests on its first frame; each new value of `play` runs one loop */
export function Emoji({ char, size, play = 0, onDone, still }: { char: string; size: number; play?: number; onDone?: () => void; still?: number }) {
  const reduced = useReducedMotion();
  const box = useRef<HTMLSpanElement>(null);
  const anim = useRef<AnimationItem>(undefined);
  const [state, setState] = useState<'loading' | 'lottie' | 'webp' | 'text'>('loading');
  const done = useRef(onDone);
  done.current = onDone;
  const wanted = useRef(play);
  wanted.current = play;

  const rest = () => anim.current?.goToAndStop(Math.round((still ?? REST[char] ?? 0) * anim.current.totalFrames), true);
  const run = () => {
    if (wanted.current && !reduced) anim.current?.goToAndPlay(0, true);
    else rest();
  };

  useEffect(() => {
    let gone = false;
    load(char).then(
      (data) => {
        if (gone || !box.current) return;
        /* the player writes into the data it is given */
        anim.current = lottie.loadAnimation({ container: box.current, renderer: 'svg', loop: false, autoplay: false, animationData: structuredClone(data) });
        anim.current.addEventListener('complete', () => {
          rest();
          done.current?.();
        });
        setState('lottie');
        run();
      },
      () => !gone && setState('webp'),
    );
    return () => {
      gone = true;
      anim.current?.destroy();
      anim.current = undefined;
    };
  }, [char]);

  useEffect(run, [play]);

  return (
    <span className="chat-noto" style={{ width: size, height: size, fontSize: size * 0.8 }} aria-hidden>
      <span ref={box} />
      {state === 'webp' && !reduced && <img src={url(char, '512.webp')} alt="" onError={() => setState('text')} />}
      {(state === 'loading' || state === 'text' || (state === 'webp' && reduced)) && <span className="chat-noto-text">{char}</span>}
    </span>
  );
}
