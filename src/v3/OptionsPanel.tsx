import { Fragment, useState } from 'react';
import { Pressable } from '../components/atoms';
import { allowed, colours, sections, settle, type OptionGroup, type Selection, variantDefaults } from './options';

function Group({ group, value, onPick }: { group: OptionGroup; value: string; onPick: (id: string) => void }) {
  return (
    <div className="options-group" role="group" aria-label={group.label}>
      <p className="options-label">{group.label}</p>
      <div className={`options-chips${group.id === colours.id ? ' is-grid' : ''}`}>
        {group.options.map(({ id, label }) => (
          <Pressable key={id} className="options-chip" aria-pressed={value === id} onClick={() => onPick(id)}>
            {group.id === colours.id && <span className="swatch" data-pair={id} />}
            {label}
            {group.recommended === id && <span className="options-dot" role="img" aria-label="Default" title="Default" />}
          </Pressable>
        ))}
      </div>
    </div>
  );
}

/** A side panel on wide screens; under 700px a button that opens it as a bottom sheet. */
export function OptionsPanel({
  selection,
  onChange,
  onJump,
  onResetDemo,
}: {
  /** Clears what has happened in the demo, leaving the variants as they are. */
  onResetDemo: () => void;
  onJump: (side: 'You' | 'Opponent') => void;
  selection: Selection;
  onChange: (next: Selection) => void;
}) {
  const [open, setOpen] = useState(false);
  const group = (g: OptionGroup) => (
    <Group
      group={{ ...g, options: g.options.filter((o) => allowed(selection, g.id, o.id)) }}
      value={selection[g.id]}
      onPick={(id) => onChange(settle({ ...selection, [g.id]: id }, g.id))}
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
          {sections.map((section) => (
            <details key={section.title} open>
              <summary>{section.title}</summary>
              {section.groups.map((g) => (
                <Fragment key={g.id}>
                  {group(g)}
                  {g.id === 'big-jump' && (
                    <div className="options-group options-chips">
                      {(
                        [
                          ['You', '+75 for me'],
                          ['Opponent', '+50 for Saksham'],
                        ] as const
                      ).map(([side, label]) => (
                        <Pressable
                          key={side}
                          className="options-chip"
                          onClick={() => {
                            setOpen(false);
                            onJump(side);
                          }}
                        >
                          {label}
                        </Pressable>
                      ))}
                    </div>
                  )}
                </Fragment>
              ))}
            </details>
          ))}
        </div>
        <div className="options-foot">
          <Pressable className="control" onClick={() => onChange(variantDefaults(selection))}>
            Reset to defaults
          </Pressable>
          <Pressable className="control control-reset" onClick={onResetDemo}>
            Reset demo
          </Pressable>
        </div>
      </aside>
    </>
  );
}
