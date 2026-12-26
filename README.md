# Sodor Steam Racers

A 3D kart-style racing game in the browser, where the racers are steam engines. It runs from `index.html`, with its code in `js/`, its page style in `css/game.css`, the 3D library in `vendor/three.min.js`, the recorded menu theme in `music/menu.js` and its icons in `icons/`, which `manifest.webmanifest` names for a phone's home screen, with the picture that a shared link to the game shows; `sw.js` keeps a copy of the game in the browser, to play it without a network (synthesized whistle exports are saved in `whistles/`). No build step and no server: the files are used as they are.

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

On a touch screen, on-screen controls appear: a joystick on the left, and DRIFT, ITEM, WHISTLE and BRAKE on the right. Pushed up, the joystick's disc accelerates, down it brakes (then reverses), left and right it steers, each the more the further it goes: half the gas holds half the top speed, and let go, the engine coasts. A thumb near the disc grabs it, and a thumb slides from DRIFT to BRAKE without lifting. In the options, Touch controls shows the controls where a race has them and changes them: with Steering on ◀ ▶ Buttons, two buttons steer instead of the joystick and the engine accelerates by itself (a thumb near ◀ ▶ counts, for the one on its side, and slides from one to the other); on Screen sides, either half of the screen steers, the last thumb down deciding, the engine accelerating by itself and DRIFT keeping the turn going so that the thumb that steers can press it; Swap sides puts the joystick or ◀ ▶ on the right and the other buttons on the left, for a right thumb that steers. For a rocket start, push the joystick up just before GO (with ◀ ▶ or the screen's sides, hold BRAKE during the countdown and let go just before GO). The menu has three screens: the game mode (with the saved season or cup to continue), then the engine, then the track or the cup and the difficulty. The arrow keys or the D-pad choose, Enter or A goes to the next screen (or starts the race), Esc or B goes back. Down past the cards, they also reach the saved season or cup, the Gallery, Hall of Fame, Options, How to play and Full screen buttons, and on the last screen the difficulty. In the pages those buttons open, up and down go from line to line, left and right change a choice, Enter or A presses a button and Esc or B closes the page. On the pause page, left and right go from Resume to Restart race, Quit to menu and Full screen, and Enter or A presses.

## Features

- **Twenty-four engines**, modelled by type (tank engines including the cheeky yellow Sodor China Clay saddle-tank twins Bill and Ben, tender engines including the black Scottish #9 and #10 twins Donald and Douglas with red-and-white lining and smokebox nameplates, two streamlined Pacifics in air-smoothed casings (yellow Rebecca and silver Spencer), the noble black-and-gold Japanese 2-8-2 Mikado Hiro, the gold-lined Lady from the magic railroad, two Great Western engines with copper-capped chimneys (Duck's pannier tanks and Oliver's 0-4-2), a tram, diesel shunters including crimson dockyard #2991 Salty, the black Ffarquhar Quarry diesel tram Mavis with wasp stripes and cowcatchers, an electric), each with its own speed, acceleration and handling. Heavier engines push lighter ones aside. In the realistic graphics, every face but Kana's (painted on the streamlined nose) is sculpted as in the CGI series: eyes that turn to look into bends, eyelids set to each engine's expression, lips, and teeth and a tongue in the open smiles.
- **Sixteen tracks**, each with three boost pads:
  - Sodor Meadows, Seaside Line, Quarry Run, Autumn Woods, Snowy Pass and Moonlight Yard (a night race, where the engines' headlights light the track ahead, as they do more faintly at dusk);
  - Harbour Lights (at dusk, out along a pier to a lighthouse), Blossom Valley (cherry blossom and falling petals), Red Rock Canyon (switchbacks between mesas and cacti), Misty Moor (fast sweeping bends in the fog, round a stone circle), Lakeside Loop (round a lake with sailing boats), Timber Line (pine forest and log piles), Rainy Glen (a technical track in the rain), Harvest Fields (square farm roads, hay bales and windmills), Ironworks (smoking chimneys at dusk) and Starlight Summit (snow under the northern lights).
- **Four game modes**:
  - *Single Race* against seven other engines.
  - *Cup*, four races in a row for points on the four tracks of a cup: the Meadow Cup, Sea Breeze Cup, Wild Country Cup and Lamplight Cup, each mixing original and newer tracks. Finishing in the top three wins a gold, silver or bronze trophy, kept for each cup and each difficulty. A cup in progress is saved after every race, separately from the season.
  - *Season*, a championship over all sixteen tracks, saved automatically after every race so it can be continued later.
  - *Time Trial*, alone against the clock and against the ghost of your best run.
- **Three difficulty levels**: Easy, Normal, Hard. Computer engines pick their moment to use items and steer around oil slicks.
- **Driving skills**: rocket start on the signal lights, three-stage drift mini-turbos, slipstream behind other engines, boost pads.
- **Seven items**: Coal Boost, Triple Coal, Oil Slick, Runaway Truck, Whistle Blast, Buffer Shield and Red Signal.
- **Race screen**: signal-light countdown, speedometer, lap splits, wrong-way warning, minimap, and race statistics at the finish.
- **Full screen**: a button on the home screen and the pause page, where the browser allows it (Safari does not on an iPhone). Leaving full screen during a race pauses it.
- **Engine Gallery**: browse all twenty-four engines with 3D previews, characteristics (speed, acceleration, handling, weight), and interactive whistle playback.
- **Hall of Fame** per track, with the five best race times and the five best lap times, ranked separately for races (Single Race and Season) and for Time Trial.
- **Options**: Realistic or Cartoon graphics, three quality levels for slower computers, visual effects (ambient occlusion, glow round lamps and the sun, smoke that fades softly where it meets the ground and the engines, colour grading and a vignette; on by default except on touch screens, and they need WebGL 2), automatic quality (when a race drops under 50 frames a second, the effects and then the quality are lowered one step at a time, keeping only the steps that help), a frame-rate counter, camera distance, the touch controls (steering with a joystick, the ◀ ▶ buttons or the screen's sides, and the sides they are on), music and sound-effect volumes.
- **Music**: a cheerful folk menu theme (accordion, tin whistle, guitar), recorded and looped (if `music/menu.js` is missing, a gentle synthesized theme plays instead), and original synthesized music in the races: a race theme arranged in a different style on each track (bouncy, calypso, rock, folk, sleigh bells, night swing, brass band, harp, western, pipes, reggae, bluegrass, organ jazz, barn dance, machine beat, music box) that speeds up on the final lap, and finish-line fanfares. Exported MP3 copies of the soundtrack live in `soundtrack/` (regenerated with `npm run soundtrack -- --write` in `tools/`).
- **Synthesized sound effects**: a whistle of its own for every engine (a bell for Toby, horns for Diesel and Kana), steam chuffs paced by the wheels, rail-joint clatter, flange squeal when drifting, nearby rivals heard in stereo, and an ambience for each track (birds, waves and gulls, a foghorn, wind, crickets and owls, a cuckoo, a hawk, curlews, frogs, a woodpecker, rain and thunder, steam hissing in the works).

Season and cup saves, cup trophies, Hall of Fame times, ghosts, the driver name and all options are stored in the browser (`localStorage`), so they stay on the browser and computer where they were made.

## Development

The code is plain JavaScript in `js/`, one file per part of the game, loaded in this order by `index.html` (they share their variables, as classic scripts do, so they also work from a page opened as a file):

| File | What it holds |
|---|---|
| `data.js` | Engines, tracks, items, modes, cups, difficulties |
| `setup.js` | Renderer, scene, camera, lights; saved settings and quality levels |
| `textures.js`, `liveries.js` | Textures drawn on canvases; engine-specific paintwork |
| `faces.js` | Engine faces: expressions, painted faces, the sculpted faces of the realistic style |
| `look.js`, `effects.js` | Sky, shared materials, tone mapping; ambient occlusion, glow, grading |
| `engines.js` | Engine models (`buildEngine`) and their animation |
| `world.js` | Tracks and scenery |
| `audio.js`, `music.js` | Sound effects, whistles, ambience; race and menu music |
| `state.js`, `input.js`, `race.js` | Seasons, cups and saves; controls; racing, items, computer drivers, physics |
| `hud.js`, `menu.js`, `main.js` | Race display and results; menus, gallery, options; game loop and start-up |
| `hollow.js` | A hidden mode (how to find it is written at the top of the file) |

The `tools` folder holds checks and helpers that run the game in a headless browser: `npm run check` there (after `npm install`) tells in about three minutes whether every engine, track, race, menu, effect and whistle still works, and GitHub runs it on every push, in Chromium, Firefox and WebKit (Safari's engine). Other commands render engine portraits, simulate races for balance, capture the effects before and after, and record whistles. See [tools/README.md](tools/README.md).

## Disclaimer

This is an unofficial fan project, free to play and with no commercial purpose. It is not affiliated with, endorsed by or connected to the owners of *Thomas & Friends*. The characters, their names and likenesses, Sodor and the related trademarks belong to their respective owners.

## License

The game's own code is released under the [MIT License](LICENSE). That license covers only what the project's author can license: it gives no right to the *Thomas & Friends* characters, names, likenesses or trademarks, including where the code, the pictures or the icons show them. Anyone who reuses or adapts the game, above all for a commercial purpose, has to replace them or get their owners' permission.

`vendor/three.min.js` is [three.js](https://threejs.org) r128, © three.js authors, also under the MIT License.

The menu theme in `music/menu.js` is AI-generated music: it was made with [ACE-Step 1.5](https://github.com/ace-step/ACE-Step-1.5) (MIT License) through Composer, from a text description of the style (no lyrics, no reference recording), then cut into a seamless loop.
