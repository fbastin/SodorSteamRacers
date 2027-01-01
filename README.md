# Sodor Steam Racers

> **Unofficial non-commercial fan-game.** This project is made purely for fun with no commercial purpose. While the game engine and original source code are released under the MIT License, **no license is granted for any *Thomas & Friends* characters, names, likenesses, or trademarks**, which remain the sole property of their respective rights holders. See [Fan-Game Disclaimer & Intellectual Property](#fan-game-disclaimer--intellectual-property) and [License](#license) below.

A 3D kart-style racing game in the browser, where the racers are steam, diesel and electric engines. It runs from `index.html`, with its code in `js/`, its page style in `css/game.css`, the 3D library in `vendor/three.min.js`, the recorded menu theme in `music/menu.js` and its icons in `icons/`, which `manifest.webmanifest` names for a phone's home screen, with the picture that a shared link to the game shows; `sw.js` keeps a copy of the game in the browser, to play it without a network (synthesized whistle exports live in `whistles/` and exported MP3 soundtrack files in `soundtrack/`). No build step and no server: the files are used as they are.

## Play

Play it in a recent browser at **https://fbastin.github.io/SodorSteamRacers/**, on a computer, a phone or a tablet. To play from a copy of the files instead, open `index.html`, keeping the `js`, `css`, `vendor` and `music` folders next to it (Safari on an iPhone or an iPad cannot open it from the files: use the address above there). On an iPhone or an iPad, Safari's Share button, then **Add to Home Screen**, puts the game there: opened from it, the game fills the screen without Safari's bars, which Safari cannot hide otherwise (its saved games are kept apart from Safari's). On Android, Chrome's menu, then **Add to Home screen**, does the same. Once opened online, the game also opens without a network: the browser keeps a copy of it, and online it still loads the latest version. Opened from an iPhone's home screen, the game keeps a copy of its own, made the first time it opens there with a network. The 3D library (three.js r128) is included in the `vendor` folder, so a copy of the files needs no network either; if that folder is missing, the library is loaded from a CDN instead. The game can be played with a keyboard, a game controller or a touch screen; the in-game **How to play** screen lists every control.

| Keyboard | Controller | Action |
|---|---|---|
| Arrows / WASD (ZQSD on a French keyboard) | Stick / D-pad, RT or A, LT or B | Drive, accelerate, brake |
| Shift | RB or LB | Drift (a long drift gives a mini-turbo) |
| Space | X | Use item |
| H | Stick click / D-pad ↑ | Blow whistle |
| C | Y | Look back |
| R | Back | Back on the track |
| Esc or P | Start | Pause (resume, restart or quit) |
| M | | Music on / off |

On a touch screen, on-screen controls appear: a joystick on the left, and DRIFT, ITEM, WHISTLE and BRAKE on the right. Pushed up, the joystick's disc accelerates, down it brakes (then reverses), left and right it steers, each the more the further it goes: half the gas holds half the top speed, and let go, the engine coasts. A thumb near the disc grabs it, and a thumb slides from DRIFT to BRAKE without lifting. In the options, Touch controls shows the controls where a race has them and changes them: with Steering on ◀ ▶ Buttons, two buttons steer instead of the joystick and the engine accelerates by itself (a thumb near ◀ ▶ counts, for the one on its side, and slides from one to the other); on Screen sides, either half of the screen steers, the last thumb down deciding, the engine accelerating by itself and DRIFT keeping the turn going so that the thumb that steers can press it; Swap sides puts the joystick or ◀ ▶ on the right and the other buttons on the left, for a right thumb that steers. For a rocket start, push the joystick up just before GO (with ◀ ▶ or the screen's sides, hold BRAKE during the countdown and let go just before GO). The menu has three screens: the game mode (with the saved season or cup to continue), then the engine (sorted by number with category filters), then the track or the cup and the race options. The arrow keys or the D-pad choose, Enter or A goes to the next screen (or starts the race), Esc or B goes back. Down past the cards, they also reach the saved season or cup, the Gallery, Hall of Fame, Awards, Jukebox, Options, How to play and Full screen buttons, and on the last screen the difficulty. In the pages those buttons open, up and down go from line to line, left and right change a choice, Enter or A presses a button and Esc or B closes the page. On the pause page, left and right go from Resume to Restart race, Quit to menu and Full screen, and Enter or A presses.

## Features

- **Forty-one playable engines by default** (plus hidden unlockables — up to **47** in total), sorted by number and modelled by type, each with its own speed, acceleration, handling and collision mass:
  - **Tank engines**: Thomas (#1), Percy (#6), Duck (#8, Great Western pannier tank), Oliver (#11), Charlie (#14), Nia (#18), Harvey (#27, with an animated boiler-mounted breakdown crane and swinging hook), Rosie (#37), Stepney (#55, copper-capped chimney), Whiff (#66, wearing 3D round spectacles), Bill & Ben (yellow Sodor China Clay saddle-tank twins), Lady (gold-lined magic engine) and Stanley (silver saddle-tank).
  - **Tender engines**: Edward (#2), Henry (#3), Gordon (#4), James (#5), Donald & Douglas (#9 & #10, black Scottish twins), Rebecca (#22, yellow Bulleid air-smoothed Pacific), Hiro (#51, black-and-gold Japanese 2-8-2 Mikado), Flying Scotsman (#4472, apple-green LNER A3 with double tender and smoke deflectors), Neville (#33010, black boxy Bulleid Q1 Class 0-6-0), Emily (emerald Stirling Single), Molly (sunshine-yellow GER 4-4-0 with white cab roof), Murdoch (heavy orange 2-10-0 freight engine) and Spencer (silver streamlined LNER A4 Pacific).
  - **Diesel, tram & electric**: Toby (#7, wooden steam tram with brass bell), Diesel (Class 08 shunter), Diesel 10 (#10, BR Class 42 hydraulic diesel with animated roof-mounted claw *Pinchy*), Salty (#2991, crimson dockyard shunter), Mavis (quarry diesel tram with wasp stripes and cowcatchers), Daisy (green BR diesel railcar) and Kana (streamlined purple electric bullet train with raked 3D round face and flush curved visor).
  - **Narrow-gauge (Skarloey Railway)**: Skarloey (`S1`), Rheneas (`S2`), Sir Handel (`S3`), Peter Sam (`S4`, flat-oval Giesl chimney), Rusty (`S5`, orange narrow-gauge diesel) and Duncan (`S6`).
  - **Hidden unlockables**: Timothy (`#0`, unlocked via *Lantern Hollow*), Cheston and Chuff Captain (unlocked via *Shed 17*), plus ONE (`1?`), Robert (`R`) and Angus (`AN`, unlocked via *Coldy Fell*).
  - In the realistic graphics, faces are sculpted in 3D with eyes that turn to look into bends, eyelids tailored to each engine's expression, lips, and teeth/tongue in open smiles.
- **Sixteen tracks** (plus hidden tracks), each with three boost pads:
  - Sodor Meadows, Seaside Line, Quarry Run, Autumn Woods, Snowy Pass and Moonlight Yard (a night race, where the engines' headlights light the track ahead, as they do more faintly at dusk);
  - Harbour Lights (at dusk, out along a pier to a lighthouse), Blossom Valley (cherry blossom and falling petals), Red Rock Canyon (switchbacks between mesas and cacti), Misty Moor (fast sweeping bends in the fog, round a stone circle), Lakeside Loop (round a lake with sailing boats), Timber Line (pine forest and log piles), Rainy Glen (a technical track in the rain), Harvest Fields (square farm roads, hay bales and windmills), Ironworks (smoking chimneys at dusk) and Starlight Summit (snow under the northern lights).
- **Five game modes**:
  - *Single Race* on any track, with customizable **laps (1–9)**, **rivals (0 up to full roster)**, **items on/off**, **Mirror mode**, and **Weather override** (`Auto`, `Day`, `Dusk`, `Night`, `Rain`, `Snow`).
  - *Cup*, four races in a row for points on five cups: **Meadow Cup**, **Sea Breeze Cup**, **Wild Country Cup**, **Lamplight Cup**, and the narrow-gauge **Skarloey Cup** (featuring the Skarloey Railway engines as rivals). Finishing in the top three (with at least 3 rivals) wins a gold, silver or bronze trophy, kept per cup and difficulty. A cup in progress is saved after every race, separately from the season.
  - *Season*, a championship over all sixteen tracks, saved automatically after every race so it can be continued later.
  - *Arcade*, six escalating elimination rounds (`8 → 6 → 5 → 4 → 3 → 2` finalists) on random tracks with faster AI each round — finish above the cutoff to advance or be eliminated.
  - *Time Trial*, alone against the clock and against the ghost of your best run.
- **Three difficulty levels**: Easy, Normal, Hard. Computer engines pick their moment to use items and steer around oil slicks.
- **Driving skills**: rocket start on the signal lights, three-stage drift mini-turbos, slipstream behind other engines, boost pads.
- **Seven items**: Coal Boost, Triple Coal, Oil Slick, Runaway Truck, Whistle Blast, Buffer Shield and Red Signal.
- **Race screen**: signal-light countdown, speedometer, lap splits, wrong-way warning, minimap, and race statistics at the finish.
- **Full screen**: a button on the home screen and the pause page, where the browser allows it (Safari does not on an iPhone). Leaving full screen during a race pauses it.
- **Engine Selector & Gallery**: filter by category (**All**, **Tank**, **Tender**, **Diesel / Tram**, **Narrow-gauge**) with live counts, browse progressive 3D portraits, compare stats (speed, acceleration, handling, weight), play every whistle interactively, and click any engine in the gallery to open the **360° rotating viewer** (drag to orbit, pause/resume spin, blow whistle, select).
- **Hall of Fame, Awards & Jukebox**:
  - *Hall of Fame* per track (top 5 race times and top 5 lap times, ranked separately for races and Time Trial).
  - *Awards* (`🏅`): unlockable achievements tracking milestones across modes, driving skills and challenges.
  - *Jukebox* (`🎵`): listen to the menu theme and every synthesized track theme at normal or final-lap tempo.
- **Options & Save Transfer**: Realistic or Cartoon graphics, three quality levels for slower computers, visual effects (ambient occlusion, bloom, soft smoke, colour grading and vignette; requires WebGL 2), automatic quality scaling, FPS counter, camera distance, touch control layouts, music and sound-effect volumes, and **Export / Import** (`.json` file) to transfer saves, trophies, records and unlocks between computers or browsers.
- **Music**: a cheerful folk menu theme (accordion, tin whistle, guitar), recorded and looped (if `music/menu.js` is missing, a gentle synthesized theme plays instead), and original synthesized music in the races: a race theme arranged in a different style on each track (bouncy, calypso, rock, folk, sleigh bells, night swing, brass band, harp, western, pipes, reggae, bluegrass, organ jazz, barn dance, machine beat, music box) that speeds up on the final lap, and finish-line fanfares. Exported MP3 copies of the soundtrack live in `soundtrack/` (regenerated with `npm run soundtrack -- --write` in `tools/`).
- **Synthesized sound effects**: a distinct whistle for every engine (a bell for Toby, horns for Diesel, Mavis, Salty, Daisy, Rusty, Diesel 10 and Kana), steam chuffs paced by the wheels, rail-joint clatter, flange squeal when drifting, nearby rivals heard in stereo, and an ambience for each track.

Season and cup saves, cup trophies, Hall of Fame times, Arcade bests, achievements, ghosts, unlocks, the driver name and all options are stored in the browser (`localStorage`), and can be exported to or imported from a JSON file in **Options → Records**.

## Development

The code is plain JavaScript in `js/`, one file per part of the game, loaded in this order by `index.html` (they share their variables, as classic scripts do, so they also work from a page opened as a file):

| File | What it holds |
|---|---|
| `data.js` | Engines, tracks, items, modes, Arcade cutoffs, cups, difficulties |
| `setup.js` | Renderer, scene, camera, lights; saved settings and quality levels |
| `textures.js` | Procedural textures drawn on canvases (ballast, terrain, road, signs, crates) |
| `faces.js` | Engine faces: expressions, painted faces, the sculpted 3D faces of the realistic style |
| `liveries.js` | Engine-specific paintwork, nameplates, stripes and lettering |
| `look.js`, `effects.js` | Sky, shared materials, tone mapping; ambient occlusion, glow, grading |
| `engines.js` | Engine models (`buildEngine`) and their animations (wheels, rods, pupils, *Pinchy*, *Harvey*'s crane) |
| `world.js` | Tracks, terrain spatial grid, instanced scenery, landmarks and weather |
| `audio.js`, `music.js` | Sound effects, whistles, ambience; race and menu music |
| `state.js`, `input.js`, `race.js` | Seasons, cups, Arcade, achievements and saves; controls; racing, items, AI, physics |
| `hud.js`, `menu.js` | Race display and results; menus, filters, gallery, 360° viewer, options |
| `hollow.js` | Hidden mode *Lantern Hollow* and hidden engine *Timothy* (`#0`) |
| `shed17.js` | Hidden track *Shed 17*, horror soundtrack/finale and Shed 17 engines (*Cheston*, *Chuff Captain*) |
| `coldyfell.js` | Hidden track *Coldy Fell*, psychological-horror soundtrack/finale and unlockable engines (*ONE*, *Robert*, *Angus*) |
| `main.js` | Game loop, automatic quality scaling and start-up |

The `tools` folder holds checks and helpers that run the game in a headless browser: `npm run check` there (after `npm install`) verifies in about three minutes that every engine, track, race, menu, effect and whistle still works, and GitHub runs it on every push, in Chromium, Firefox and WebKit (Safari's engine). Other commands render engine portraits, simulate races for balance, capture the effects before and after, export the soundtrack, and record whistles. See [tools/README.md](tools/README.md).

## Fan-Game Disclaimer & Intellectual Property

**Sodor Steam Racers is an unofficial, free, strictly non-commercial fan-game**, created solely for entertainment and educational purposes, with **no commercial intent, monetization, or paid distribution of any kind**.

- This project is **not affiliated with, authorized, sponsored, or endorsed by** the owners of *Thomas & Friends* / *The Railway Series* (including Mattel, Inc., HiT Entertainment, Britt Allcroft / Gullane, or any other rights holders).
- All characters, names, numbers, liveries, likenesses, locations (such as Sodor and the Skarloey Railway), and related trademarks — as well as community-originated fan characters/concepts such as *Shed 17* or *Timothy* — remain the **exclusive property of their respective owners and creators**.
- While non-commercial fan creations are common in the *Thomas the Tank Engine* community and have historically been tolerated on a non-profit basis, **this repository grants no license, right, or permission whatsoever to use, reproduce, distribute, or exploit those characters or trademarks**. **Any commercial or for-profit use involving these characters would likely infringe third-party intellectual property rights.**
- If you are a rights holder and have concerns about any content in this project, please open an issue or contact the repository maintainer for prompt removal or modification.

## License

The **game engine, original source code, tools, and generic assets** written for this project are released under the [MIT License](LICENSE).

**Important limitation on the MIT License:** the MIT License applies **only** to the original code and materials that the project's author is legally entitled to license. It **does not grant any license or rights** to the *Thomas & Friends* / *The Railway Series* characters, names, numbers, likenesses, or trademarks (including wherever code, textures, procedural models, or icons depict or reference them). Anyone who forks, reuses, or adapts this codebase — **especially for any commercial or monetized project** — must remove and replace all third-party characters, names, likenesses, and related assets with original material, or obtain explicit permission from the respective rights holders.

`vendor/three.min.js` is [three.js](https://threejs.org) r128, © three.js authors, also under the MIT License.

The menu theme in `music/menu.js` is AI-generated music: it was made with [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) (MIT License) through Composer, from a text description of the style (no lyrics, no reference recording), then cut into a seamless loop.
