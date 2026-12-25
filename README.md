# Schnitzelarcade

*Es geht immer nur ums Schnitzel.* Small retro browser games in German, satire around schnitzel, beer and amateur radio.
No tracking, no cookies, no dependencies. All clubs and characters are made up.

Play them: https://afc-spittal.at

| Game | Path | Source |
|---|---|---|
| Der Clubabend | `/schnitzelabend` | [`clubabend/`](clubabend/) |
| Die Jahreshauptversammlung | `/jahreshauptversammlung` | `site/jahreshauptversammlung.html` |
| Die Zufahrt | `/zufahrt` | `site/zufahrt.html` |
| Die Lästerrunde | `/laesterrunde` | `site/laesterrunde.html` |
| Der Sessel | `/sessel` | `site/sessel.html` |
| Der Gartenzaun | `/gartenzaun` | `site/gartenzaun.html` |
| Manfred ist nicht da | `/manfred` | `site/manfred.html` |
| Das Landesgericht | `/landesgericht` | `site/landesgericht.html` |
| Die große Schnitzeljagd | `/schnitzeljagd` | [`schnitzeljagd/`](schnitzeljagd/) |

`site/index.html` is the start page with the game list, imprint and privacy note.

## Running locally

```sh
./build.sh /tmp/schnitzelarcade     # needs Node.js
python3 -m http.server 8000 -d /tmp/schnitzelarcade/main
```

Then open for example http://localhost:8000/zufahrt.html. The links on the start page have no `.html`, as Cloudflare serves them.

## Deploying

`./build.sh <outdir>`, then upload each set flat to its Cloudflare worker (see the header of `build.sh`).

Preview images (1200×630): the start page and the games in `site/` draw their own when opened with `?og`. After replacing one, raise `?v=` in the `og:image` URL.

## Credits

- Der Clubabend, original game: Sergio (OE8CXC)
- Das Landesgericht, original game: Sergio (OE8CXC)
- Everything else, voices and hosting: Michael Linder, built with Claude Code
- Font: Press Start 2P, SIL Open Font License ([`site/font-OFL.txt`](site/font-OFL.txt))
- Code: [MIT License](LICENSE)
