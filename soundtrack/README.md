# Soundtrack

Exported MP3s of the music used in **Sodor Steam Racers**. The game itself does not load these files at runtime: the menu theme is embedded in `music/menu.js`, and all race themes are synthesized live in the browser by `js/music.js` (and `js/shed17.js`).

To regenerate the folder from the current game audio (requires `ffmpeg`):

```
cd tools
npm run soundtrack -- --write
```

| File | Track / Usage | Style |
|---|---|---|
| `00-menu.mp3` | Menu theme (extracted from `music/menu.js`) | Recorded folk loop (ACE-Step 1.5, MIT) |
| `01-sodor-meadows.mp3` | Sodor Meadows | Bright and bouncy |
| `02-seaside-line.mp3` | Seaside Line | Calypso |
| `03-quarry-run.mp3` | Quarry Run | Rock |
| `04-autumn-woods.mp3` | Autumn Woods | Folk |
| `05-snowy-pass.mp3` | Snowy Pass | Sleigh bells |
| `06-moonlight-yard.mp3` | Moonlight Yard | Night swing |
| `07-harbour-lights.mp3` | Harbour Lights | Brass band |
| `08-blossom-valley.mp3` | Blossom Valley | Harp and celesta |
| `09-red-rock-canyon.mp3` | Red Rock Canyon | Western gallop |
| `10-misty-moor.mp3` | Misty Moor | Pipes and drum |
| `11-lakeside-loop.mp3` | Lakeside Loop | Reggae |
| `12-timber-line.mp3` | Timber Line | Bluegrass |
| `13-rainy-glen.mp3` | Rainy Glen | Organ jazz |
| `14-harvest-fields.mp3` | Harvest Fields | Barn dance |
| `15-ironworks.mp3` | Ironworks | Machine beat |
| `16-starlight-summit.mp3` | Starlight Summit | Music box |
| `17-shed-17.mp3` | Shed 17 (hidden track) | Industrial horror drone, music box & screeches |
| `18-shed-17-final-lap.mp3` | Shed 17 — Final Lap | Faster, lowered horror escalation |

Each synthesized race theme is exported as one full loop plus its reverb tail (128 kbps stereo MP3 with ID3 metadata).
