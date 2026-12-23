# Glider Panel Designer

A browser-based, CAD-style 2D tool for planning glider instrument panels: the front face,
the rear of the panel (depth and stacking) and the wiring, all from one model. Its outputs
are 1:1 cutting templates, a wiring diagram, a wire list and a bill of materials.

> **Planning aid only.** Nothing this tool produces means a design is approved or airworthy.
> Panel changes go through the normal inspection and approval route (UK CAA, with EASA rules
> largely applying). Verify every dimension against the real parts before cutting.

Everything runs in your browser. There is no server, no account and no telemetry; your design
stays on your machine unless you export or share it.

## Status

| Milestone | State |
| --- | --- |
| M0 Foundations | done |
| M1 Front editor | done |
| M2 Rear and stacking | done |
| M3 Exports and sharing | done |
| M4 Panel templates | done |
| M5 Asset discovery | done (35 parts reviewed by AI subagents; see ADR 0011) |
| M6 Wiring and pneumatics | done |
| M7 Reference panel and polish | done (in software, on placeholder parts; see `docs/questions.md`) |

## Develop

```sh
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run e2e        # browser tests (first: npx playwright install chromium)
npm run gen        # regenerate schemas/ and generic catalogue parts
npm run showcase   # record the 60 s showcase video (needs ffmpeg) to test-results/showcase/
```

## First panel

Start with the small sample or choose File › New project. Choose **Create from photo
or scan** to trace a panel. Tools › Template editor reopens your draft library.
The PIK-20D example is a work in progress with open wiring faults.

Inspect a part in the library to check its source and dimensions. Select a warning
in Checks to see what needs measuring. Selecting an open pin centres it in
Schematic. File › Export lists the checks, missing inputs and parts without cuts
before offering review, fabrication, wiring and parts-list formats.

The browser saves edits locally. **Save project** downloads an editable JSON backup.
Share links open independent copies. Help › Keyboard shortcuts lists the current
bindings. Maintainers can open Tools › Catalogue review to check discovery candidates.

See [Builder walkthroughs](docs/design-review-validation.md) for usability tasks
and the corresponding automated checks.

See `CLAUDE.md` for the repo layout and working rules, and `docs/adr/` for design decisions.

## Licence

MIT. The catalogue holds facts (dimensions, pinouts, current draw) with links to the makers'
own documents; it does not redistribute anyone's photos.
