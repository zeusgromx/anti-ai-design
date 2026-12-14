[![Anti AI Design](docs/assets/cover.jpg)](https://zeusgromx.github.io/anti-ai-design/?lang=en)

# Anti AI Design

A design review skill for **Claude Code, Codex and Cursor**. Give your agent a way to explain why a page feels generic, change it without losing its identity and check the result in a browser.

[**Try the before / after demo ↗**](https://zeusgromx.github.io/anti-ai-design/?lang=en) · [See a real report](https://zeusgromx.github.io/anti-ai-design/reports/after/) · [Read the skill](skills/anti-ai-design/SKILL.md) · [Türkçe](docs/tr.md)

[![Design checks](https://github.com/zeusgromx/anti-ai-design/actions/workflows/review.yml/badge.svg)](https://github.com/zeusgromx/anti-ai-design/actions/workflows/review.yml)
[![MIT](https://img.shields.io/badge/license-MIT-191916)](LICENSE)

## Install

Use Node.js 22.20 or later for the [skills installer](https://github.com/vercel-labs/skills).

```sh
npx skills add zeusgromx/anti-ai-design --skill anti-ai-design
```

Choose your agent and project in the installer. For a manual install, copy the entire [anti-ai-design folder](skills/anti-ai-design) into your agent's skills directory. Keep the references and scripts beside the skill.

| Agent | Project directory | Example request |
| --- | --- | --- |
| Codex | `.agents/skills/anti-ai-design/` | `$anti-ai-design Review the pricing page. Leave the code unchanged.` |
| Claude Code | `.claude/skills/anti-ai-design/` | `/anti-ai-design Refine the checkout. Preserve validation and tracking.` |
| Cursor | `.agents/skills/anti-ai-design/` | `Use anti-ai-design to improve this dashboard for keyboard users.` |

## See the same chair twice

[<img src="docs/assets/forma.webp" alt="A wine-red wool chair with walnut supports" width="270" align="right">](https://zeusgromx.github.io/anti-ai-design/?lang=en)

The [first page](https://zeusgromx.github.io/anti-ai-design/?lang=en&view=before) sells a mood. The [second page](https://zeusgromx.github.io/anti-ai-design/?lang=en&view=after) makes it easier to inspect the chair.

- **Hierarchy.** The model name replaces “Elevate your space”.
- **Scale.** The same photograph now shows the weave and walnut grain.
- **Grouping.** Color, fabric and wood move from three separate panels to one line near the price.

Add the chair to the bag, switch versions and change languages. The selection survives both changes. This is a fictional product. No payment or order is submitted.

<br clear="right">

### Explore in ten languages

[English](https://zeusgromx.github.io/anti-ai-design/?lang=en) · [Türkçe](https://zeusgromx.github.io/anti-ai-design/?lang=tr) · [Deutsch](https://zeusgromx.github.io/anti-ai-design/?lang=de) · [Español](https://zeusgromx.github.io/anti-ai-design/?lang=es) · [Français](https://zeusgromx.github.io/anti-ai-design/?lang=fr) · [Português](https://zeusgromx.github.io/anti-ai-design/?lang=pt) · [Русский](https://zeusgromx.github.io/anti-ai-design/?lang=ru) · [日本語](https://zeusgromx.github.io/anti-ai-design/?lang=ja) · [简体中文](https://zeusgromx.github.io/anti-ai-design/?lang=zh) · [العربية](https://zeusgromx.github.io/anti-ai-design/?lang=ar)

## Three ways to use it

**Review a screenshot**

> Review the attached mobile page. Name one design choice worth keeping. Identify the first decision a buyer cannot make and show me where the evidence is. Do not edit files.

**Refine an existing page**

> Redesign the product detail page in this project. Keep prices, variants, localization, analytics events and cart logic intact. Compare the same item at 390 and 1440 pixels before and after.

**Build a new interface**

> Build an order queue for a small fulfillment team. The first decision is which shipment is overdue. Include an empty state, a failure with retry and a long customer name. Keep keyboard navigation intact.

## Collect browser evidence

The skill works with screenshots and source alone. For local capture, clone the repository and use **Node.js 22.15+** with Chrome, Chromium or Edge. No npm packages are needed by the collector. Set `CHROME_PATH` if the browser lives in a custom location.

```sh
git clone https://github.com/zeusgromx/anti-ai-design.git
cd anti-ai-design
npm run examples
```

Open `docs/reports/after/index.html` to inspect the bundled example. The command writes fresh folders and refuses to overwrite previous runs. For the local comparison site run `npm run demo` and open [localhost](http://127.0.0.1:4173).

### Review your project

Start your local app on port 3000. Run these commands from the cloned repository, applying your design changes between captures.

```sh
npm run audit -- http://localhost:3000 --out .design-review/before
```

```sh
npm run audit -- http://localhost:3000 --out .design-review/after --baseline .design-review/before/report.json
```

Each run produces **HTML, JSON and viewport screenshots**. Use `--widths 390,768,1440` on both commands to change the defaults. The comparison lists signal counts per width and copies matching baseline JPEGs into the new report for side-by-side inspection.

| Evidence | Interpretation |
| --- | --- |
| Horizontal overflow and clipped controls | Check wrapping, truncation and hidden content |
| Compact targets and small text | Inspect touch use, zoom and legibility |
| Wide paragraphs and tight leading | Check actual line breaks and reading rhythm |
| Repeated panels and generic phrases | Ask whether each element helps the user decide |
| Fonts, radii, shadows and gradients | Inspect consistency with the brand and neighboring screens |

The collector reports observations. It cannot establish authorship, certify accessibility, or measure conversion impact. A lower count may simply mean a missing component. Do not remove useful UI to chase a score.

**Privacy.** Use disposable local pages and synthetic data. The capture process launches a fresh browser profile and stores files locally. Page scripts may still contact external services. Screenshots can contain private information. Keep your reports out of source control.

## Inside the skill

[Review passes](skills/anti-ai-design/references/review.md) · [Six design contexts](skills/anti-ai-design/references/directions.md) · [Measurement guide](skills/anti-ai-design/references/measurement.md) · [Contributing](CONTRIBUTING.md) · [License](LICENSE)

The browser runner adapts the MIT-licensed [Break Your Own App](https://github.com/zeusgromx/break-your-own-app) by Mustafa Işık. The sample chair and cover artwork were generated for this project.
