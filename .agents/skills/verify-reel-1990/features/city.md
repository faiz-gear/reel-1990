# Explore the city and interact with a scene

The player opens the city map, returns home through a landmark, and reaches the desk activity through a scene marker.

## Sub-features

- `open-city`: show the city's map and accessible landmarks.
- `visit-home`: enter 「住处」 and open the desk interaction.

## How to get to it (user POV)

- During play, click 「城市地图」 in the scene bar or press `M` with no dialog open.
- Choose 「住处」 on the map. 「家里」 in the scene bar is also a direct way home. Click the scene's 「书桌」 marker.

## Driving it with Playwright

Preconditions: start the game at age zero in a fresh profile; keep scene markers visible.

- Run `.agents/skills/verify-reel-1990/scripts/verify.cjs city`. Click the button named 「城市地图」 and require a dialog whose name begins with 「逛逛」, containing 「住处」. Capture `city-map.png`.
- Click 「住处」, wait for the map to close, then click `.hot[aria-label="书桌"]`. At age zero, require the 「够到书桌」 dialog and its 「抓一支铅笔」 option. Capture `city-desk.png` and press Escape to close the dialog.

## Gotchas

- Clicking a marker can animate movement before opening its dialog; wait for the dialog instead of adding a fixed sleep.
- Destinations and activity choices change with age. This route does not establish adult landmark access, the `M` shortcut, or an activity's effect after selecting it.
