# Prop Panic • Phase 12

## Getting started

Choose **Play hunt** to open the Hunt Pass. Pick a grade, then a numbered theme or unit. Grades 5 and 6 have 10 choices each. Grades 7 and 8 have 12 each. In each grade the last two are enrichment. Every choice can be replayed immediately.

**Play as guest** works without an account or the League. It uses the same 3D school, English content, station effects, badges and disguises. For team points, choose your class and name, check the team, then press **Start hunt**. On shared devices, check the name every time. To change it in a round, go through Settings, **Leave round for main menu**, then **Play hunt**. Leaving ends the hunt. The results screen can start another hunt under the same identity.

All five English stations draw from the chosen lesson. The hiding clues and school events still refer to the objects in the school. Open the map to find a station and tap its row for directions. Check marks show completed types. Both locker doors lead to the same puzzle.

**Winning** requires five hides before the third catch. **Ulti** also requires two distinct completed stations and at least 55% correct on the first attempt. Each question on the intercom and each step on the other four devices counts once. A wrong answer followed by a correction still earns the in-game effect. Leaving a station and coming back keeps the first attempt. Selecting one end of an intercom wire alone does not count. The map badge shows progress, a tick when both goals are met, or an exclamation mark for a missing ticket. The report after the hunt shows both the English result and the League reply.

## Miso’s trail

Try the main hall first. Face the lockers beside the intercom. Look for gold paw prints and a ginger cat waving from a turquoise box. Tap Miso within 5.65 metres, or centre the cat in the view and press E. The camera frames the actual perch. Read Miso’s request and tap one of the two objects, or use 1 and 2 for left and right. Use the × or Escape to leave. Closing and returning keeps the same unsolved request.

| Place | Where to look | Objects |
| --- | --- | --- |
| Main hall | Locker shelf by the intercom | Baseball cap and top hat |
| 6-C | Low bookcase beside the radio at the back | Apple and doughnut |
| Science lab | Counter under the science board | Rocket and planet |
| Library | Middle bookcase facing the returns desk | Book and key |
| 7-A | Art table near the front board | Paintbrush and palette |
| Courtyard | Bench behind the hoop on the right as you enter from the stairs | Basketball and football |

The hunt clock and Mr. Saymaz pause during the choice. A wrong pick leaves the objects available and costs no hearts. A correct one plays a short animation. If Mr. Saymaz is in the same room, within 7.4 metres of the cat, with a clear path for the sound, he turns toward Miso for 4.35 seconds. This can interrupt a chase. It cannot interrupt counting, an existing diversion, mist or an active decoy. A quiet room still counts for the badge. Each room works once per hunt. Replaying the hunt resets the six interactions.

The six optional encounters use 36 short, object-specific English requests shared across lessons. They do not enter the lesson score, award clue swaps or count toward the two station types required for Ulti. **Hide & blend** and **Free play** also let you visit the cat without being chased. The setting for random school events has no effect on these voluntary visits.

Help Miso in all six rooms across any number of hunts to earn **Miso’s friend**, badge 13. Miso then wears a gold crown. The Badges page suggests an unfinished room. The six completion flags share the existing local collection, including its session-only fallback.

### Sound and surroundings

Pinwheels turn above lockers and boards. Bubbles rise over lab flasks, steam rises from the teapot and butterflies lift off when approached in the courtyard. Each of the 12 props has a short sound that plays when it lands after hiding. These sounds and the cat’s meow use the existing sound switch. They give the player feedback without changing the seeker’s hearing.

The encounter model and prompts are in `src/miso.js`. The kitten, physical choices and animations are in `src/miso-art.js`. The controls are in `src/cat-task.js` and `src/drive.css`. The renderer reuses one cat across rooms and loads the toys for each room on first visit. Ambient details in `src/life.js` use the existing game clock. `src/foley.js` creates short sound effects locally.


## What changes between hunts

The first live route introduces the five hiding actions below. Later hunts draw five different disguises across five different rooms from 28 clues with 76 physical positions. The first destination stays near the hall. A new route skips the previous five clues. A retry after a loss restores that hunt’s original route, with a fresh set of station rewards. Finishing a hide saves the current route in this browser. A new game after reloading can therefore feel different. Route history contains only up to ten clue numbers and is shared by players on that browser. If storage is unavailable, history lasts for the current page.

The clues added in Phase 11 include rolling a basketball to centre court, placing a rocket under the atom in the science lab and hiding a teddy bear by the slide. They work with every lesson. **Hide & blend** keeps its guided practice rounds and then draws from the larger pool.

**Try a swap** by solving the intercom puzzle at the starting position. Its normal diversion still works. Tap **Props → Swap clue** to see the current and proposed hiding places. **Keep clue** costs nothing and preserves that offer. **Swap & guide** trades one credit for a different room and prop and points the way. Pick the new prop yourself. You can swap each clue once and earn one credit per distinct station type during a hunt. Repeating a puzzle earns its normal effect. A swap gives no hide credit or Ulti. The new clue must still be completed in the school.

## Teacher setup

Phase 12 uses the same League configuration and claim rules as Phase 10. If that integration is already in place, update the hosted files only. The following setup is for first-time integration.

1. Keep the server script private. In the existing English League Apps Script project, add this one entry inside `ULTI.games`. The separate v12.33.1 file already contains the entry, based on v12.33.0. If the live project has newer edits, preserve them and merge the entry alone. Preserve the teacher PIN, key and roster in the private project.
2. Deploy a new version of the **existing** Apps Script web app, keeping its URL. The game uses the same League endpoint as Wordramp. If a custom proxy has a list of allowed games, it must accept `proppanic`.
3. Publish only the files in the Vercel ZIP. Its root contains `index.html` and the four game assets. The standalone HTML is for local play. Some browsers block network requests for local files. For roster and score access use a hosted copy.
4. Verify that a named student sees the correct class team and that the active topic has the same multiplier as the other games. A real eligible win will write to Ulti_Log. Use a staging copy with a test roster for end-to-end validation without affecting live totals.

```js
proppanic: { points: { relaxed: [3], challenge: [3] }, deviceDailyWins: 6, minSeconds: 30 },
```

This game has one hunt tier. It requests arena 0 at relaxed pace. The server sets all points, the shared featured schedule, class and student limits, and the device limit. With these settings, a win earns up to 3 Ulti or 6 when the shared multiplier is ×2. The multiplier comes from League settings. No calendar or featured ID is hardcoded in the game. The private script uses ticket start time, including when the win is delivered later.

### Network and storage

- Selecting a grade requests the roster and team totals from `https://mrsaymaz.netlify.app/api/ulti`. People with the same name can be distinguished by class and team. The most recent lesson and selected student ID are saved locally. The roster and team totals are loaded on demand. Choosing Guest clears the saved ID. This is the League's name picker and provides no authentication.
- Starting a named live hunt requests a ticket bound to the game, grade, unit, student ID, team and browser device ID. A portrait rotation prompt waits before requesting the ticket. If the network fails, reconnect during the hunt. The game also retries a missing ticket at a completed station. A win without a ticket cannot be submitted.
- An eligible win saves the ticket before sending the claim. The only claim fields are the action, device and ticket. On interruption the game retries when the connection returns, when reopened or on **Retry**. Tickets in the local queue expire 47 hours after the start request. Storage restrictions can limit retries to the current tab. Caps and final refusals are shown in the report. Only a confirmed server reply can display points. Individual answers and learning logs are not sent.
- Open Settings for graphics, sound and other controls. Practice modes never earn Ulti. The badges and outfits from Phase 9.5 stay local to the browser.

## Opening and controls

On the first visit, a backpack gives itself away in the main hall. Tap **Skip** at any time. Future visits go to the main menu. Replay the opening with the circular arrow. The speaker controls sound effects. A system preference for reduced motion skips the automatic opening and stills the menu, locker and victory camera.

Confirm your Hunt Pass for the eight-second countdown. Use **Practice modes** for three untimed alternatives. You can return to the main menu from Settings during a round. Leaving ends that round. Badges and costumes already earned stay in your collection.

## Landscape controls

**On a phone**, choose a game mode. Turn the phone sideways at the prompt to start it automatically, or choose **Play in portrait**. The countdown waits for this choice. Portrait stays available for the rest of this visit. Rotation during a round preserves the clues, pauses neither the clock nor a pursuit, and clears old touches. You can pause with Settings before rotating.

- Use your left thumb on the visible stick or start a drag in the lower-left portion of the playfield. Move slightly to creep, farther for full speed. Releasing stops you. A tap still interacts with a prop or event. The **Fixed** setting restricts movement to the visible joystick.
- Drag the right side to look. The higher, wider camera moves closer near furniture and switches to first person when it cannot fit. **Level camera while moving** gently returns the tilt to its usual height after about a second of forward movement without a camera drag. It never chooses your direction. Turn it off for manual tilt. Choose Slow, Normal or Fast look sensitivity.
- Hold **Rear** or **X** to check behind you in any disguise. Your movement direction stays the same. Release to see ahead again. A chase continues while you look back. The camera icon or **V** toggles between follow and first person.
- Tap **Props** or press **C**. The hunt pauses. The gold star marks the clue's prop. The green check marks what you are wearing. Tap a picture or slide from the centre to a prop and release. You can also use the arrow keys and Enter. Tap **Grid** for the original named list. A prop that cannot fit in the current space cannot be equipped there.
- The alert dial and hearts are at the top left, the clue is at the top centre, and the map, camera and settings are at the top right. Watch for an action under the alert dial when you reach a station. **Hide** turns gold when the prop and the hiding place match.

The controls are in `src/handling.js`, `src/wheel.js` and `src/drive.css`. The title handles the orientation prompt. The movement code in `src/main.js` checks collisions on each short step, including any small sideways adjustment at a door or furniture corner. Thumb steering responds more gradually for balls and quicker for the robot. Original top speeds and keyboard movement distances are preserved. Joystick, levelling and swipe settings are stored in the current browser.


## Unlocks

All 12 original props are available immediately. The six rewards change appearance, including the inventory portrait and the wind-up copy. The movement speed, vent rules, hiding spots, clue answers and detection rules stay the same.

| Costume | Prop | How to unlock |
| --- | --- | --- |
| Sky Captain | Backpack | Complete one hiding clue in Live hunt or Hide & blend. |
| Spellbound | Book | Finish an English station. Try the intercom near the start. |
| Orbit | Basketball | Win a school event. |
| Moon Walker | Robot | Get Mr. Saymaz to follow your decoy. |
| Captain Cocoa | Teddy bear | Finish each of the five station types at least once. Both ends of the locker count as one type. |
| Royal Cone | Traffic cone | Win a live hunt. |

Each row earns a badge. In addition to Miso’s badge, six more badges reward a successful bell lure, escaping pursuit through a vent, winning all three event types, completing clues as six different props, using a bubble to prevent a catch and winning with three hearts. Distinct types count across rounds. Wrong answers and repeated actions cannot give extra credit.

**Locker** lets you preview any reward. Drag the model to turn it. Tap a thumbnail or use the arrow keys, then select **Wear disguise** to use it whenever that prop is active. **Use original** switches it back. You can equip different looks for several props at once. **Badges** shows progress and links to the corresponding costumes.

A live win brings the five props from that round onto a 3D podium. Both win and loss summaries link to newly earned costumes. You can also leave through Settings to put one on before the next round.

### Local progress

One collection is shared by players using the same browser profile on the same site. The game stores only completion flags, chosen looks and the opening preference in `prop-panic.collection.1`, alongside the existing graphics, sound and event preferences. No name, student ID, score submission or sign-in is required. Clearing site data resets progress. A local HTML file, a new hosting domain or a different device may have its own storage. When saving is blocked, the locker and badges show a session-only message. Reloading then resets the collection.

### Implementation

- `src/progress.js` defines badge thresholds and validates storage. Completion hooks are in `src/main.js` and `src/use.js`.
- `src/styles.js` builds the six coloured meshes. `src/player.js` shares them with the locker, the inventory and the decoy.
- `src/front.js`, `src/identity.js` and `src/front.css` handle the interface and wordmark. `src/show.js` uses the existing school, renderer and character clips for the intro and creates an orthographic scene for the locker and celebration. The badges screen stops rendering 3D while open.

## Playing a hunt

Solve five hiding clues before Mr. Saymaz catches you three times. The main menu starts the countdown immediately. When restarting a hunt through Settings, choose **Start hunt** or move to start counting.


On the guided route, you start as a backpack in the main hall. Move towards a row of lockers and watch for the gold star. When **Hide here** lights up, tap it. Your disguise settles into place and the extra eyes and feet disappear. Stay still until the bar fills. You can look around while hiding.

A round has five clues. Read the room and instruction at the top, then pick the object and position it in the school. The bulb gives directions. The map pauses the live hunt and shows your location and destination. In practice modes, tapping a room lets you jump there. Rounds restart on reload.

For the opening round, try these routes.

| Clue | How to try it |
| --- | --- |
| Hide a backpack beside the lockers. | Walk up to a coloured locker bank in the main hall. |
| Hide a basketball under a desk. | Choose the basketball in Props and roll up to one of the desks in 6-C. |
| Hide a book on the returns desk. | Go to the library and approach the table under the RETURNS sign. Hide to hop up beside the laptop. |
| Hide a robot on a lab bench. | Approach one of the two marked workbenches from the science lab's centre aisle. |
| Hide a traffic cone next to the stairs. | Take the main steps to the courtyard and look near the bottom step. |

Choose **Props** or tap a matching object in the school to take its form. The original stays where it is. The backpack, basketball, book, football, water bottle and pencil case can use the two vents. The wheel indicates vent access under the preview, and the grid marks these props with stripes. The plant, robot, teddy bear, traffic cone, rocket and teapot use the regular doorways. One vent connects 6-C and the library, and one connects the lab and 7-A. In practice, a map jump into a vent automatically selects the pencil case if your current prop does not fit.

You can hide on any clear, flat floor. Specific clues also offer assisted positions, including jumps onto real furniture. Each spot has an approach point, a resting pose and an orientation. Hiding with the wrong prop or at another spot gives no credit. A conspicuous prop can still attract attention. The correct placement earns progress after a 1.85-second hold following the landing. Move to cancel or leave. A raised hide returns you to your approach position.

## School events

Two new surprises can occur between the original paired-object events. The first one varies. The two then alternate with a break between them. A new surprise waits until a chase, station diversion or pending object pair has finished.

- **Lights Out** lasts 14 seconds. Watch the gold beam on the floor. Mr. Saymaz has a narrower view with a maximum range of 7.2 metres during the outage. Walls and furniture still block sight. He can hear nearby dashes. Wait for the beam to turn, then cross the hall.
- **Photo Day** gives a five-second countdown. Keep your prop still for the last second to earn an 18-second shield against one tag. You can look around. Moving or changing disguise at the last moment misses the shield without losing a heart. The camera prints a portrait made from your prop icon. The game never requests a device camera or saves a photo.

Try the first paired surprise in **Live hunt**. Stand in the main hall with the lockers on either side, let the eight-second count end, then look down the corridor towards the courtyard. The first pair appears after another 2.45 to 3.75 seconds if there is enough visible floor space. Read the short English clue and tap one of the two floating objects. On a keyboard, 1 selects the left object and 2 selects the right.

| Event | Example clue | What happens |
| --- | --- | --- |
| Paper planes | Fly the striped plane. | A flight of paper planes distracts Mr. Saymaz for 4.6 seconds. Look for his paper hat. |
| Bubble break | Pop the bigger bubble. | A shield lasts up to 24 seconds. The next tag pops it, saves the heart and gives Mr. Saymaz a foam beard for 4.2 seconds. |
| Sports day | Choose the ball for the goal. | You move 52% faster for seven seconds and Dash is ready again. If Mr. Saymaz hears the play nearby, he puts on a referee visor and pauses for 2.18 seconds. |

The paired events are optional. The hunt keeps going while you choose. A wrong tap gives a hint, leaves both objects in play and costs no hearts. Each opportunity lasts up to 13 seconds. A new event can start after a further 10 to 16 seconds of eligible play. Each shuffled set contains all three events. The same event cannot appear twice in a row. The objects can appear in the hall, classrooms, lab, library and courtyard. They wait for open ground when you are on the stairs, on the ramp or in a vent. Looking away or passing through a door can move an active pair to a new clear space without resetting its timer.

The map, menus and station puzzles pause events. The **School events** toggle in Settings turns off surprise pairs, Lights Out and Photo Day. Existing rewards keep their normal expiry. Practice modes keep their earlier rules.

## Hall bells

Look for three large gold bells on the main hall lockers. Tap a bell, or aim at a visible bell and press B. When Mr. Saymaz is within hearing distance in the hall, he breaks off the chase to investigate the bell for 4.7 seconds. The bell then finishes recharging on its 26-second timer. Failed calls leave the bell ready. The sound cannot lure him through a classroom wall. Wait for the head start, cloak or another distraction to finish before ringing. Bells are available even when school events are off.

The live results show your event wins, bells rung and bubble saves when used. The five hiding clues still decide the round.

## Five playable stations

These stations are optional in **Live hunt**. There are six marked locations because the secret locker has two entrances. The five hiding clues still determine a win. You can reach the intercom from the starting position.

| Station | School location | Action | Result |
| --- | --- | --- | --- |
| School intercom | Main hall, orange panel | Tap a question, then its matching answer. Wire all three pairs. | Mr. Saymaz spends 10 seconds following a call to the room named in the conversation. |
| Secret locker | Green panels by 6-C and the library | Tap four engraved blocks in sentence order. | Both ends unlock for the rest of the round. Tap **Travel** to use the shortcut in either direction. |
| Mist mixer | Purple panel in the science lab | Read the Turkish word and tap the matching English bottle. Fill all three chambers. | The prop becomes translucent and Mr. Saymaz cannot see it for 12 seconds, even if it changes shape. |
| Copy press | Art room in 7-A, pink panel | Clear two paper jams by tapping the misprint on each sheet. For a fruit sheet, remove carrot. | Adds two wind-up copies. Each copy matches the disguise worn when you release it. |
| Book sorter | Library, by the windows behind the sofas | Read each book and tap the shelf it belongs on. Return four books. | For 20 seconds, a dash is silent, recharges twice as fast, and moving in sight raises suspicion more slowly. |

- Tap the numbered station list on the map. A nearby station opens immediately. Farther away, the arrow guides you there. Move out of a hiding spot before operating a station.
- Reading and selecting parts pause the hunt. Wrong choices leave correctly placed parts in place and cost no hearts. Close a station with the cross or Escape. Its puzzle is kept for the current round.
- An intercom call made during counting waits until the count finishes. The invisibility and quiet timers also wait for counting to finish. The copy press recharges in 22 seconds and the sorter in 32. The intercom recharges in 28 seconds, the mixer in 32 and the passage in 2.6. During a chase, a call, the mist or a trip through the shortcut can break pursuit.
- The results count completed station puzzles separately from hiding clues. A new round clears rewards and partial puzzles. Later puzzles rotate through the local bank. Reloading starts a fresh session.

## The wind-up trick

Start a live hunt and let the eight-second count finish. Each round starts with one **Decoy**. Try releasing it in the main hall while Mr. Saymaz is running towards you. A copy with a gold key runs across the floor. Take another route or hide while he investigates. The round summary counts how often he took the bait.

- The copy needs a clear lane. Saving your charge is automatic on stairs, on the ramp, in vents and in tight spaces without a suitable path. The button is available when you are out of hiding. Only one copy can run at a time.
- He must see the copy or hear it nearby. A distant copy can go unnoticed. A successful trick buys 5.25 seconds and ends a chase. He then looks in both directions and can see you again.
- He remembers the last copy he noticed. When the Decoy button turns orange he will recognise that disguise in 2.15 seconds. Change to another prop before sending the next one. **Refill** directs you to the copy press. The intercom takes priority while he is following a call.
- A nearby dash can make him turn and investigate where the noise came from. He must see you to track your new position. Cover and walls matter. Quiet steps stop the noise, though he can still see you. He can hear a decoy even while your own steps are quiet.

## Outwitting Mr. Saymaz

- His short gold fan indicates the direction of his gaze. He can see farther than the fan. The arrow on the eye dial points towards him when he is nearby. Neither cue requires sound.
- Moving, spinning or changing shape in sight raises suspicion. Stay still in a convincing spot before he locks on. A teapot abandoned in the middle of a walkway draws attention even if it holds still.
- If he sees enough, the meter turns red. Get behind real cover or escape through a vent. Dash while moving for just under one second. A dash recharges in 5.2 seconds. He investigates where he last saw you and sometimes turns back.
- Watch for **Door check**. Two recent escapes or audible dashes in the same room can send him to check the doorway nearest the evidence. A sighting right at a vent can trigger a **Vent check**. He has to go around the long way to the other opening. He searches briefly, then returns to patrol. He forgets a trace after 35 seconds and waits at least 22 seconds between checks. A diversion, mist or a convincing decoy can interrupt the search.
- He can bend down and see underneath desks. A basketball that was already blended in can stay undetected. Hiding after he starts chasing you only scores once you break pursuit.
- A catch costs one heart. You keep completed clues, and he counts again if you have hearts left. After three catches, retry the same five clues or practise. A win offers a fresh round.

## Controls

| Action | Touch | Keyboard or mouse |
| --- | --- | --- |
| Choose an event object | Tap the object | Click it or press 1 or 2 |
| Ring a hall bell | Tap the gold bell | Click it or face it and press B |
| Use a station | Tap the nearby station or its button | F |
| Select a part | Tap its label or button | Click or use 1–6 |
| Leave a station | Cross | Escape |
| Release a wind-up copy or find the press | Decoy or Refill | Q |
| Dash while moving | Dash | Shift |
| Move | Left stick | WASD or up and down arrows |
| Look | Drag the view | Drag, left and right arrows, I or K to tilt |
| Pick a disguise | Tap Props, then tap or drag | C, arrows and Enter |
| Look behind while moving | Hold Rear | Hold X |
| Copy visible object | Tap | Click or aim and press E |
| Hide or move | Hide or Move | Space |
| Turn a hidden prop on the floor | Turn | R |
| Switch follow and first-person views | Camera | V |
| Hint | Lightbulb | H |
| School map | Folded map | M |
| Settings and pause | Sliders | Escape |

The follow camera automatically moves closer in tight spaces and briefly switches to first person if the camera cannot fit. Some props roll, others shuffle. The extra facial features and feet only appear while playing as a mobile prop. A toy's own eyes remain part of the toy.

Settings offers four modes. **Live hunt** is the main Play button. **Hide & blend** is the untimed practice version with 28 possible instructions and 76 assisted positions. **Free play** lets you explore the disguises with no checklist. **Object hunt** retains the original 66-object search. In Object hunt, C toggles the original low view.

Outside Live hunt, Mr. Saymaz follows his practice patrol and can react to a tap. Practice modes and wardrobe unlocks stay local.

## Build

Use Node.js with npm. Run `npm install` followed by `node build.cjs`. The baked lighting is included.

- Open `release/Prop-Panic-Phase-12.html` in a browser with WebGL 2. It embeds the school, both character models, lighting and Three.js. It can run offline. Some phone file viewers block scripts. Use a hosted copy in the browser on those phones.
- Serve the five files in `dist` together over HTTP or HTTPS. The deployment ZIP contains these files at its root. No server code is required. The browser loads the selected character model and can request the second one when settings change.
- Graphics, sound and school event preferences are stored locally. The optional English League service is described above.
- The source includes the original Mr. Saymaz models, the Three.js licence under `src/vendor` and the playback adapter.

## Editing station content

The generated bank in `src/lessons.js` contains 44 lessons. Rebuilding the game needs no external data. To import a replacement in the same format, run `python3 import-bank.py /path/to/data` against the original expanded bank's data directory and rebuild. This compiler preserves approved intercom groups and the original sentence wording. It fits sentences into four unique short chunks, drops ill-fitting rows and filters repeated labels. A normal build uses the compiled file directly.

The current bank supplies 138 reviewed intercom trios, 3,334 usable sentences, 1,766 English–Turkish pairs and 146 categories. `src/bank.js` decodes only the chosen lesson. The 3D devices, phase of the hunt and seeker AI stay the same. The school pack in `src/stations.js` supplies room destinations and independent example decks for testing.

- Each `calls` item contains three distinct question and reply pairs. The destination is shown separately below the wires. Keep `to` and `at` aligned with a reachable destination. Reuse an existing room and its coordinates for a new conversation.
- Each `bolts` item contains four short sentence chunks, in the intended order. Keep punctuation on the last chunk and use an unambiguous sentence. The game shuffles the chunks on screen.
- Each `mixes` item contains three distinct pairs. Put English first and Turkish second. Use one clear translation for each prompt within a set.
- Each `press` item has two rows. A row contains the category name, three words that belong and one misprint, in that order. The game shuffles the four cards independently on each sheet.
- Each `shelves` item contains the left shelf name, right shelf name, two books for the left shelf and two for the right. The return order is shuffled. Use categories with one clear home for each book.
- Each selected unit is shuffled. The two entrances share one locker puzzle. Use short, distinct labels for narrow screens. Run `node station-tests.mjs` and `node trick-tests.mjs` to check the bank and interaction rules.
- `src/use.js` controls visits and pauses. `src/machines.js` builds the 3D hardware and positions accessible controls over it. It captures the wall once per visit or resize, combines fixed geometry and stops redrawing after the controls settle. `src/hunt.js` handles seeker reactions and reward durations.

## Editing the school events

- The 18 event instructions are separate from the unit station puzzles. In `src/recess.js`, each pair of instructions refers to the same two objects. Keep the first instruction aligned with the blue plane with stars, the big bubble with a fish or the basketball. Keep the second aligned with the red striped plane, the little empty bubble or the football. The game shuffles the two sides.
- The same file controls scheduling, school geometry checks, scoring and bells. `src/recess-art.js` draws the models, flight, foam, shield, sprint trail and speech. The four small reaction portraits in `src/reaction-faces.js` were rendered from the game actor. They appear when the overhead speech would be hard to read. To refresh them, run `node build.cjs`, `node portraits.cjs` and `node build.cjs` again. The portraits are already included for normal builds.
- The seeker in `src/hunt.js` handles interrupted pursuit and the return to searching. A bubble save is checked only when the usual line of sight and reach tests would result in a catch.

## Editing the school and the disguises

- `src/forms.js` holds the prop catalogue, collision footprints, speeds, physical hide locations, English clues, round selection and validation. Keep the source object indexes aligned with the names in `src/room.js`. The extractor checks for a name mismatch.
- `src/player.js` reuses the school's baked meshes, builds the inventory images in one orthographic pass, animates the player and handles the follow camera. `src/main.js` runs the modes, input, audio and scoring. `src/index.html` contains the interface.
- `src/room.js` defines scenery, collision geometry and object ranges. The separate book and plant ranges allow direct copying without changing the object hunt. `src/plan.js` defines the floor plan, elevation, vent rules and spatial index. `src/navigate.js` provides route hints at the active clearance. `src/map.js` draws the travel map.
- `src/lure.js` checks each launch path and moves the copy. `src/toy.js` reuses the selected school mesh with a winding key, mask and boots. `src/hunt.js` stores the last recognised disguise in the round and selects a response to a sound or a glimpse.
- `src/hunts.js` selects routes and calculates exit checks from prior sightings and sounds. `src/swap.js` controls the preview. `src/incidents.js` runs both new events. `src/night.js` tints the school and samples cover with 16 or 32 rays. `src/photo.js` draws the instant camera only during Photo Day.
- `src/hunt.js` defines the live seeker. Patrols alternate the room named by the clue with nearby routes. Only a visible observation updates the last sighting. `src/paths.js` builds an adult-sized navigation grid and bins original scene triangles for sight checks. `src/signals.js` draws the gaze and reaction markers. Both model detail levels use the same rules.
- `src/patrol.js` defines the practice route. `src/world.js` animates him, handles picking, batches the room geometry and reduces detail as needed. `src/art.js` paints the posters and signs.
- Geometry changes require a fresh lighting bake. Run `bash bake.sh` on Linux with Node.js, a C++17 compiler with OpenMP and FFmpeg with WebP support. Then run `node build.cjs`. Clue, playback and control changes need just the normal build.

## Verification

Run `node ai-tests.mjs` to test all 529 patrol route pairs, desk sight lines, suspicion and loss of sight, the 76 assisted placements and a long autonomous patrol. Run `node walk.mjs` and `node clearance.mjs` for the school layout, patrol, prop footprints, vent access and assisted positions. The first script also prepares `views.json` for the object-selection checks.

Optional Linux browser tests use Playwright and headless Chromium. Install with `npm install --no-save playwright @sparticuz/chromium@138.0.2`. Run after a build and the two layout checks.

| Command | Coverage |
| --- | --- |
| `node cat-tests.mjs` | All 36 prompts, both orders, approach checks, badge persistence, distraction rules and 15 sounds |
| `node served.cjs cat-browser.cjs` | Six simulated touch selections at the perches, screen rotation, retries, keyboard cancellation, pause, points isolation, reaction and storage |
| `node hunts-tests.mjs` | 2,000 seeded routes, 10,000 swaps, door and vent checks, sight limits and event rewards |
| `node served.cjs phase11-browser.cjs` | Intercom to clue swap to a scored hide, touch targets at seven sizes, route history, event timing, pause, settings and shield rescue |
| `node bank-tests.mjs` | All 44 lessons, shuffled decks, category membership, 55% threshold and wrong answers |
| `node league-tests.mjs` | Synthetic starts, old ticket isolation, no-credit rules, retry after reload and storage unavailable |
| `node served.cjs league-browser.cjs` | Grade and name changes, seven viewports, orientation, timed hunt, two stations, all five hides and duplicate retry using local fixtures |
| `node script-tests.cjs /path/to/private-script.gs` | Optional isolated simulation of the v12.33.1 Apps Script with an in-memory spreadsheet and synthetic identities. Keep the private script outside the web root. |
| `node served.cjs controls-browser.cjs` | Rotation prompt, two-thumb movement, rear view, wheel, grid, levelling, wall recovery, saved settings and portrait fallback |
| `node layout-browser.cjs` | The 28 clues, interaction areas, and all 12 wheel targets at a dozen viewport sizes |
| `node corner-tests.mjs` | Doorway approaches with every prop, wall clearance and deliberate diagonal input |
| `node collection-tests.mjs` | All badge thresholds, distinct counts, storage errors and persistence |
| `node served.cjs front-browser.cjs` | Opening and navigation, six screen sizes, costume unlocks, reload, live victory, replay, practice, reduced motion and session-only mode |
| `node recess-tests.mjs` | All 18 instructions, 120 shuffle cycles, reachable placements, room changes, distances, bell timing, a protected tag and a second tag |
| `node recess-browser.cjs` | Countdown, touch, hints, rotation, pause, shield, speed, bells, replay, settings and practice |
| `node served.cjs recess-browser.cjs` | Same checks against a local HTTP build |
| `node trick-tests.mjs` | All print runs and book sets, reward timers, recognition, escape, hearing, line of sight, quiet steps and 1,344 sampled launch paths |
| `node trick-browser.cjs` | Simulated phone tests of new map routes, decoys, station inputs, rotation, the quiet dash, keyboard shortcuts, switching disguises and round reset |
| `node served.cjs trick-browser.cjs` | Same tests against the hosted package over local HTTP |
| `node station-tests.mjs` | Station content, all prop approaches, answer rules, recharging, diversion and cloak expiry |
| `node station-browser.cjs` | Simulated touch, layout rotation, wrong answers, pause, resume, a round trip, cloak during pursuit and a new round |
| `node served.cjs station-browser.cjs` | Same station checks over local HTTP |
| `node hunt-test.cjs` | Live round with movement, both character models, prop detection, vent escape, catch, loss and replay |
| `node served.cjs hunt-test.cjs` | Same live checks using the HTTP distribution |
| `node disguise.cjs` | Disguise selection, wrong placement, turning, practice round, replay, restricted vent, all 28 clues at two detail levels and copying a ball |
| `node served.cjs` | Disguise checks against a local HTTP server |
| `node qa-game.cjs` | Original object hunt, both detail levels, all selectable targets, replay and hints |
| `node loop.cjs` | Continuous school traversal at the original two heights |
| `node mobile.cjs` | Simulated touch movement, camera, vents, hiding, mode changes, sound and graphics controls |
| `node contact.cjs` | Four in-game views of Miso, the lab, art club and the seeker. Requires ImageMagick. |
| `node film.cjs` | In-engine demo with scripted inputs, staged positions, cuts between rooms, a simulated League and a synced selection of the new sound effects. Requires FFmpeg. |

Auto starts with device hints and reduces detail and pixel count as needed. Light uses the smaller character model, simplified scenery and fewer distant details. The browser checks use software rendering. Performance on physical phones and in other browsers remains unmeasured.


To recreate the package on Linux, build once, run `node film.cjs` and `node contact.cjs --use-stills` and run `bash pack.sh`. The packaging script checks both ZIP files, compares the hosted files and standalone HTML against a fresh build, decodes the preview and reruns the core tests.
