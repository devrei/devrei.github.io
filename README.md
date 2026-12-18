# devrei.github.io

The source for [devrei.github.io](https://devrei.github.io/), a small static
portfolio landing page linking to selected projects.

No build step is required. Serve the repository root with any static server:

```sh
python3 -m http.server 8000
```

The site is deployed by GitHub Pages from the `main` branch.

## Structured portfolio data

[`portfolio.json`](portfolio.json) contains the site identity, hero, capability
groups, featured order, all project content, principles, links and image metadata.
It is the planned input for a future portfolio compiler. The current static HTML
still renders the live site, so content changes must remain in sync until that
compiler replaces the handwritten markup.

## Portfolio publishing tools

- The theme follows the system preference on first visit. The sun/moon toggle
  switches to an explicit light or dark mode and saves that choice locally.
- Print / PDF opens the browser print dialog with an ink-friendly full-portfolio
  layout. Each detailed project also gets its own Print project action.
- Copy summary builds plain text from the existing project heading, description
  and links. Keep those fields meaningful; there is no duplicate export content
  to update.

The CSS is split by responsibility:

- `styles/tokens.css` owns light, dark and system-aware design tokens.
- `styles/site.css` owns the screen layout and components.
- `styles/accessibility.css` owns reduced-motion and forced-color overrides.
- `styles/print.css` owns full-portfolio and single-project printing.

## Capability counts

The hero counts cover the projects in Selected work, including their data
pipelines and AI tools. Update the counts in `index.html` when that set or a
project's capabilities change:

- Go: numcheck, Memory Arena, Hwatu Arena, Northstar.
- TypeScript: numcheck, Memory Arena, Hwatu Arena, Hangul, Community, Ring of Fire, Editorial Planner.
- Python: Agent Toolbench, Ring of Fire, Appliance Usage.
- Agents: Memory Arena, Hwatu Arena, Northstar, Agent Toolbench, Ring of Fire, Appliance Usage.
- MCP: Memory Arena, Hwatu Arena, Agent Toolbench, Appliance Usage.
- Evaluation: numcheck, Memory Arena, Hwatu Arena, Hangul.
- Vision: Memory Arena.
- Structured generation: Hwatu Arena (optional schema-constrained moves), Editorial Planner, Job Lens.
- React: Memory Arena, Hwatu Arena, Hangul, Agent Toolbench, Community, Ring of Fire, Editorial Planner.
- HTMX: Northstar.
- WebAssembly: Hwatu Arena, Ring of Fire.
- DuckDB: Ring of Fire.
- Desktop: Editorial Planner, Job Lens.
