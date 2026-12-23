import { useState } from 'react';
import { focusTerminal } from '../../editor/review';
import { useDoc } from '../../store/app';
import { ui, useUi } from '../../store/ui';
import { analyse } from '../circuit';
import { keyOf } from '../terminals';

/** Shared wire and terminal finder. Net properties live in WireInspector. */
export function Connections({ selectedOnly = false }: { selectedOnly?: boolean }) {
  const doc = useDoc();
  const selection = useUi((s) => s.selection);
  const [query, setQuery] = useState('');
  const { terms } = analyse(doc);
  const matches = (value: string) => value.toLowerCase().includes(query.trim().toLowerCase());
  const include = (id: string) => !selectedOnly || !selection.length || selection.includes(id);
  return (
    <section className="panel objects" aria-label={selectedOnly ? 'Terminals' : 'Connections'}>
      <header className="panel-head"><h2>{selectedOnly ? 'Terminals' : 'Connections'}</h2></header>
      <label className="search">
        <input placeholder={selectedOnly ? 'Search terminals' : 'Search wires, tubes and nets'} value={query} onChange={(e) => setQuery(e.target.value)} />
      </label>
      <ul className="tree">
        {!selectedOnly && doc.wires.map((w) => {
          const net = doc.nets.find((n) => n.id === w.net);
          const ends = [w.from, w.to].map((t) => terms.get(keyOf(t))?.label ?? keyOf(t)).join(' → ');
          if (!matches([w.label, net?.name, net?.type, ends].join(' '))) return null;
          return <li key={w.id}><button className={selection.includes(w.id) ? 'is-selected' : ''} onClick={() =>
            ui.set({ selection: [w.id], pinFocus: null, schematicHide: [], rightOpen: true, ...(window.innerWidth <= 780 && { leftOpen: false }) })}>
            <strong>{w.label || w.id} · {net?.name}</strong><br />{ends}
          </button></li>;
        })}
        {selectedOnly && [...terms.values()].map((t) => {
          const text = [t.label, t.pin?.function ?? t.port?.kind].join(' · ');
          return include(t.partId) && matches(text) && <li key={t.key}>
            <button onClick={() => focusTerminal(t.key, t.partId)}>{text}</button>
          </li>;
        })}
      </ul>
    </section>
  );
}
