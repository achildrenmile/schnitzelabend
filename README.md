# Schnitzelarcade

*Es geht immer nur ums Schnitzel.* Small retro browser games in German, satire around schnitzel, beer and amateur radio.
No tracking, no cookies, no dependencies. All clubs and characters are made up.

Play them: https://schnitzelarcade.pages.dev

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
python3 -m http.server 8000 -d /tmp/schnitzelarcade
```

Then open for example http://localhost:8000/zufahrt.html. The links on the start page have no `.html`, as Cloudflare serves them.

## Contributing and rolling out

Everything merged to `main` goes live by itself.

Only an idea, no code? [Open an issue](https://github.com/achildrenmile/schnitzelarcade/issues/new), German is fine.

1. Fork the repo and change something on a branch.
2. Run the tests (below) and play your change, also on a phone.
3. Open a pull request to `main`. GitHub runs the same tests; they have to be green.
4. Michael reviews and merges.
5. GitHub Actions ([`site.yml`](.github/workflows/site.yml)) builds and tests again, uploads the site to Cloudflare Pages and compares every live file with the build. A few minutes later the change is on https://schnitzelarcade.pages.dev.

**Did it work?** See the [Actions tab](https://github.com/achildrenmile/schnitzelarcade/actions). A red `check` means nothing was uploaded. A red `deploy` means the upload or the comparison with the live site failed; read its log.

**Undo a rollout:** press *Revert* on the merged pull request and merge the new one. The old state goes live the same way.

**A new game needs**

- its own folder with an `index.html`: title, `og:` tags, favicon, a link to `/#impressum`, nothing loaded from other servers
- `<game>/<game>-og.jpg`, 1200×630
- its name in `games` in `build.sh` and a tile in `start/index.html`
- made-up characters only: no real people, clubs or call signs

## Tests

```sh
./build.sh /tmp/out
node tools/check.mjs /tmp/out                    # files, titles, og tags, favicon, imprint link, tiles, no foreign servers
npm install --no-save playwright-core            # once; needs Chrome or Chromium
node tools/smoke.mjs /tmp/out                    # opens and starts every game on a PC and a phone screen
node tools/check.mjs /tmp/out --live             # is the live site exactly this build?
```

The tests do not judge balance, jokes or sound. Play the game for that.

## Imprint

There is one imprint, on the start page; all games link to `/#impressum`. Its owner is not in the code: `build.sh` puts `IMPRINT_OWNER` ("name, place") in place of `{{IMPRINT_OWNER}}`. For the live site it is a variable of the GitHub environment `production`. Pull requests and local builds show "nicht konfiguriert"; a deploy without it stops.

Hosting your own copy? Set your own `IMPRINT_OWNER` and check the privacy text in `start/index.html`.

## Deploying by hand

Only if GitHub Actions is not available: `IMPRINT_OWNER="name, place" ./deploy.sh` builds, checks and uploads (one-time login: see its header). It uploads what is in your folder, so be on an up-to-date `main`.

The Cloudflare token (`CLOUDFLARE_API_TOKEN`, permission *Account > Cloudflare Pages > Edit*) and `CLOUDFLARE_ACCOUNT_ID` are secrets of the GitHub environment `production`, which only `main` may use. Pull requests never see them.

Preview images (1200×630): the start page and the single-file games draw their own when opened with `?og`. After replacing one, raise `?v=` in the `og:image` URL.

## Credits

- Der Clubabend, original game: [Sergio (OE8CXC)](https://github.com/Jupiter79)
- Das Landesgericht, original game: [Sergio (OE8CXC)](https://github.com/Jupiter79); defendant, charge and lines changed for this site
- Everything else, voices and hosting: Michael Linder, built with Claude Code
- Font: Press Start 2P, SIL Open Font License ([`shared/font-OFL.txt`](shared/font-OFL.txt))
- Code: [MIT License](LICENSE)
