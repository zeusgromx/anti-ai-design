# Contributing

The most useful contribution is a small example that changes a design decision.

1. Show the task, the component and the observable problem with synthetic content.
2. Add a counterexample where the current design is appropriate.
3. For a signal, include a reproducible fixture, show the measured value and explain how a reviewer should interpret it. Avoid universal style bans.
4. Run `npm test`. For browser coverage run `DESIGN_E2E=1 npm test` on macOS/Linux or `$env:DESIGN_E2E='1'; npm test` in PowerShell. Run `npm run examples` in a fresh checkout.
5. Review the 375 px layout, the assisted interaction and keyboard navigation. For label edits, update the corresponding locale entry in docs/locales.js.

Keep private reports out of commits. Do not add external analytics or require an API key. Report uncertain results as observations. Include evidence of what you tested in the pull request.
