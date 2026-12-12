# The Nook

A standalone, first-person island portfolio by Paul Hendrie. This prototype uses Three.js, procedural geometry and a local project catalogue. It has no runtime dependency on the Hideaway.

## Run

Use Node 22 or newer. Run `npm ci` and `npm run dev`, then open the local address printed by esbuild. Run `npm run build` to produce a self-contained `dist/index.html`. Open it directly or serve the dist folder as a static site. External project links require an internet connection.

## Explore

- Walk with WASD, or use up/down and turn with left/right. Hold Shift to move faster. Drag to look. Tap the ground to move in a straight line until blocked.
- On touchscreens use the lower-left joystick and drag elsewhere to look.
- E or the action button interacts with nearby exhibits. Tap the microphone, draft, chalkboard or model directly when close.
- Map (M) shows your position and heading. Select a numbered pin or use the buttons below the map to jump to a landmark. Projects (G) searches all 31 entries. Escape closes a panel. The village opens at sunset. The light button cycles through night, day and sunset. The note toggles optional synthesised harbour and fireplace sounds.

Start at the jetty. The harbour guide offers four shortcuts, and Pip the dog will stop for a pat. Enter the school on the left or the workshop on the right. Walk north between them, then head east across the bridge for the four multiplayer tables or west to the shipyard. Follow the ridge to the orchard and lighthouse.

## Lighthouse

Choose Lighthouse on the map or walk up the ridge. Use the nearby action to take the spiral staircase or jump to the balcony. The 96 steps follow the tower wall. Forward and back control progress. On touchscreens you can also tap once to walk automatically and tap again to stop. The stair options let you finish or leave at any point.

On the balcony, choose Telescope & descent. The telescope has free look and four landmark bearings. Use the on-screen arrows or [ and ] to change bearing. Close it with Escape or the action button. Choose Walk down or Return to the footpath to leave.

## Scope

The school, workshop, shipyard, shop and inn have walk-in interiors. Each of the seven shipyard plinths leads to a different space game. The inn has a game directory inside and four outdoor tables. The shop features existing projects. The institute and fort are exterior studies. The lighthouse has a guided stair climb and an optional direct jump to its viewing gallery. The keeper, oak and two spacecraft use original GLB models. Pip is built in code. There is no checkout, shared village session or escorted walking tour.

## Scene modules

- `main.js` builds the island, handles navigation, lighting and the project directory.
- `interiors.js` places furniture, collision footprints and exhibit prompts.
- `life.js` animates the dinghies and Pip, and creates the optional soundscape.
- `atmosphere.js` provides the foliage, sky, sea, lanterns and lighthouse beam.
- `headland.js` builds the spiral staircase, lookout, ridge, fort, distant coastline and interactive SVG map.
- `waterfront.js` builds the belfry, fanlight, workshop canopy and climbing flowers.
- `materials.js` reads the generated four-panel texture atlas in `surfaces.webp` and creates the contact shadow mask. Esbuild embeds the atlas in both the dev bundle and the standalone page.

The independent snapshot in items.json uses the original catalogue order for display groups in main.js. Keep that order when editing. A null URL opens a preview only. Publishing changes here does not change the linked apps.

## Laptop graphics

The gear menu offers Auto, Light, Balanced and High. Auto starts on Light for devices reporting four or fewer logical processors or 4 GB or less of memory. Other devices start on Balanced. Two sustained slow samples below 27 fps reduce detail. Five above 54 fps increase it. Open menus and hidden tabs are excluded. A manual setting persists where browser storage is available.

Light caps the drawing buffer at 610,000 pixels and skips dynamic shadow maps and bump mapping. Balanced and High allow 1.12 and 2.2 million pixels respectively. All three share navigation, exhibits and collision geometry. If WebGL 2 cannot start or the graphics context is lost, a searchable project directory remains available.

Run `npm run models` to rebuild the four embedded GLBs from `art/model.mjs`. The shared oak canopy uses the generated cutout in `canopy.webp`. The shipped assets are included in the standalone build.
