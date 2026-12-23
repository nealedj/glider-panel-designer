import type { CheckResult } from '../checks/checks';
import { projectGeometry } from '../model/resolve';
import { docs } from '../store/app';
import { ui } from '../store/ui';
import { setView } from './commands';
import { zoomToFit } from './viewport';

export function focusTerminal(key: string, partId: string) {
  setView('schematic');
  ui.set({
    selection: [partId], pinFocus: { key }, schematicHide: [], tool: 'select', wireStart: null, message: '',
    ...(window.innerWidth <= 780 && { leftOpen: false, rightOpen: false }),
  });
}

export function focusCheck(r: CheckResult) {
  const doc = docs.doc;
  const wiring = r.area === 'electrical' || r.area === 'pneumatic';
  const selection = r.ids.filter((id) => [doc.parts, doc.wires, doc.keepOuts, doc.routes].some((items) => items.some((item) => item.id === id)));
  const w = ui.state.walkthrough;
  ui.set({
    activeCheck: r.key, rightOpen: true, selection, message: r.message, tool: 'select', placing: null,
    wireStart: null, pinFocus: null, depthClip: null,
    walkthrough: w?.step === 3 && r.severity === 'warning' ? { ...w, reviewed: r.message, step: w.saved ? 4 : 3 } : w,
  });
  if (r.terminal && r.ids[0]) focusTerminal(r.terminal, r.ids[0]);
  else {
    setView(wiring ? (ui.state.view === 'schematic' ? 'schematic' : 'rear') : r.area === 'rear' ? 'rear' : 'front');
    const box = r.box ?? (!wiring && selection.length ? projectGeometry(doc).get(selection[0]!)?.frontBox : undefined);
    if (box) requestAnimationFrame(() => zoomToFit([{ minX: box.minX - 30, minY: box.minY - 30, maxX: box.maxX + 30, maxY: box.maxY + 30 }]));
  }
  requestAnimationFrame(() => document.querySelector<HTMLElement>('.check.is-active')?.focus());
}
