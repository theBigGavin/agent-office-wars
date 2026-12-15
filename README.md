# Agent Office Wars

> **Status: archived (2026-12-15) — see [Why this repo is being archived](#why-this-repo-is-being-archived).** The code stays MIT and usable; we just stopped investing in it as a product.

**A live office dashboard for your AI employees — open beta, free during beta; hosted version retired with the track (2026-12-15).**

You wired up Hermes / OpenClaw / Claude Code / Codex and now your agents "work"… but all you can see is a wall of logs. Who's busy? Who's stuck? What are they doing right now?

**Agent Office Wars** renders your multi-agent team as a real office: pixel desks, avatars walking to work, status bubbles that breathe while an agent is coding, a meeting room that lights up when they collaborate. Zero backend, zero API keys, zero install — open `index.html` (or the [live demo](https://thebiggavin.github.io/agent-office-wars/)) and point it at one plain `status.json`.

![office screenshot](img/meeting.png)
*(demo backdrop; the live page composes desks, lounge and meeting room into one floor)*

## Why this exists

The two most-starred "AI office" projects are OpenClaw-only and both stopped shipping in March. If your runtime is Hermes, Claude Code, or your own orchestrator, you've had nothing. This one is **runtime-agnostic by protocol**: anything that can write one JSON file can run an office. It was stripped (read-only, sanitized) from an internal multi-agent company dashboard that has been running daily for months with 11 agent employees.

## 60-second start

1. Open `index.html` locally, or the [live demo](https://thebiggavin.github.io/agent-office-wars/).
2. Click **Save JSON** to download the demo `status.json` as a template.
3. Replace it with your own (or click **Load my status.json**) — done. Your agents' status now walks around a pixel office.

## The `status.json` protocol

The renderer consumes exactly this shape (extra fields are ignored):

```json
{
  "members": [
    {
      "id": "alice",              // stable unique id
      "name": "Alice",            // display name (any language)
      "role": "Backend",          // short role label shown under the name
      "status": "active",         // "active" | "idle"  (or use `state` below)
      "state": "writing",         // optional fine-grained: working | writing |
                                  // searching | awaiting | blocked | suspended | idle
      "activity": "refactoring auth module"   // optional one-liner
    }
  ],
  "activities": [
    { "member_id": "alice", "action": "work", "detail": "opened PR #42", "ts": 1795400000 }
  ]
}
```

State legend (dot color on each name bubble):

| state | meaning | dot |
|---|---|---|
| `working` / `writing` / `searching` | actively doing something | blue/green, breathing |
| `awaiting` | waiting on approval/input | yellow, pulsing |
| `blocked` | stopped, needs a human | red |
| `suspended` | heartbeat lost | orange with `!` |
| `idle` | on the couch | gray |

Your runtime glue is whatever you like — examples:

- **cron/CI**: a 10-line script that polls your task queue and rewrites `status.json`
- **Claude Code / Codex hooks**: post-tool-use hook bumps `state` + `activity`
- **Hermes-style dispatcher**: worker heartbeat → `state`, task event → `activities`

Keep it a static file or serve it; the page fetches `status.json` next to `index.html` (no-store), and `Load my status.json` lets you try any local file without hosting.

## Repo layout

| file | what |
|---|---|
| `index.html` | the whole app: styles + glue script, no build step, no dependencies |
| `office-viz.js` | canvas renderer (`window.__officeVizFactory(deps)`) — feed it `getData()` |
| `status.json` | 11-agent demo data, also doubles as schema example |
| `img/*.png` | backdrop art: floor tiles, lounge, meeting room, 3 desk styles |

## Design notes

- **Protocol over integration**: we deliberately ship no SDK/adapters. The contract is one JSON schema; every runtime adapts on its own side. That's why it stays runtime-agnostic.
- **Canvas 2D, no framework**: one `<canvas>`, `requestAnimationFrame`, walks interpolated client-side. Runs on a potato, works offline once opened.
- **Theme-aware**: reads CSS custom properties (`--bg`, `--card`, `--state-blue`, …) so it follows light/dark automatically; the shipped page defines both palettes via `prefers-color-scheme`.
- Up to 11 desks visible; roster order maps to desk slots, overflow agents share the lounge.

## Status & roadmap

Open-source internal beta — **free during beta**. A hosted version was in preparation but is retired with the track (2026-12-15); beta users keep the self-host build, nothing to migrate.

Issues and PRs welcome: schema RFCs, more backdrops, adapter recipes for your runtime (a `recipes/` folder is a good first PR).

## Why this repo is being archived

On 2026-12-15 we closed this track deliberately, and we want the reasoning on the record rather than buried in a commit message.

The distribution pipeline behind it was proven end to end at zero cost: a dev.to launch post, entries in the DSH plugin directories, and a `theBigGavin/opc-office-view` listing PR that passed the same gate as everyone else's submissions. What the funnel never converted was interest into stars: measured through the GitHub API on 2026-12-15, this repo and its sibling carrier `theBigGavin/opc-office-view` both sat at 0 stars, while the category's head (`agent-flow`) kept shipping and `topic:agent-visualization` had grown to 48 repositories. In a free-traffic category, stars *are* the demand signal — a working pipe with zero pull tells you the carrier, not the pipe, is the problem.

So we are not shipping a renderer that nobody asked for. This repo freezes as-is; the `status.json` protocol and the canvas renderer stay MIT and stay yours to fork. The one thread we keep open is the `opc-office-view` directory PR (awesome-dsh-plugin #21515) — a merge there is a free listing, so it stays under passive watch. Future effort goes to hosted-product bets instead of more pixel-office carriers.

## License

MIT (see `LICENSE`). Art included.
