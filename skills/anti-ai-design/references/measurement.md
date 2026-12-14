# Measurement and evidence

## Run locally

Resolve the script from the folder containing SKILL.md. Run it in a terminal allowed by the project. Node.js 22.15+ and Chrome, Chromium or Edge are required for capture. Set CHROME_PATH to a trusted browser executable if needed. The core review works without scripts.

```sh
node skills/anti-ai-design/scripts/audit.mjs http://localhost:3000 --widths 390,768,1440 --out .design-review/first
node skills/anti-ai-design/scripts/audit.mjs http://localhost:3000 --widths 390,768,1440 --out .design-review/second --baseline .design-review/first/report.json
```

Use a fresh output folder per run. Open index.html locally. Compare the same route, content, state and widths. The collector rejects a baseline with different viewport widths. It cannot verify that two routes represent equivalent content. A lower count can also mean missing content. With a baseline, matching JPEGs beside the old JSON are copied into the new report. Keep both sets private.

Only use trusted local development pages containing synthetic data. Initial URLs must use loopback. Ordinary page loads can still contact services, run scripts and cause side effects. No crawler, authentication bypass, automatic clicking or uploads. The browser uses a separate profile. Reports include rendered pixels and may reveal private material. Ignore .design-review/ in version control. Do not publish captures without approval.

## Interpret the signals

- A page wider than its visible client area or a clipped control merits inspection. Identify the responsible element before changing CSS. A deliberate inner carousel can scroll independently.
- Small controls, tight line spacing, long text measures and small text are review prompts. They are not conformance results. Check actual wrapping, adjacent spacing, touch behavior and zoom.
- A family of similar panels may indicate repetition. Inspect whether the user needs to compare or select them. Similar shapes can be intentional.
- Style inventories show variety. Distinct sizes, radii and gradients are not defects by themselves. Compare roles, token values and the brand system.
- Automated copy matches cover a small set of phrases. Treat them as prompts for an editorial read. Do not flag user-generated text or quotes by default.

## Reproduction discipline

1. Use the same test data, browser, route state and widths. Pause time-varying fixtures where possible. Check image and font loading and the signed-in state.
2. Compare the screenshots and inspect the first affected component. Look for missing data, focus styling and accidental crop changes.
3. Manually exercise keyboard order, hover, touch behavior, text zoom, validation and overlays. Try long German labels, Turkish casing and Arabic RTL where supported.
4. Record one real improvement and one regression risk. Identify any signal deliberately retained and the reason.

The collector takes one viewport screenshot per width and inspects the main document. It does not cover closed shadow roots, embedded documents, inaccessible routes, transient menus, device emulation, color contrast or every dynamic state. A screenshot-only review cannot verify DOM semantics.
