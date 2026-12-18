import { type ReactNode } from 'react';
import { IconButton, Pressable, StatusBar, sideClass, type Side } from './atoms';

export function Avatar({ side }: { side: Side }) {
  return (
    <span className={`avatar avatar-s ${sideClass(side)}`}>
      <img src={`/assets/avatar-${side === 'You' ? 'you' : 'opp'}.jpg`} alt="" />
      <span className="avatar-ring" />
    </span>
  );
}

export function Button({
  kind = 'Primary',
  label,
  onClick,
  disabled,
}: {
  kind?: 'Primary' | 'Pill primary' | 'Pill ghost' | 'Text';
  label: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable className={`button button-${kind.toLowerCase().replace(' ', '-')}`} onClick={onClick} disabled={disabled}>
      {label}
    </Pressable>
  );
}

export function Note({ text }: { text: ReactNode }) {
  return (
    <p className="note">
      <img src="/assets/icons/note.svg" width={16} height={16} alt="" />
      <span>{text}</span>
    </p>
  );
}

export function SwipeHint({ onClick }: { onClick: () => void }) {
  return (
    <Pressable className="swipe-hint" aria-label="Scroll to stats" onClick={onClick}>
      <span className="handle" />
    </Pressable>
  );
}

export function TopBar({ onGift, onHelp }: { onGift: () => void; onHelp: () => void }) {
  return (
    <header className="top-bar">
      <div className="top-bar-left">
        <IconButton icon="Back" />
        <h1>Step Match</h1>
      </div>
      <div className="top-bar-actions">
        <IconButton icon="Gift" onClick={onGift} />
        <IconButton icon="Help" onClick={onHelp} />
      </div>
    </header>
  );
}

export { StatusBar };
