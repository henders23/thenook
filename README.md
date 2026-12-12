# The Nook

A standalone, first-person island portfolio by Paul Hendrie. This prototype uses Three.js, procedural geometry and a local project catalogue. It has no runtime dependency on the Hideaway.

## Run

Use Node 22 or newer. Run `npm ci` and `npm run dev`, then open the local address printed by esbuild. Run `npm run build` to produce a self-contained `dist/index.html`. Open it directly or serve the dist folder as a static site. External project links require an internet connection.

## Explore

- Walk with WASD, or use up/down and turn with left/right. Hold Shift to move faster. Drag to look. Tap the ground to move in a straight line until blocked.
- On touchscreens use the lower-left joystick and drag elsewhere to look.
- E or the action button interacts with nearby exhibits. Tap the microphone, draft, chalkboard or model directly when close.
- Places (M) jumps to a landmark. Projects (G) searches all 31 entries. Escape closes a panel. The moon toggles night lighting.

Start at the jetty. Enter the school on the left or the workshop on the right. Walk north between them, then head east across the bridge for the four multiplayer tables or west to the shipyard. Follow the ridge to the orchard and lighthouse.

## Scope

The school and workshop have walk-in interiors. The other buildings are exterior studies with nearby interactions. The lighthouse offers a direct jump to its viewing gallery. The ship model is an original proxy. The shop features existing projects. There is no checkout, shared village session or guided character yet.

The independent snapshot in items.json uses the original catalogue order for display groups in main.js. Keep that order when editing. A null URL opens a preview only. Publishing changes here does not change the linked apps.
