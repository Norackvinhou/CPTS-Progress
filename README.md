# CPTS Progress Dashboard Web App

Local React/Vite dashboard for Norackvinhou's Hack The Box CPTS study progress.

## What It Shows

- Overall CPTS progress and current learning boundary.
- All 28 official HTB Academy Penetration Tester modules.
- Clean lab write-ups for known labs without raw flags or passwords.
- Cheat sheet with commands grouped by usage and by module.

## Run Locally

Use the bundled Node/pnpm runtime from Codex or any local Node.js installation.

```bash
pnpm install
pnpm build
pnpm preview
```

The verified preview server for this build is available at:

```text
http://127.0.0.1:4174/
```

## Refresh Data From Notion

This app does not connect to Notion directly in the browser. To refresh it, ask Codex to pull the latest CPTS Notion notes and update:

- `src/data/modules.js`
- `src/data/labs.js`
- `src/data/commands.js`

Keep lab data study-safe by summarizing methodology and commands without copying raw flags, final answers, or passwords.
