# The Nook

A standalone, first-person island portfolio by Paul Hendrie. This prototype uses Three.js, procedural geometry and a local project catalogue. It has no runtime dependency on the Hideaway.

## Run

Use Node 22 or newer. Run `npm ci` and `npm run dev`, then open the local address printed by esbuild. Run `npm run build` to produce the static site in `dist/`. Serve that folder with its music subfolder, or open the self-contained `dist/The-Nook.html` for offline use. External project links require an internet connection.

## Explore

- Walk with WASD, or use up/down and turn with left/right. Hold Shift to move faster. Drag to look. Tap the ground to move in a straight line until blocked.
- On touchscreens use the lower-left joystick and drag elsewhere to look.
- E or the action button interacts with nearby exhibits. Tap the microphone, draft, chalkboard or model directly when close.
- Map (M) shows your position and heading. Select a numbered pin or use the buttons below the map to jump to a landmark. Projects (G) lists all 31 entries under the building each one lives in, and searches by project, tag or place. Escape closes a panel. The village opens at sunset. The light button cycles through night, day and sunset. The music note toggles music and the speaker toggles village sounds. Use the gear icon for separate volume controls.

On your first visit, a short boat ride takes you to the jetty. Skip it with Escape or Skip. Reduced motion bypasses the automatic ride. Choose Replay the boat arrival on the map to watch again.

Meet Paul at the jetty. Paul Hendrie offers a nine-stop tour and six shortcuts. Choose Show me around to start, or explore on your own. Use Ask Paul to return to the guide. Movement collapses the tour into a badge which lets you resume or end it. Pip the dog will stop for a pat. Enter the school on the left or the workshop on the right. Walk north between them, then head east across the bridge for the four multiplayer tables or west to the shipyard. Follow the ridge to the orchard and lighthouse.

## Ask Paul

Choose Ask Paul at the welcome card or from the village badge. Try “I teach academic writing to four students”, then “Another option”, “Compare the two” or “What about on my own?”. Use “What’s nearby?” for the nearest landmark. Project buttons open details, previews or the relevant location. Expand Tour & village shortcuts for the original tour.

The guide matches questions against local topics, the catalogue and authored suggestions. It handles project and village questions within that scope. It keeps up to eight exchanges in the page’s memory. Start over or reload to clear the conversation. No questions are sent to a server. Run `node --test` to check the guide and sound behaviour.

## Try a project in the village

Open Projects and choose **Try here** to jump to one of five interactive previews. Each project also keeps its link to the full experience.

- **Speakathon** offers 30 seconds of speaking practice and a follow-up question. Recording is optional. The browser keeps the clip locally for playback and releases the microphone when you finish or close the activity. You can practise without a microphone.
- **Analytica** lets you annotate three sentences from a fictional study and compare your notes with a tutor’s comments. Notes last until you close the activity.
- **Broadside** challenges you to protect your fleet through three waves by selecting port or starboard shields.
- **Starship Explorer** lets you turn the workshop’s Mistral scout and inspect the flight deck and engines.
- **Banners of Caldris** lets you march the Royal Lions to the bridge and roll for control of the frontier.

Look for the globe and speaking desk in the schoolhouse, blueprints in the workshop, the lifting gantry in the shipyard, sealed letters in the study and the candlelit hearth in the inn. Interior details are grouped by room and hidden at a distance.

## Institute of Discovery

Use the map, the entrance on the north side of the square or Paul’s tour. Choose a station and drag or use the left and right arrows to turn its model. The five exhibits cover an animal cell, breathing, electricity generation, Britain and a pendulum. The controls change the model and reveal a short explanation. Pause motion stops the moving demonstrations. Reduced motion starts them paused. Escape or Village returns to the square.

The exhibits are simplified teaching illustrations. The energy sequence shows energy transfer without modelling reactor dynamics. The pendulum uses the small-angle approximation. The map uses modern coastline data for orientation and approximate historical markers.

The hall shares the village renderer and builds each model on its first visit. The coastline in `art/britain.json` is derived from Natural Earth 1:50m via world-atlas 2.0.2, with coordinates rounded to four decimal places. See `art/Atlas-LICENSE.txt`.

## Paul’s Study and the Old Fort

Walk into the house across from the shop or choose Paul’s Study on the map. Tap the notebook to turn through three short entries. The left bookcase holds the tools for tutors and teachers. The right one opens the whole collection. Both stops are on Paul’s tour.

At the Old Fort, use the central doors to enter the strategy room. Drag or use the left and right arrow keys to rotate the kingdom. Select the blue castle for Banners of Caldris, the regiments for Fantasy Battle or the frontier keep for an Iron Price preview. Kingdom restores the full view. Escape and the Old Fort button return to the gate.

The study furniture uses the village’s existing instance batches. The strategy room is built on first entry and shares the village renderer.

## Broadside dry dock

Choose Shipyard on the map. Tap the suspended display or use the action button at the entrance. In the dry dock, drag or press the left and right arrows to orbit. Choose a preset to examine the bridge, hull or engines. Power up lights the six engines. Play Broadside opens the game in a separate tab. Use Escape or the Shipyard button to return to your original position. The seven smaller exhibits and central game directory remain inside the hall.

The dock shares the existing renderer and flagship geometry. Its scenery is built once on first use. The village pauses while the dock is open.

## Lighthouse

Choose Lighthouse on the map or walk up the ridge. Use the nearby action to take the spiral staircase or jump to the balcony. The 96 steps follow the tower wall. Forward and back control progress. On touchscreens you can also tap once to walk automatically and tap again to stop. The stair options let you finish or leave at any point.

On the balcony, choose Telescope & descent. The telescope has free look and four landmark bearings. Use the on-screen arrows or [ and ] to change bearing. Close it with Escape or the action button. Choose Walk down or Return to the footpath to leave.

## Scope

The school, workshop, shipyard, shop and inn have walk-in interiors. Each of the seven shipyard plinths leads to a different space game. The inn has a game directory inside and four outdoor tables. The shop features existing projects. The Institute opens a separate exhibition hall. The fort opens a separate interactive tabletop. The lighthouse has a guided stair climb and an optional direct jump to its viewing gallery. Paul, the oak and two spacecraft use original GLB models. Paul is sculpted in `art/paul.mjs` from blended forms (face, hair, hands and clothes) and meshed by `art/sculpt.mjs`; the scenery models come from `art/model.mjs`. Run `npm run models` to rebuild them. Pip is built in code. There is no checkout, shared village session or continuous follow-the-guide walk.

## Finding things

Every project has one home. `districts.js` is the single list: seven buildings, a theme for each, and the projects inside in display order. The Projects directory, the map legend, the guide, the building plaques, the fingerposts and the village board all read it, so a project is in the same place however a visitor looks for it. Run `node --test` after editing; `districts.test.js` fails if a project has no home or two.

| Building | Holds |
| --- | --- |
| Schoolhouse | Academic writing, reading and speaking |
| Workshop | Prototypes still in development (no public link yet) |
| Paul’s Study | Tools for tutors and teachers |
| Shipyard | Space games |
| Institute | Subject learning in science, history and health |
| Inn | Multiplayer classroom games |
| Old Fort | Strategy and fantasy games |

The Curious Shop is a sampler of six picks (`featured` in `districts.js`). Each pick still shows its real home.

- The heading strip at the top shows a numbered pin for each place ahead of you, in the map’s colours, and names the one you are facing with its distance.
- A project’s page says where it lives. **Take me to…** jumps to the door. **Point the way** pins that building on the heading strip until you arrive.
- `wayfinding.js` builds the five fingerposts and the village board at the landing. All arms share one texture atlas and one mesh. Arms point along the walking route. Edit the `posts` list to move or relabel them.

## Look and lighting

The village renders through an ACES filmic curve (`filmic` in `main.js`). `palette.js` grades every painted colour toward weathered paint and stone; pass new colours through `grade()` if you build meshes outside `shape()` or `assemble()`. Balanced and High light the scene from a small cube map baked from the sky shader for each time of day, which also gives the window glass its reflections. Light skips the cube map and keeps the plain sky fill. The four dedicated rooms keep their original linear look.

Append `?dev` to the address for a `window.nook` handle (`view`, `setLighting`, `renderer.info`) used for screenshots and draw-call checks.

## Scene modules

- `main.js` builds the island, handles navigation, lighting and the project directory.
- `dock.js` creates the inspection hall, lighting and camera controls.
- `lane.js` adds the waterfront stonework, windows, planted galleries and street lighting.
- `interiors.js` places furniture, collision footprints and exhibit prompts.
- `life.js` animates the dinghies and Pip.
- `atmosphere.js` provides the foliage, sky, sea, lanterns and lighthouse beam.
- `headland.js` builds the spiral staircase, lookout, ridge, fort, distant coastline and interactive SVG map.
- `waterfront.js` builds the belfry, fanlight, workshop canopy and climbing flowers.
- `materials.js` reads the generated four-panel texture atlas in `surfaces.webp` and creates the contact shadow mask. Esbuild embeds the atlas in both the dev bundle and the standalone page.

The independent snapshot in items.json uses the original catalogue order for display groups in main.js. Keep that order when editing. A null URL opens a preview only. Publishing changes here does not change the linked apps.

## Laptop graphics

The gear menu offers Auto, Light, Balanced and High. Auto starts on Light for devices reporting four or fewer logical processors or 4 GB or less of memory. Other devices start on Balanced. Two sustained slow samples below 27 fps reduce detail. Five above 54 fps increase it. Open menus and hidden tabs are excluded. A manual setting persists where browser storage is available.

Light caps the drawing buffer at 610,000 pixels and skips dynamic shadow maps and bump mapping. Balanced and High allow 1.12 and 2.2 million pixels respectively. All three share navigation, exhibits and collision geometry. If WebGL 2 cannot start or the graphics context is lost, a searchable project directory remains available.

Run `npm run models` to rebuild the four embedded GLBs from `art/model.mjs`. The shared oak canopy uses the generated cutout in `canopy.webp`. The shipped assets are included in the standalone build.

## Waterfront and host

- `host.js` handles Paul’s welcome and guided stops. The portraits and shoulder animation use the Hideaway’s illustrated guide assets and styling under `art/Hideaway-LICENSE.txt`. The 3D version is newly modelled in `art/model.mjs` and exported as `keeper.glb`.
- `market.js` adds Mara, her cart and four rotating collections drawn from the linked projects. Keep the shelf indices in sync with items.json.
- `bay.js` animates the launch, flock and chimney smoke. Light uses three birds and skips smoke. Reduced motion freezes the new ambient movement and disables the greeting animation.

## Coastal scenery

- `landscape.js` builds the orchard floor, paths, instanced grasses and flowers, limestone headlands and architectural details. The foliage breeze respects reduced motion.
- `headland.js` uses fewer triangles for the distant hills in Light and Balanced modes. Check the skyline from the lighthouse when changing the terrain.
- `atmosphere.js` and `main.js` coordinate sky, sea and lighting across day, sunset and night. The cutter reflection is an approximation in the water shader, avoiding a second scene render.

## Meeting the villagers

- Choose **Show me around** and Paul joins you at each of the nine stops. Tap him to reopen the current stop. Finishing the tour returns him to the waterfront.
- Tap a nearby villager or use the interaction prompt to hear a recommendation. Finn fishes at the south end of the jetty, Nell reads on the orchard bench, Kit crosses between the school and workshop, and Bea walks along the shop lane.
- `residents.js` holds the character models, project recommendations, routes and animation. Keep routes clear of walls and leave room for the visitor at every map destination. Reduced motion freezes the poses and Light mode limits visibility to 14 metres.

## Character animation

Run `npm run models -- --guide` to rebuild only Paul's `art/keeper.glb`. Keep the node names in sync with `collection.js`. The greeting rotates the upper arm at the shoulder and the forearm at the elbow. On the guided tour Paul turns to present the stop instead. Blinks animate the eyes independently of the frames.

`characters.js` shares face and jacket profiles and a two-joint leg rig across the villagers. Pass the route distance in metres times 5.4 as the stride phase to `walk`. With reduced motion enabled, verify that the guide still changes locations, the walkers remain in place and the project prompts work.

## Village post and clockwork

- Choose **Map → Village post** for clues. Tap the three red seals or use the nearby action prompt. The letters can be read in any order. Progress stays in the browser under `nook.post.v1` when local storage is available.
- Once all three are found, choose **Map → Village post → Make a postcard of this view** to preview and save a JPEG. The renderer copies one frame on demand without the navigation controls.
- The Institute and Schoolhouse share a clock face showing local device time, independent of the lighting setting. Five entrances use automatic sliding panels. Reduced motion keeps them open.
- The machine on the back right bench in the Workshop has four drive settings. Stopping the gears also stops the workshop chimney. Light mode and reduced motion omit smoke. With reduced motion the gears wait for a manual start.
- `village.js` owns the doors, clocks, machine, letters and postcard capture. The shipyard entrance stays clear for the suspended display.

## Music and village sounds

Both channels start off on a first visit. The village remembers each switch and volume locally where available. Saved playback resumes on interaction. Both channels pause when the page is hidden or a schoolhouse activity opens.

The soundtrack is the original *Discovery in the Deep* from The Hideaway (`public/music/discovery-in-the-deep.mp3`). It loops at 22% by default. The hosted version loads it on demand. The offline edition embeds the same recording. Village sounds use a separate Web Audio sample bank created on first use and pause during dedicated exhibits.

- Walk from the timber jetty across the stone square. Footsteps follow actual movement and soften in the orchard. The lighthouse stairs use timber.
- In daylight or at sunset, listen for gulls near the water. The school bell rings on approach and on the quarter hour, with a cooldown.
- Turn near the cart or inn to hear the direction of the wordless chatter. The hearth crackles inside the inn. Start, stop or change the workshop machine's speed to change its ticking.
- Run `node --test sound.test.js` to check surface selection, night behaviour, bell direction and gear timing.
