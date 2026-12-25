# Der Clubabend

A small retro browser game (satire) about an amateur radio club evening at the inn:
the old guard at the regulars' table wants schnitzel, beer and peace and quiet,
the young ham wants SOTA, Field Day and contests.

Play it: https://schnitzelarcade.pages.dev/schnitzelabend

The game is in German. The club and all characters are made up.

## Credits

- Original game: [Sergio (OE8CXC)](https://github.com/Jupiter79)
- Voices, self-hosted font, imprint and hosting: Michael Linder

## Playing

- Pick a side: **1** the experienced hams (Manfred and Herbert) or **2** the young ham (Lukas).
- Keys **1–5** trigger the actions, **Space / click** continues and parries, **Enter** starts.
- Works on phones too (touch buttons).

## Running locally

No build step. Serve the folder with any static web server, for example:

```sh
python3 -m http.server 8000
```

and open http://localhost:8000. (Opening `index.html` as a file works too, except for the voices.)

## Layout

| Path | Content |
|---|---|
| `index.html`, `style.css` | Page and styles |
| `js/content.js` | Levels, all spoken lines, actions |
| `js/game.js` | Game logic |
| `js/sprites.js` | Pixel graphics, drawn on canvas |
| `js/audio.js` | Sound effects, music, voice playback (Web Audio) |
| `js/voices.js` | Generated: line text → voice file |
| `v-*.mp3` | One recorded voice line per text |
| `schnitzelabend-og.jpg` | Link preview image (1200×630) |
| `fonts/` | Press Start 2P, served locally |
| `tools/` | Scripts for the voices and the single-file build |

## Voices

Every line is a pre-recorded MP3, generated once with ElevenLabs (`eleven_v3`) from
`tools/voice-lines.json`, which holds the displayed text and a separate spoken version
(abbreviations written out, tone tag, a little Austrian for Manfred). If a file is missing,
the game falls back to the retro speech blips.

After changing lines in `js/content.js`:

```sh
node tools/extract-lines.mjs                              # update voice-lines.json and js/voices.js
ELEVENLABS_API_KEY=... node tools/tts.mjs                 # record new or deleted lines only (needs ffmpeg)
node tools/extract-lines.mjs --check                      # every line has exactly one file
```

The API key is only read from the environment and is not part of this repo.

## Deploying

`node tools/build.mjs dist` writes a single `index.html` (CSS, JS and font inlined) plus the
voice files to `dist/`, ready to upload as static assets (for example a Cloudflare Worker).

## Privacy

No cookies, no tracking, no requests to third parties: font and voices are served from the same host.

## License

Code, graphics and texts: MIT, see [LICENSE](LICENSE).
The voice recordings were generated with ElevenLabs and are covered by the same license.
The font Press Start 2P is licensed under the SIL Open Font License 1.1, see [fonts/OFL.txt](fonts/OFL.txt).
