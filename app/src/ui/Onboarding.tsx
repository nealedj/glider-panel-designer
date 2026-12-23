/**
 * First run: the welcome, the three-step "first panel" walkthrough, and the New project
 * dialog (where the walkthrough's first step happens: picking a template).
 */
import { Modal } from './Modal';
import { useEffect, useState } from 'react';
import { runChecks } from '../checks/checks';
import { focusCheck } from '../editor/review';
import { projectGeometry } from '../model/resolve';
import { TEMPLATES } from '../catalogue';
import { COMMAND_BY_ID, createProject } from '../editor/commands';
import { shapeBox, shapePath } from '../geom/shapes';
import type { PanelTemplate, Project } from '../model/schema';
import { docs, useDoc } from '../store/app';
import { prefs } from '../store/prefs';
import { ui, useUi } from '../store/ui';
import { useLocalTemplates } from '../template/store';

const run = (id: string) => COMMAND_BY_ID.get(id)!.run();

function finishWelcome() {
  prefs.set({ onboarded: true });
  ui.set({ welcomeOpen: false });
}

export function Welcome() {
  const open = useUi((s) => s.welcomeOpen);
  if (!open) return null;
  const choose = (id: string) => {
    finishWelcome();
    run(id);
  };
  return (
    <Modal label="Welcome" onClose={finishWelcome}>
      <div className="dialog wide welcome">
        <header className="panel-head">
          <h2>Welcome</h2>
          <button className="icon-btn" onClick={finishWelcome} aria-label="Close">
            ×
          </button>
        </header>
        <div className="pad">
          <p className="welcome-lead">Glider Panel Designer lays out an instrument panel front and rear, plans its wiring, and makes 1:1 cut files from one project.</p>
          <p className="muted small">
            Everything stays in this browser: your work is saved here as you go, and leaves only when you export a file or share a link. It is a planning aid: panel changes still go through the
            normal inspection and approval route.
          </p>
          <div className="welcome-choices">
            <button className="welcome-choice is-primary" onClick={() => choose('help.walkthrough')} data-testid="welcome-walkthrough">
              <strong>Make your first panel</strong>
              <span>Three steps: pick a template, place instruments, inspect a warning and save a draft.</span>
            </button>
            <button className="welcome-choice" onClick={() => choose('file.sample')}>
              <strong>Explore the sample</strong>
              <span>A small rectangular panel, open now.</span>
            </button>
            <button className="welcome-choice" onClick={() => choose('file.sample-pik20d')}>
              <strong>Open the PIK-20D example</strong>
              <span>Work in progress with example wiring faults and dimensions to verify. Use Checks to investigate.</span>
            </button>
          </div>
          <p className="muted small">
            Find current key bindings in Help › Keyboard shortcuts. Open the command palette to search commands.
          </p>
        </div>
      </div>
    </Modal>
  );
}

const STEPS: { title: string; body: React.ReactNode; action?: { label: string; id: string } }[] = [
  {
    title: 'Pick a panel template',
    body: 'Start a new project on your glider’s panel shape. You can also create a template from a photo or scan.',
    action: { label: 'Choose a template…', id: 'file.new' },
  },
  {
    title: 'Place instruments',
    body: (
      <>
        Drag a part from the <b>Parts</b> library on the left onto the panel, or click it and then click the panel.
      </>
    ),
  },
  {
    title: 'Inspect a warning and save a draft',
    body: (
      <>
        Open a warning in <b>Checks</b>. Compare the drawing and instrument measurements before cutting. Save an editable JSON backup.
      </>
    ),
    action: { label: 'Export…', id: 'file.export' },
  },
];

/** The walkthrough card, docked over the canvas; each step moves on when its action is done. */
export function Walkthrough() {
  const w = useUi((s) => s.walkthrough);
  const doc = useDoc();
  useEffect(() => {
    if (w?.step === 2 && doc.parts.length > w.parts0) ui.set({ walkthrough: { ...w, step: 3 } });
  }, [w, doc.parts.length]);
  if (!w) return null;
  const warning = runChecks(doc, projectGeometry(doc)).find((r) => r.severity === 'warning');
  const close = () => ui.set({ walkthrough: null });
  return (
    <section className="walkthrough" aria-label="First panel walkthrough" data-testid="walkthrough">
      <header>
        <span className="muted small">First panel {w.step < 4 ? `· step ${w.step} of 3` : '· done'}</span>
        <button className="icon-btn" onClick={close} aria-label="Close walkthrough">
          ×
        </button>
      </header>
      <ol className="walk-steps">
        {STEPS.map((s, i) => (
          <li key={s.title} className={i + 1 < w.step ? 'is-done' : i + 1 === w.step ? 'is-current' : ''}>
            <span className="walk-num">{i + 1 < w.step ? '✓' : i + 1}</span>
            <div>
              <strong>{s.title}</strong>
              {i + 1 === w.step && (
                <>
                  <p>{s.body}</p>
                  {i === 2 && (
                    <div className="walk-review">
                      {w.reviewed ? <p>Reviewed · {w.reviewed}</p> : warning ?
                        <button className="btn primary small" onClick={() => focusCheck(warning)}>Inspect warning</button> :
                        <button className="btn ghost small" onClick={() => ui.set({ walkthrough: { ...w, reviewed: 'No warnings open', step: w.saved ? 4 : 3 } })}>Review checks · no warnings</button>}
                      {w.saved ? <p>Project saved · JSON backup</p> :
                        <button className="btn ghost small" onClick={() => run('file.save')}>Save draft</button>}
                    </div>
                  )}
                  {s.action && (
                    <button className="btn primary small" onClick={() => run(s.action!.id)}>
                      {s.action.label}
                    </button>
                  )}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {w.step === 4 && (
        <div className="walk-done">
          <p>
            Project saved · JSON backup downloaded. Review depth and stacking in Rear, then connect pins and ports in Schematic.
          </p>
          <button className="btn ghost small" onClick={close}>
            Close
          </button>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------- new project

type Choice = { key: string; template: PanelTemplate; source: Project['template']; own: boolean };

export function NewProjectDialog() {
  const open = useUi((s) => s.newOpen);
  return open ? <NewProjectBody /> : null;
}

function NewProjectBody() {
  const local = useLocalTemplates();
  const choices: Choice[] = [
    ...TEMPLATES.map((t) => ({ key: `${t.id}@${t.version}`, template: t, source: { ref: { id: t.id, version: t.version } }, own: false })),
    // Your own templates are embedded whole, so files and links carry them.
    ...local.map((t) => ({ key: `own:${t.id}@${t.version}`, template: t, source: { embedded: t }, own: true })),
  ];
  // Start on the current project's template: a new project is usually for the same glider.
  const current = docs.doc.template;
  const currentKey = 'ref' in current ? `${current.ref.id}@${current.ref.version}` : `own:${current.embedded.id}@${current.embedded.version}`;
  const [key, setKey] = useState(choices.find((c) => c.key === currentKey)?.key ?? choices[0]?.key ?? '');
  const [name, setName] = useState('');
  const [registration, setRegistration] = useState('');
  const [gliderType, setGliderType] = useState('');
  const chosen = choices.find((c) => c.key === key);
  const close = () => ui.set({ newOpen: false });
  const pick = (c: Choice) => {
    setKey(c.key);
    if (!gliderType && c.template.gliderTypes.length) setGliderType(c.template.gliderTypes[0]!);
  };
  const create = () => chosen && createProject({ name, registration, gliderType, template: chosen.source });
  const hasWork = docs.doc.parts.length > 0;
  return (
    <Modal label="New project" onClose={close}>
      <div className="dialog wide">
        <header className="panel-head">
          <h2>New project</h2>
          <button className="icon-btn" onClick={close} aria-label="Close">
            ×
          </button>
        </header>
        <div className="pad">
          <button className="btn ghost small" onClick={() => { close(); run('view.template'); run('template.new'); }}>Create from photo or scan</button>
          <span className="field-label">Panel template</span>
          <ul className="template-choices" role="radiogroup" aria-label="Panel template">
            {choices.map((c) => (
              <li key={c.key}>
                <button role="radio" aria-checked={c.key === key} className={`template-choice${c.key === key ? ' is-active' : ''}`} onClick={() => pick(c)} onDoubleClick={create}>
                  <TemplateThumb t={c.template} />
                  <span className="template-text">
                    <strong>{c.template.name}</strong>
                    <span className="muted small">
                      {[c.template.gliderTypes.join(', '), `${c.template.material}, ${c.template.thickness} mm`, c.own ? 'your template' : null].filter(Boolean).join(' · ')}
                    </span>
                    <span className="small">
                      {c.template.status === 'verified' ? <span className="badge badge-ok">verified</span> : <span className="badge badge-warn">draft</span>}
                      {c.template.provenance.accuracyMm != null && <span className="muted"> ±{c.template.provenance.accuracyMm} mm</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <div className="field-row">
            <label className="field">
              <span className="field-label">Project name</span>
              <input value={name} placeholder="Untitled panel" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && create()} data-initial-focus data-testid="new-name" />
            </label>
            <label className="field">
              <span className="field-label">Registration</span>
              <input value={registration} placeholder="G-XXXX" onChange={(e) => setRegistration(e.target.value)} data-testid="new-registration" />
            </label>
          </div>
          <label className="field">
            <span className="field-label">Glider type</span>
            <input value={gliderType} onChange={(e) => setGliderType(e.target.value)} />
          </label>
          {hasWork && <p className="muted small">The current project is replaced. It is kept: File › Recover earlier work brings it back.</p>}
          <div className="dialog-actions">
            <button className="btn ghost" onClick={close}>
              Cancel
            </button>
            <button className="btn primary" onClick={create} disabled={!chosen} data-testid="new-create">
              Create project
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/** The template's outline, small. */
function TemplateThumb({ t }: { t: PanelTemplate }) {
  const box = shapeBox(t.outline);
  const w = box.maxX - box.minX;
  const h = box.maxY - box.minY;
  const pad = Math.max(w, h) * 0.06;
  return (
    <svg className="template-thumb" viewBox={`${box.minX - pad} ${-box.maxY - pad} ${w + 2 * pad} ${h + 2 * pad}`} aria-hidden>
      <path d={shapePath(t.outline)} transform="scale(1 -1)" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
