# Builder walkthroughs

Use a copy of the sample or PIK-20D example for each session. Include first-time
builders, installers and drawing reviewers. Give the participant the task in
the middle column, then observe without suggesting a control. Keep the prompts
in the last column for follow-up.

| Task | Ask the participant | What to record |
| --- | --- | --- |
| Find an instrument | Find a 57 mm instrument, check where its dimensions came from and place it. | Search terms, first result inspected, identification of a generic placeholder, source and measurements that still need checking |
| Diagnose a fault | On the PIK-20D example, locate the first FLARM power fault and show where you would start a connection. | First view used, zoom actions, connector and pin identified, whether the participant can start a wire there |
| Hand off a draft | Produce a review copy and an editable backup. Explain how to reopen the design. | Formats chosen, understanding of browser storage and link copies, what checks ran and what is unknown |

For every task, record participant role, viewport, first click, wrong turns, elapsed
time, help requested and outcome. Ask which controls prevented mistakes or delivered
something the participant needed. Record observations separately from proposed changes.
Keep specialist features available until a simpler workflow has demonstrated the same
outcome. Do not use a test drawing to fabricate a panel.

## Repeatable software checks

The geometry regressions in `app/tests/checks.test.ts` use the catalogue AR6201,
AR6203 and the 300 × 200 mm sample. The browser scenarios in
`app/e2e/design-review.spec.ts` cover modal isolation, search and comparison,
placement, terminal navigation, small screens and a shared phone link. The
onboarding test in `app/e2e/m7-reference-panel.spec.ts` checks that saving a
backup and reviewing a warning are separate actions.
