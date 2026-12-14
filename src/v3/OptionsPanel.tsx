import { useState } from 'react';
import { Pressable } from '../components/atoms';
import { colours, recommended, sections, type OptionGroup, type Selection } from './options';

function Group({ group, value, onPick }: { group: OptionGroup; value: string; onPick: (id: string) => void }) {
  return (
    <div className="options-group" role="group" aria-label={group.label}>
      <p className="options-label">{group.label}</p>
      <p className="options-hint">{group.hint}</p>
      <div className="options-chips">
        {group.options.map(({ id, label }) => (
          <Pressable key={id} className="options-chip" aria-pressed={value === id} onClick={() => onPick(id)}>
            {group.id === colours.id && <span className="swatch" data-pair={id} />}
            {label}
            {group.recommended === id && <span className="options-tag">Recommended</span>}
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
  onReset,
}: {
  selection: Selection;
  onChange: (next: Selection) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const group = (g: OptionGroup) => (
    <Group key={g.id} group={g} value={selection[g.id]} onPick={(id) => onChange({ ...selection, [g.id]: id })} />
  );
  return (
    <>
      <Pressable className="options-open" aria-expanded={open} onClick={() => setOpen(true)}>
        Options
      </Pressable>
      {open && <div className="options-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`options${open ? ' is-open' : ''}`} aria-label="Explore options">
        <div className="options-header">
          <h2>Explore options</h2>
          <Pressable className="options-close" onClick={() => setOpen(false)}>
            Done
          </Pressable>
        </div>
        <section>
          <h3>Colours</h3>
          {group(colours)}
        </section>
        {sections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            {section.groups.length ? section.groups.map(group) : <p className="options-hint">None yet.</p>}
          </section>
        ))}
        <Pressable className="control" onClick={() => onChange(recommended())}>
          Reset to recommended
        </Pressable>
        <Pressable className="control control-reset" onClick={onReset}>
          Reset
        </Pressable>
      </aside>
    </>
  );
}
