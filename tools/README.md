# Tools

Checks and helpers for Sodor Steam Racers. Each one opens `index.html` in a headless Chromium with WebGL drawn in software (SwiftShader), so they run without a graphics card and give the same results here and on GitHub; they can also run in Firefox or in WebKit, Safari's engine (see below). The game itself needs none of this.

## Setup

Node.js 18 or later, then, in this folder:

```
npm install
npx playwright install --only-shell chromium
```

The second line downloads the headless browser that matches the pinned Playwright version (skip it if it is already in `~/.cache/ms-playwright`). To use another Chromium, set `BROWSER_PATH` to its executable.

### Firefox and WebKit

```
npx playwright install --with-deps firefox webkit
```

This downloads both; on Linux, `--with-deps` also installs the system packages they need, WebKit's sound included, and asks for the administrator's password. Then set `GAME_BROWSER` to `firefox` or `webkit` for any command, for instance `GAME_BROWSER=webkit npm run check`. WebKit is the one to try after changing a shader: like Safari on an iPhone, it honours a shader's precision, which Chromium and Firefox ignore here. Unlike Chromium, which Playwright mutes, Firefox and WebKit play the game's music and whistles aloud while the tools run. On Linux without a screen, Firefox has no WebGL, even headless: run the command under `xvfb-run` there.

## Check that the game still works

```
npm run check
```

About three minutes. It checks that a browser without WebGL is told how to turn it on rather than shown a blank page, builds every engine in both graphics styles and every track, drives every engine for 20 seconds, runs a full race to the finish (its results must fit a phone held sideways, a season race's too), checks that seasons, cups, trophies, Hall of Fame times and ghosts are saved and read back (and that damaged or older saves do no harm), renders a picture with and without the effects and checks that the glow shows at night, that the effects read the depth at full precision (Safari on an iPhone reads it coarsely otherwise, and the ambient occlusion then darkens the ground), feeds the automatic quality made-up frame rates, opens the menus, the options, the touch controls and the gallery (every menu screen, the options and the touch controls must fit a phone held sideways, no page over the menu may have its top cut off, and the arrows must go from row to row), checks that the home screen fits the browser window of a laptop or a tablet held sideways and of a phone held upright, with or without saved games to continue, that the game can go on a phone's home screen (its manifest, and icons of their stated sizes without transparency), that a shared link to the game shows its name, a line about it and a picture (whole addresses, the game's being the one given here, and a picture of its stated size, light enough for WhatsApp), that, served as GitHub serves it, the game opens without a network once opened online (and that a changed page still arrives at once online), that on ten iPhones, sideways and upright, the game fills the screen while its menus and pages keep clear of the edges the iPhone asks for (its notch or island and rounded corners, its home bar; Chromium also gives the page an iPhone's own edges), goes through the menus, the pages over them and the pause page with the keyboard and a controller, checks that a race pauses when the controller in use disconnects or when the page is hidden (and that the sound stops while it is hidden), that a controller player is told how to turn the sound on, that the track screen answers at once and builds its scenery once the choice rests, that the game asks its questions (a new season or cup over a saved one, clearing the Hall of Fame) in a page of its own that the keyboard and a controller can answer, that the letter keys (M, P, R, H, C) go by the letter typed on a French or any other keyboard and that the help then writes ZQSD rather than WASD, that on a phone held upright (320 to 430 px wide), sideways (under the browser's bars or not), in a split screen or on an iPhone filling its screen, during the countdown, at GO! and in the race, in a race with two lines of information and in a time trial with four, and with the joystick or ◀ ▶, on either side, nothing on the race display overlaps (the touch buttons and the joystick, the pause and music buttons, the map, the item box, the start lights, the countdown and GO!, the information, the place at its biggest, the speed and the frame counter) or leaves the window, or on an iPhone the edges it keeps clear, that a thumb slides from ◀ to ▶ and from DRIFT to BRAKE without lifting, that a thumb near ◀ ▶ steers for the one on its side and that with Steering on Screen sides either half of the screen steers (DRIFT keeping the turn of the thumb that moves onto it), on either side with Swap sides, that the joystick is read as steering, gas and brake, the more the further it is pushed, half the gas holding half the top speed, and that a thumb on it or near it steers and drives so, with DRIFT and BRAKE beside it, on either side, that the touch controls page shows the buttons where a race has them, in all six layouts, clear of its own, that a paused race is drawn 5 times a second rather than at every frame, that the full screen button goes in and out of full screen (and that leaving it pauses a race), that the hidden modes (*Lantern Hollow* and *Shed 17*) and custom race settings (laps, rivals, items) work, and plays every whistle. Each check prints PASS or FAIL with what it saw; the command exits with code 1 when one fails. GitHub runs it in Chromium, Firefox and WebKit, side by side, on every push to `main` and on pull requests (`.github/workflows/check.yml`); its machines have no sound card, no screen and not the game's font, so Firefox and WebKit get a sound card that plays into nothing (without one, Firefox's sound never starts) and Noto Sans, close to the game's Trebuchet MS (the machines' own DejaVu Sans is about a fifth wider, and neither iPhones nor Android phones have it), and Firefox a virtual screen (without one, it has no WebGL, even headless). To run only some checks, give words from their names: `npm run check -- saves ghosts`. To check another copy of the game, set `GAME_FILE` to its page (keep it next to `js/`, `css/` and `vendor/`). In Firefox or WebKit, the checks the browser cannot run are skipped and said so: the thumbs on the touch buttons and the joystick, since only Chromium lets the tools slide a finger, and in WebKit the browser without WebGL, since the tools cannot turn it off there.

## Helpers

Pictures and sounds go to `out/` (not kept in Git).

| Command | What it does |
|---|---|
| `npm run render -- Lady Gordon` | Portraits of engines from four angles in both styles. `--styles real`, `--views front,q` (or `face`, a close three-quarter view of the face) and `--out dir` narrow it down; without names, every engine. |
| `npm run sim -- --races 2 Lady Percy` | Time trials driven by the computer on three tracks (`--tracks "Quarry Run,Snowy Pass"` to choose), and full races with `--races`. Its driving varies a little, so a second or two between runs is noise. |
| `npm run effects` | Before/after pictures of the effects on eight scenes, plus the ambient occlusion alone. A scene is `id:Track:style:Engine`, or `…:menu` for the menu's close-up. `--quality` defaults to high. |
| `npm run whistle -- Rebecca` | Records whistles offline as the game plays them and reports length, peak and loudness. `--write` also saves `whistles/<engine>.mp3` in the format of the files there. Loudness and MP3 need `ffmpeg`; keep a new steam whistle between about -15 and -18 LUFS like the others. |
| `npm run soundtrack -- --write` | Exports the game's menu and track themes to `out/soundtrack/*.wav`, and with `--write` encodes 128 kbps stereo MP3s into `soundtrack/` (pass name filters such as `quarry` to re-export specific tracks). Requires `ffmpeg` for MP3 output. |
| `npm run icons` | Draws the game's icons, its home screen's title on a sky, for a phone's home screen and the browser's tab, and the picture that a shared link to the game shows (`share.jpg`), the start grid seen from the front under that title, the same at every run. `--write` saves them in `icons/`, where `manifest.webmanifest` and `index.html` look for them. The title's font is Palatino Linotype (Palatino on an iPhone): where the computer has neither, the pictures show another serif. |

Arguments after `--` go to the tool, so `npm run whistle -- --write Lady` saves only Lady's whistle.

## Writing a new check

Add an entry to `CHECKS` in `check.js`: a name and a function that runs inside the page, where the game's own functions and variables (`CHARS`, `TRACKS`, `buildEngine`, `launchRace`, `update`, `settings`…) are at hand, and returns `{ ok, info }`. The game loop is stopped, so a check moves the game forward itself with `update(1/30)`.
