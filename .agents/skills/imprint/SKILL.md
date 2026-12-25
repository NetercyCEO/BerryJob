---
name: imprint
description: Capture newly built UI component patterns into context/ui-registry.md so future components stay consistent.
---

# /imprint

Run after creating or significantly updating UI components:

1. Verify every color, border, radius, and typography class uses `@theme` tokens from `context/ui-tokens.md`.
2. Record the component name, file path, layout classes, surface/border tokens, accent usage, and notes inside `context/ui-registry.md`.
3. Update `context/progress-tracker.md` once the feature passes lint and build.
