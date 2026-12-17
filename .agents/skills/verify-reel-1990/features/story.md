# Start a life and make a story choice

The player casts a protagonist, starts at birth and resolves the opening story through a visible choice.

## Sub-features

- `cast-newborn`: set the protagonist's name and begin at age zero.
- `story-choice`: choose an available opening action and see the settled receipt.

## How to get to it (user POV)

- On an empty profile, click 「开始人生」. An existing profile offers 「开启新人生」 as a separate path.
- In the game, click a numbered story option, or press its corresponding number key with no dialog or text field focused.

## Driving it with Playwright

Preconditions: doctor passes on the local built game; the disposable profile has no save.

- Run `.agents/skills/verify-reel-1990/scripts/verify.cjs story`. Click 「开始人生」, fill 「姓名」 with 「验证小满」, select 「开局」 as `0`, and click 「放映这一生」. The HUD shows the named protagonist.
- Capture the opening story, click the first enabled option in `.story.pending`, then require 「已收进手记」 in `.story.settled`. The trace identifies the title and option; compare `story-before.png` with `story-settled.png`.

## Gotchas

- The randomly selected opening title and option labels can vary. Assert the visible transition, not a particular event text.
- The scripted route proves the mouse entry and newborn path; it does not prove every starting age, keyboard path, or story outcome.
