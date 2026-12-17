# Shared agent skills

This repository vendors complete skill directories under `skills/` so a checkout is sufficient for Codex. Do not install a second copy of the same skills globally for this repo.

| Source | Pinned revision | Imported directories | License |
| --- | --- | --- | --- |
| [mattpocock/skills](https://github.com/mattpocock/skills/tree/0cf239c83ccd814b53e8d526dd7bef0e9a49aca3) | `0cf239c83ccd814b53e8d526dd7bef0e9a49aca3` | Individual skill folders in `skills/engineering/` and `skills/productivity/` (27 total) | [MIT](LICENSE-Matt-Pocock.txt) |
| [cursor/plugins: pstack](https://github.com/cursor/plugins/tree/21fd23b108e61ccfbc99f48a07a3168dbec8e052/pstack) | `21fd23b108e61ccfbc99f48a07a3168dbec8e052` | `pstack/skills/create-verification-skill` and `pstack/skills/maintain-verification-skill` | [MIT](LICENSE-Pstack.txt) |

Matt's folders are imported without modification. The repo-specific setup lives in [AGENTS.md](../AGENTS.md) and `docs/agents/`. Poteto's workflow uses Codex `$skill-name` syntax and `.agents/skills/`, routes an existing verification skill to maintenance, and keeps maintenance local unless remote changes are explicitly authorized. The generator's example map is retained. [`verify-reel-1990`](skills/verify-reel-1990/SKILL.md) is project-owned, not an upstream skill.

## Update

Choose a new full upstream commit SHA. Import the same skill directories to a temporary location first (for example, with Codex's `skill-installer` and its `--ref`, `--path`, and `--dest` options). Compare the result before replacing tracked copies, retain the licenses and supporting files, and reapply the documented Poteto adaptations. Update the pins above, verify Codex discovery and local references, then run the project verification smoke. Don't use a global update command over the vendored copies.
