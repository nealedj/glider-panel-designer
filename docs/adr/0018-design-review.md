# 0018. Design checks and inspection

## Context

A source can verify a bezel size without supplying a cutout, and a depth without
supplying the shape of a housing. A front footprint is also an unreliable substitute
for the rear body when testing clearance in part of a panel.

## Decision

Use the resolved geometry of each instance. Compare a known depth band end plus
known connector allowance against a uniform limit. If depth varies by region,
require a rear outline before choosing the applicable limit. A clash needs both
an outline and a depth band. List the affected parts when inputs are missing.

A directly fitted bezel with neither holes nor a cutout raises a warning in Checks
and on the drawing. Keep the geometry empty. A placard, an off-panel device or
a part attached to a parent needs no cut. List other parts with no front features
separately in Export so a builder can check the intended mounting.

Keep the existing fabrication gate. A measured overrun is a depth error. Missing
measurements are warnings or information. Ask an installation domain reviewer
to assess any proposed change to which severities or areas block fabrication.

Use native modal dialogs to isolate the editor. Keep tool availability in the
command registry. Pin-specific faults carry a terminal key through to the schematic.
Fit the measured drawing area and let the user reveal terminal detail on demand.
At small scales, offset overlapping part labels in screen space and draw leaders
to the original positions. These changes leave saved project coordinates intact.

## Consequences

A clean check list cannot establish physical fit or approval. Builders still need
to measure the installation, check 1:1 dimensions and follow the applicable
inspection and approval process. No project format or catalogue migration is needed.
