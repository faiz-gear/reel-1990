# Save, export and resume

The game saves progress locally and can download all three slots and the film library as one JSON backup. Reloading the same built HTML in the same browser context restores the latest saved life.

## Sub-features

- `auto-save`: a newly started life appears in the first slot.
- `backup-export`: the player downloads a valid v4 backup from the archive.
- `resume`: refresh and return to the same protagonist through 「继续放映」.

## How to get to it (user POV)

- Use 「我的存档」 at the title screen, or use `S`, the in-game 「存档」 button, or 「菜单 → 存档与备份」 during play.
- In the archive choose 「导出全部」. To resume, choose 「回到标题」 then 「继续放映」, or use 「载入」 on an occupied slot.

## Driving it with Playwright

Preconditions: the built game opens in an empty offline profile with downloads enabled.

- Run `.agents/skills/verify-reel-1990/scripts/verify.cjs saves`. Start as 「验证小满」 at age zero, press `S`, and require the entry 「验证小满 · 1990 年 · 0 岁」. Capture `save-slot.png`.
- Click 「导出全部」, wait for the download, and copy it out of Playwright's temporary directory as `backup.json`. Check that the JSON is v4, has three slots, and contains the expected protagonist in slot 1 with the other slots empty.
- Click 「回到标题」, reload, and click 「继续放映」 for 「验证小满」. Require the same name in the game HUD and capture `save-resumed.png`. Confirm all evidence survives browser shutdown.

## Gotchas

- Keep the same page context when reloading. A new context or another file path need not share local storage.
- This smoke does not import a backup, overwrite an occupied slot, or migrate a 2.1 save. Use `node tests/recovery.mts` for current-format import and rollback.
