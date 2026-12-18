import { Fragment, useState } from 'react';
import { Pressable } from '../components/atoms';
import { chatApp, chatMood, chatStyle, colours, previewed, sections, settle, states, type OptionGroup, type Selection, variantDefaults } from './options';

function Group({ group, value, onPick, off }: { group: OptionGroup; value: string; onPick: (id: string) => void; off?: boolean }) {
  return (
    <div className={`options-group${off ? ' is-off' : ''}`} role="group" aria-label={group.label}>
      <p className="options-label">
        {group.label}
        {group.hint && <span className="options-hint"> {group.hint}</span>}
        {previewed.includes(group.id) && <span className="options-hint"> (previews when selected)</span>}
      </p>
      <div className={`options-chips${group.id === colours.id || group.id === 'summary' ? ' is-grid' : ''}`}>
        {group.options.map(({ id, label }) => (
          <Pressable key={id} className="options-chip" aria-pressed={value === id} disabled={off} onClick={() => onPick(id)}>
            {group.id === colours.id && <span className="swatch" data-pair={id} />}
            {label}
            {group.recommended === id && <span className="options-dot" role="img" aria-label="Default" title="Default" />}
          </Pressable>
        ))}
      </div>
    </div>
  );
}

export function OptionsPanel({
  selection,
  onChange,
  onJump,
  onResetDemo,
  onFinish,
  onMaxed,
  onPreview,
  onChat,
}: {
  onChat: (kind: 'receive' | 'burst' | 'claps' | 'opens') => void;
  onPreview: (id: string) => void;
  onMaxed: () => void;
  onFinish: () => void;
  onResetDemo: () => void;
  onJump: (side: 'You' | 'Opponent') => void;
  selection: Selection;
  onChange: (next: Selection) => void;
}) {
  const [open, setOpen] = useState(false);
  const group = (g: OptionGroup) => (
    <Group
      group={g}
      value={selection[g.id]}
      onPick={(id) => {
        onChange(settle({ ...selection, [g.id]: id }, g.id));
        onPreview(g.id);
        /* on a narrow screen the panel covers the phone */
        if (previewed.includes(g.id)) setOpen(false);
        if (g.id === 'big-jump') onJump('You');
        if (g.id === 'my-shoe' && (id === 'used' || id === 'both')) {
          setOpen(false);
          onFinish();
        }
        if (g.id === 'my-steps' && id === 'cap') {
          setOpen(false);
          onMaxed();
        }
      }}
    />
  );
  return (
    <>
      <Pressable className="options-open" aria-expanded={open} onClick={() => setOpen(true)}>
        Try variants
      </Pressable>
      {open && <div className="options-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`options${open ? ' is-open' : ''}`} aria-label="Try variants">
        <div className="options-header">
          <h2>Try variants</h2>
          <Pressable className="options-close" onClick={() => setOpen(false)}>
            Done
          </Pressable>
        </div>
        <div className="options-body">
          <h3 className="options-part">Preview states</h3>
          {states.map((g) => (
            <Fragment key={g.id}>{group(g)}</Fragment>
          ))}
          <div className="options-group" role="group" aria-label="New steps synced">
            <p className="options-label">New steps synced</p>
            <div className="options-chips">
              {(
                [
                  ['You', '+75 for me'],
                  ['Opponent', '+50 for Saksham'],
                ] as const
              ).map(([side, label]) => (
                <Pressable
                  key={side}
                  className="options-chip is-action"
                  onClick={() => {
                    setOpen(false);
                    onJump(side);
                  }}
                >
                  <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden>
                    <path d="M2 1.2v7.6L9 5z" fill="currentColor" />
                  </svg>
                  {label}
                </Pressable>
              ))}
            </div>
          </div>
          <div className="options-group options-chat" role="group" aria-label="Chat">
            <p className="options-label">
              <b>Chat</b>
            </p>
            <p className="options-label">Style</p>
            <div className="options-styles" role="group" aria-label="Style">
              {chatStyle.options.map(({ id, label }) => (
                <div key={id}>
                  <Pressable className="options-chip" aria-pressed={selection['chat-style'] === id} onClick={() => onChange({ ...selection, 'chat-style': id })}>
                    {label}
                  </Pressable>
                  <p className="options-hint">{id === 'line' ? 'The name line turns into the message' : 'A small bubble appears by the avatar'}</p>
                </div>
              ))}
            </div>
            <p className="options-label">Simulate</p>
            <div className="options-chips">
              {(
                [
                  ['receive', 'Saksham sends a message'],
                  ['burst', 'Saksham sends 3 in a row'],
                  ['claps', 'Saksham sends 👏 x5'],
                  ['opens', 'Saksham opens the app'],
                ] as const
              ).map(([kind, label]) => (
                <Pressable
                  key={kind}
                  className="options-chip is-action"
                  onClick={() => {
                    setOpen(false);
                    onChat(kind);
                  }}
                >
                  <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden>
                    <path d="M2 1.2v7.6L9 5z" fill="currentColor" />
                  </svg>
                  {label}
                </Pressable>
              ))}
            </div>
            {group(chatApp)}
            {group(chatMood)}
            <p className="options-hint">Changes the suggested phrases</p>
          </div>
          <h3 className="options-part">Design options</h3>
          {sections.map((section) => (
            <details key={section.title}>
              <summary>{section.title}</summary>
              {section.groups.map((g) => (
                <Fragment key={g.id}>{group(g)}</Fragment>
              ))}
            </details>
          ))}
        </div>
        <div className="options-foot">
          <Pressable className="control" onClick={() => onChange(variantDefaults(selection))}>
            Reset design options
          </Pressable>
          <Pressable
            className="control control-reset"
            onClick={() => {
              setOpen(false);
              onResetDemo();
            }}
          >
            Replay demo
          </Pressable>
        </div>
      </aside>
    </>
  );
}
