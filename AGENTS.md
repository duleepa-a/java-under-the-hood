# Contributor instructions

Read and follow [Docs/AGENTS.md](Docs/AGENTS.md) and the documentation linked in
[README.md](README.md) before changing this project. The canonical product and
engineering requirements live in `Docs/`.

The current implementation covers Phases 0 through 5. See
[Docs/SOURCE_ANALYSIS.md](Docs/SOURCE_ANALYSIS.md) for the source-analysis boundary.
The educational simulator's exact subset is documented in
[Docs/SIMULATION.md](Docs/SIMULATION.md). Recorded visualization is described in
[Docs/VISUALIZATION.md](Docs/VISUALIZATION.md), and usability verification in
[Docs/QUALITY.md](Docs/QUALITY.md). Real JVM execution remains a separate future
milestone requiring a tracing protocol and isolated execution design.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
