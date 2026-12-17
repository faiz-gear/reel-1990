# Issue tracker: GitHub

Issues and specs live in [faiz-gear/reel-1990](https://github.com/faiz-gear/reel-1990/issues). Target it explicitly with `gh -R faiz-gear/reel-1990 …`. Treat PRs as a separate surface.

**PRs as a request surface: no.**

- Read a ticket: `gh issue view <number> -R faiz-gear/reel-1990 --json number,title,body,labels,comments`.
- List the queue: `gh issue list -R faiz-gear/reel-1990 --state open`, with the relevant label filters.
- When asked to publish to the issue tracker, create a GitHub issue. A request to plan, read, or verify does not authorize creating, commenting on, labelling, or closing an issue. Do not write to the skill's upstream repository.
- Use native GitHub sub-issues and blocking dependencies when available. Otherwise put `Part of #<parent>` or `Blocked by: #<blocker>` in the child issue. A ticket is ready when none of its blockers is open.

For `$wayfinder`, a map is a `wayfinder:map` issue; its child issues use `wayfinder:<type>` (`research`, `prototype`, `grilling`, or `task`). Read open children in order and pick the first unblocked one. When authorized to claim it, assign it to the driver. When resolving it, record the outcome on the issue and add a pointer in the map's decisions section. If a required label is missing, report it before making an unapproved remote change.
