# Schnitzelarcade

*Es geht immer nur ums Schnitzel.* Small retro browser games in German, satire around schnitzel, beer and amateur radio.
No tracking, no cookies, no dependencies. All clubs and characters are made up.

Play them: https://afc-spittal.at

| Game | Path | Source |
|---|---|---|
| Der Clubabend | `/schnitzelabend` | [`clubabend/`](clubabend/) |
| Die Jahreshauptversammlung | `/jahreshauptversammlung` | [`jahreshauptversammlung/`](jahreshauptversammlung/) |
| Die Zufahrt | `/zufahrt` | [`zufahrt/`](zufahrt/) |
| Die Lästerrunde | `/laesterrunde` | [`laesterrunde/`](laesterrunde/) |
| Der Sessel | `/sessel` | [`sessel/`](sessel/) |
| Der Gartenzaun | `/gartenzaun` | [`gartenzaun/`](gartenzaun/) |
| Manfred ist nicht da | `/manfred` | [`manfred/`](manfred/) |
| Das Landesgericht | `/landesgericht` | [`landesgericht/`](landesgericht/) |
| Die große Schnitzeljagd | `/schnitzeljagd` | [`schnitzeljagd/`](schnitzeljagd/) |

Every game has its own folder with an `index.html` and its preview image. Besides those:

| Folder | Content |
|---|---|
| [`start/`](start/) | Start page with the game list, imprint and privacy note |
| [`shared/`](shared/) | Font files used by the start page and the single-file games |

`build.sh` puts everything together for the website. To add a game, create its folder, add it to `games` in `build.sh` and add a tile in `start/index.html`.

## Running locally

```sh
./build.sh /tmp/schnitzelarcade     # needs Node.js
python3 -m http.server 8000 -d /tmp/schnitzelarcade/main
```

Then open for example http://localhost:8000/zufahrt.html. The links on the start page have no `.html`, as Cloudflare serves them.

## Contributing

1. Fork the repo, change something on a branch, open a pull request to `main`.
2. The check has to be green. Run it yourself with `./build.sh /tmp/out && node tools/check.mjs /tmp/out`.
3. After the merge the change is live within a few minutes.

A new game needs: its folder with `index.html` (title, `og:` tags, favicon, link to `/#impressum`, nothing loaded from other servers), `<game>-og.jpg` (1200×630), its name in `games` in `build.sh` and a tile in `start/index.html`. No real people, clubs or call signs as characters.

## Deploying

Everything merged to `main` goes live by itself: GitHub Actions builds the site, checks it, uploads both Cloudflare workers and compares the live pages with the build ([`site.yml`](.github/workflows/site.yml)). By hand: `./deploy.sh` (one-time login: see its header; `--dry-run` only checks).

Preview images (1200×630): the start page and the single-file games draw their own when opened with `?og`. After replacing one, raise `?v=` in the `og:image` URL.

## Credits

- Der Clubabend, original game: [Sergio (OE8CXC)](https://github.com/Jupiter79)
- Das Landesgericht, original game: [Sergio (OE8CXC)](https://github.com/Jupiter79); defendant, charge and lines changed for this site
- Everything else, voices and hosting: Michael Linder, built with Claude Code
- Font: Press Start 2P, SIL Open Font License ([`shared/font-OFL.txt`](shared/font-OFL.txt))
- Code: [MIT License](LICENSE)
