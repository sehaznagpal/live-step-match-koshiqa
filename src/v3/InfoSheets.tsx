// The info sheets from Figma "Live · Info sheets (v3)": your steps, your points,
// your Spread Score and Saksham's points. The two points sheets expand in place
// to show the calculation.
import { createContext, useContext, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { info } from '../motion';
import { CountUp } from '../components/animated';
import { Glyph, ShoeIcon, sideClass, type Side } from '../components/atoms';
import { stepCap, shoeBonus, spreadMax, pointsMax, type Numbers } from './data';

export type InfoSheetKind = 'steps' | 'points' | 'spread' | 'opp' | 'shoes';

/** True when the device asks for reduced motion: everything is shown at rest. */
const Still = createContext(false);

/** A button that presses down a little. */
export function Press({ type = 'button', ...props }: HTMLMotionProps<'button'>) {
  const reduced = useReducedMotion();
  return (
    <motion.button type={type} whileTap={reduced ? undefined : { scale: info.press }} transition={info.pressTiming} {...props} />
  );
}

/** One block of sheet content. Blocks arrive top to bottom. */
function Block({ order, className, children }: { order: number; className?: string; children: ReactNode }) {
  const still = useContext(Still);
  const { delay, stagger, distance, duration, ease } = info.content;
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0, y: distance }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, ease, delay: delay + order * stagger }}
    >
      {children}
    </motion.div>
  );
}

function Num({ value, delay = info.count.delay }: { value: number; delay?: number }) {
  return <CountUp value={value} fromZero delay={delay} duration={info.count.duration} />;
}

function Bar({ value, max }: { value: number; max: number }) {
  const still = useContext(Still);
  const width = `${(value / max) * 100}%`;
  return (
    <span className="info-track">
      <motion.span initial={{ width: still ? width : '0%' }} animate={{ width }} transition={still ? { duration: 0 } : info.bar} />
    </span>
  );
}

const Icon = ({ name }: { name: 'steps' | 'spread' }) => <img src={`/assets/v3/${name}.svg`} alt="" />;

function Rule({ icon, tone, title, children }: { icon: ReactNode; tone?: 'flame'; title: string; children: ReactNode }) {
  return (
    <div className="info-rule">
      <span className={`info-chip${tone ? ` info-chip-${tone}` : ''}`}>{icon}</span>
      <span>
        <b>{title}</b>
        <span>{children}</span>
      </span>
    </div>
  );
}

// ---------- Booster Card ----------

/** The two rows under the card. They arrive like the info sheets' content. */
export function RewardRows() {
  const still = useReducedMotion() ?? false;
  return (
    <Still.Provider value={still}>
      <div className="info-rules v3-reward-rows">
        <Block order={0}>
          <Rule icon={<Icon name="steps" />} title="Doubles your best day">
            Your highest-step day this week counts twice.
          </Rule>
        </Block>
        <Block order={1}>
          <Rule icon={<Glyph icon="Gift" />} title="Earned by winning">
            Win this Community match to get it. One Community match a week.
          </Rule>
        </Block>
      </div>
    </Still.Provider>
  );
}

// ---------- Your steps ----------

function Term({ order, className = '', icon, value, caption }: { order: number; className?: string; icon: ReactNode; value: ReactNode; caption: string }) {
  return (
    <Build order={order} className={`info-term ${className}`}>
      <span className="info-chip">{icon}</span>
      <strong>{value}</strong>
      <span>{caption}</span>
    </Build>
  );
}

/** A piece of the steps sum. The pieces land left to right. */
function Build({ order, className, children }: { order: number; className: string; children: ReactNode }) {
  const still = useContext(Still);
  const { delay, stagger, distance, duration, ease } = info.sum;
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0, x: -distance }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration, ease, delay: delay + order * stagger }}
    >
      {children}
    </motion.div>
  );
}

function StepsBody({ you }: { you: Numbers }) {
  const at = (order: number) => info.sum.delay + order * info.sum.stagger;
  return (
    <>
      <div className="info-equation">
        <Term order={0} icon={<Icon name="steps" />} value={<Num value={you.steps - shoeBonus} delay={at(0)} />} caption="Walked" />
        <Build order={1} className="info-operator">+</Build>
        <Term
          order={2}
          className="info-bonus"
          icon={<ShoeIcon size={26} />}
          value={
            <>
              +<Num value={shoeBonus} delay={at(2)} />
            </>
          }
          caption="2× Shoe bonus"
        />
        <Build order={3} className="info-operator">=</Build>
        <Term order={4} className="info-counted side-you" icon={<Icon name="steps" />} value={<Num value={you.steps} delay={at(4)} />} caption="Counted" />
      </div>
      <Block order={2} className="info-meter side-you">
        <p>
          <b>Step cap</b>
          <span className="info-figure">
            <Num value={you.steps} /> / {stepCap.toLocaleString('en-US')}
          </span>
        </p>
        <Bar value={you.steps} max={stepCap} />
        <small>{(stepCap - you.steps).toLocaleString('en-US')} more steps until the cap</small>
      </Block>
      <Block order={3} className="info-rules">
        <Rule icon={<Icon name="steps" />} title="Steps stop scoring at 15,000">
          Keeps the match fair, not an endurance test.
        </Rule>
        <Rule tone="flame" icon={<ShoeIcon size={23} />} title="2× Shoe doubles a 30-min slot">
          Only steps under the 15,000 cap get doubled.
        </Rule>
        <Rule icon={<Icon name="spread" />} title="Spread Score never stops">
          Steps past the cap still build it.
        </Rule>
      </Block>
    </>
  );
}

// ---------- 2× Shoes ----------

function ShoesBody() {
  return (
    <Block order={2} className="info-rules">
      <Rule tone="flame" icon={<ShoeIcon size={23} />} title="Two Shoes each match">
        Shoe 2 unlocks once Shoe 1 has been used.
      </Rule>
      <Rule icon={<Glyph icon="Clock" />} title="Pick a 30-min slot">
        Once activated, a Shoe can't be paused.
      </Rule>
      <Rule icon={<Icon name="steps" />} title="Steps stop scoring at 15,000">
        Only steps under the cap get doubled.
      </Rule>
    </Block>
  );
}

// ---------- Spread Score ----------

function SpreadBody({ you }: { you: Numbers }) {
  return (
    <>
      <Block order={1} className="info-meter side-you">
        <p>
          <b>Your Spread Score</b>
          <span className="info-figure">
            <Num value={you.spread} /> / {spreadMax}
          </span>
        </p>
        <Bar value={you.spread} max={spreadMax} />
      </Block>
      <Block order={2} className="info-rules">
        <Rule icon={<Icon name="steps" />} title="200 steps in an hour = 1">
          Every 200 steps within an hour earns 1 Spread Score.
        </Rule>
        <Rule icon={<Glyph icon="Clock" />} title="Up to 5 an hour">
          1,000 steps in an hour maxes it. More adds nothing.
        </Rule>
        <Rule icon={<Icon name="spread" />} title="Your best 16 hours count">
          16 hours × 5 = 80 max. Extra active hours cost a
          <br />
          little.
        </Rule>
        <Rule icon={<Glyph icon="Refresh" />} title="Counts past the 15,000 cap">
          Steps after the cap still build Spread Score.
        </Rule>
      </Block>
    </>
  );
}

// ---------- Match Points ----------

function Part({ icon, label, value, max, note }: { icon: 'steps' | 'spread'; label: string; value: number; max: number; note: string }) {
  return (
    <div className="info-part">
      <p>
        <Icon name={icon} />
        <b>{label}</b>
        <strong>
          <Num value={value} />
        </strong>
        <span>/ {max}</span>
      </p>
      <Bar value={value} max={max} />
      <small>{note}</small>
    </div>
  );
}

/** A line of the calculation. Lines fade in one after another. */
function Line({ order, className, children }: { order: number; className: string; children: ReactNode }) {
  const still = useContext(Still);
  const { delay, stagger, duration, ease } = info.formula;
  return (
    <motion.div
      className={className}
      initial={still ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration, ease, delay: delay + order * stagger }}
    >
      {children}
    </motion.div>
  );
}

function Formula({ order, label, top, bottom, times, result }: { order: number; label: string; top: number; bottom: number; times: number; result: number }) {
  return (
    <Line order={order} className="info-formula">
      <p>{label}</p>
      <div>
        <span className="info-fraction">
          <b>{top.toLocaleString('en-US')}</b>
          <span>{bottom.toLocaleString('en-US')}</span>
        </span>
        <span>× {times}</span>
        <i>=</i>
        <strong>
          <Num value={result} delay={info.formula.delay + order * info.formula.stagger} />
        </strong>
      </div>
    </Line>
  );
}

function Calculation({ numbers }: { numbers: Numbers }) {
  const still = useContext(Still);
  const { delay, stagger } = info.formula;
  return (
    <motion.div
      className="info-calc-clip"
      initial={{ height: still ? 'auto' : 0, opacity: still ? 1 : 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={still ? { duration: 0 } : info.expand}
    >
      <div className="info-calc">
        <Formula order={0} label={'Step Points  ·  steps counted ÷ cap × 700'} top={numbers.steps} bottom={stepCap} times={pointsMax.steps} result={numbers.stepPoints} />
        <Formula order={1} label={'Spread Points  ·  Spread Score ÷ max × 300'} top={numbers.spread} bottom={spreadMax} times={pointsMax.spread} result={numbers.spreadPoints} />
        <Line order={2} className="info-sum">
          <b>
            {numbers.stepPoints} + {numbers.spreadPoints} =
          </b>
          <motion.span
            className="info-total-pill"
            initial={still ? false : { scale: info.pop.from }}
            animate={{ scale: 1 }}
            transition={{ ...info.pop.spring, delay: delay + 2 * stagger }}
          >
            <strong>{numbers.points}</strong>
            Match Points
          </motion.span>
        </Line>
      </div>
    </motion.div>
  );
}

function PointsBody({ side, numbers, open, onToggle }: { side: Side; numbers: Numbers; open: boolean; onToggle: () => void }) {
  return (
    <>
      <Block order={1} className={`info-total ${sideClass(side)}`}>
        <strong>
          <Num value={numbers.points} />
        </strong>
        <span>/ 1,000 Match Points</span>
      </Block>
      <Block order={2} className={`info-parts ${sideClass(side)}`}>
        <Part icon="steps" label="Step Points" value={numbers.stepPoints} max={pointsMax.steps} note={`From ${side === 'You' ? 'your' : 'their'} steps, up to 15,000`} />
        <Part icon="spread" label="Spread Points" value={numbers.spreadPoints} max={pointsMax.spread} note="From walking across the day" />
      </Block>
      <Block order={3} className="info-toggle-row">
        <Press className="info-toggle" aria-expanded={open} onClick={onToggle}>
          {open ? 'Hide calculation' : 'Show calculation'}
          <Glyph icon={open ? 'Chevron up' : 'Chevron down'} />
        </Press>
      </Block>
      {/* The wrapper stays, so the sheet's spacing does not jump as it opens. */}
      <div className={`info-calc-slot ${sideClass(side)}`}>
        <AnimatePresence initial={false}>{open && <Calculation numbers={numbers} />}</AnimatePresence>
      </div>
    </>
  );
}

// ---------- Sheet ----------

const titles: Record<InfoSheetKind, string> = {
  steps: 'Your steps',
  points: 'Your Match Points',
  spread: 'Spread Score',
  opp: "Saksham's Match Points",
  shoes: 'How 2× Shoes work',
};

const subtitles: Record<Exclude<InfoSheetKind, 'opp'>, string> = {
  steps: 'How your counted steps add up',
  points: 'Step Points + Spread Points. The most you can score is 1,000.',
  spread: 'Rewards moving across the day, not all at once',
  shoes: 'Doubles your steps for one 30-min slot.',
};

/** Scrim and sheet. Render inside AnimatePresence so closing reverses the motion. */
export function InfoSheet({ kind, you, opp, onClose }: { kind: InfoSheetKind; you: Numbers; opp: Numbers; onClose: () => void }) {
  const still = useReducedMotion() ?? false;
  const [open, setOpen] = useState(false);
  const spring = still ? { duration: 0 } : info.spring;
  const fade = still ? { duration: 0 } : info.scrim;
  return (
    <Still.Provider value={still}>
      <motion.div className="info-layer" initial={false} exit={{ opacity: 1 }} transition={spring}>
        <motion.div
          className="info-scrim"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: info.scrimOpacity }}
          exit={{ opacity: 0 }}
          transition={fade}
        />
        <motion.div
          className={`info-sheet${open ? ' info-sheet-expanded' : ''}`}
          role="dialog"
          aria-modal
          aria-label={titles[kind]}
          initial={{ y: still ? 0 : '100%' }}
          animate={{ y: 0 }}
          exit={{ y: still ? 0 : '100%' }}
          transition={spring}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 1 }}
          onDragEnd={(_, drag) => {
            if (drag.offset.y > info.closeOffset || drag.velocity.y > info.closeVelocity) onClose();
          }}
        >
          <span className="info-handle" />
          <Block order={0} className="info-header">
            <div className="info-title">
              <h2>{titles[kind]}</h2>
              {kind === 'opp' ? (
                <p className="info-sync">
                  <Glyph icon="Refresh" />
                  Based on Saksham's last sync, 2h ago
                </p>
              ) : (
                <p>{subtitles[kind]}</p>
              )}
            </div>
            <Press className="icon-button icon-button-close" aria-label="Close" onClick={onClose}>
              <img src="/assets/icons/close.svg" width={36} height={36} alt="" />
            </Press>
          </Block>
          {kind === 'steps' && <StepsBody you={you} />}
          {kind === 'spread' && <SpreadBody you={you} />}
          {kind === 'shoes' && <ShoesBody />}
          {(kind === 'points' || kind === 'opp') && (
            <PointsBody
              side={kind === 'opp' ? 'Opponent' : 'You'}
              numbers={kind === 'opp' ? opp : you}
              open={open}
              onToggle={() => setOpen((was) => !was)}
            />
          )}
          <Block order={4}>
            <Press className="info-done" onClick={onClose}>
              Got it
            </Press>
          </Block>
        </motion.div>
      </motion.div>
    </Still.Provider>
  );
}
