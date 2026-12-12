# The Nook

A standalone, first-person island portfolio by Paul Hendrie. This prototype uses Three.js, procedural geometry and a local project catalogue. It has no runtime dependency on the Hideaway.

## Run

Use Node 22 or newer. Run `npm ci` and `npm run dev`, then open the local address printed by esbuild. Run `npm run build` to produce a self-contained `dist/index.html`. Open it directly or serve the dist folder as a static site. External project links require an internet connection.

## Explore

- Walk with WASD, or use up/down and turn with left/right. Hold Shift to move faster. Drag to look. Tap the ground to move in a straight line until blocked.
- On touchscreens use the lower-left joystick and drag elsewhere to look.
- E or the action button interacts with nearby exhibits. Tap the microphone, draft, chalkboard or model directly when close.
- Places (M) jumps to a landmark. Projects (G) searches all 31 entries. Escape closes a panel. The village opens at sunset. The light button cycles through night, day and sunset. The note toggles optional synthesised harbour and fireplace sounds.

Start at the jetty. The harbour guide offers four shortcuts, and Pip the dog will stop for a pat. Enter the school on the left or the workshop on the right. Walk north between them, then head east across the bridge for the four multiplayer tables or west to the shipyard. Follow the ridge to the orchard and lighthouse.

## Scope

The school, workshop, shipyard, shop and inn have walk-in interiors. Each of the seven shipyard plinths leads to a different space game. The inn has a game directory inside and four outdoor tables. The shop features existing projects. The institute and fort are exterior studies. The lighthouse offers a direct jump to its viewing gallery. Ships and characters are original procedural models. There is no checkout, shared village session or escorted walking tour.

## Scene modules

- `main.js` builds the island, handles navigation, lighting and the project directory.
- `interiors.js` places furniture, collision footprints and exhibit prompts.
- `life.js` animates the dinghies and Pip, and creates the optional soundscape.
- `atmosphere.js` provides the foliage, sky, sea, lanterns and lighthouse beam.
- `waterfront.js` builds the belfry, fanlight, workshop canopy and climbing flowers.
- `materials.js` reads the generated four-panel texture atlas in `surfaces.webp` and creates the contact shadow mask. Esbuild embeds the atlas in both the dev bundle and the standalone page.

The independent snapshot in items.json uses the original catalogue order for display groups in main.js. Keep that order when editing. A null URL opens a preview only. Publishing changes here does not change the linked apps.
