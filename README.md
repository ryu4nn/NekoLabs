# NekoLabs.

> Code snippets, scripts, and tiny utilities from the NekoLabs lab, all in one place.

This repository is the public source behind **[snippets.nekolabs.pl](https://snippets.nekolabs.pl/)** — a browsable collection of unofficial Node.js clients and scrapers for services we use and tinker with. Every snippet is a single self-contained CommonJS module, documented with its own README and ready to drop into a project.

## Snippets

| Snippet | File | What it does | Requirements |
| --- | --- | --- | --- |
| [AnimeLovers](Snippets/animelovers/README.md) | `Snippets/animelovers/animelovers.js` | Anime catalogue, search, episodes, and stream mirrors from the AnimeLovers mobile API. | Node.js 18+, `axios` |
| [Dola (Web)](Snippets/dola-web/README.md) | `Snippets/dola-web/dola-web.js` | Chat client for dola.com with conversation context and image attachments. | Node.js 18+, `axios`, `axios-cookiejar-support`, `tough-cookie` |
| [DramaBox (Web)](Snippets/dramabox-web/README.md) | `Snippets/dramabox-web/dramabox-web.js` | Dramabox web catalogue: home feed, browse, search, and drama details with chapter links. | Node.js 18+, `axios` |
| [Duck.ai](Snippets/duckai/README.md) | `Snippets/duckai/duckai.js` | Duck.ai chat client with history, image/PDF attachments, web search, and image generation. | Node.js 18+, `axios`, `jsdom`, `sharp`, `file-type`, `user-agents` |
| [MangaToon](Snippets/mangatoon/README.md) | `Snippets/mangatoon/mangatoon.js` | MangaToon Android API: catalogue, search, rankings, chapter images, and comments. | Node.js 18+, `axios` |
| [MLBB Stalk](Snippets/mlbb-stalk/README.md) | `Snippets/mlbb-stalk/mlbb-stalk.js` | Mobile Legends: Bang Bang account profiles via the game's own zone protocol. | Node.js 20+, outbound TCP access |
| [NekoPoi](Snippets/nekopoi/README.md) | `Snippets/nekopoi/nekopoi.js` | NekoPoi API: listings, genres, search results, and post details. | Node.js 18+, `axios` |
| [NovelToon](Snippets/noveltoon/README.md) | `Snippets/noveltoon/noveltoon.js` | NovelToon Android API: catalogue, search, rankings, chapter text, and community feed. | Node.js 18+, `axios` |
| [Viu](Snippets/viu/README.md) | `Snippets/viu/viu.js` | Viu mobile API: catalogue, recommendations, and playback streams. | Node.js 18+, `axios` |
| [Webcomics](Snippets/webcomics/README.md) | `Snippets/webcomics/webcomics.js` | Webcomics manga catalogue, chapters, and comments from the mobile API. | Node.js 18+, `axios` |
| [Webtoon](Snippets/webtoon/README.md) | `Snippets/webtoon/webtoon.js` | WEBTOON Android API: home feed, title detail, episode lists, search, and rankings. | Node.js 18+, `axios` |

Each folder under `Snippets/` contains `<name>.js` and a `README.md` with the full method list, options, and example output.

## Usage

The snippets are not published as an npm package. Copy a folder (or just the `.js` file) into your project, install its dependencies, and require it:

```js
const MangaToon = require('./Snippets/mangatoon/mangatoon');

const toon = new MangaToon();
const detail = await toon.detail('3727959');
console.log(detail.title);
```

For example, the snippet above needs `npm install axios`. Check each snippet's README for its exact requirements and API.

## Repository layout

```text
Snippets/
  <name>/
    <name>.js      # self-contained CommonJS client
    README.md      # API reference, options, and examples
```

The folder name always matches the snippet filename without its extension.

The [NekoLabs Snippets](https://snippets.nekolabs.pl/) site reads this repository directly through the GitHub API and caches the listing for 5 minutes. To publish a new snippet, either:

- add `Snippets/<name>/<name>.js` (plus an optional `README.md`) manually, or
- upload it from [snippets.nekolabs.pl/upload](https://snippets.nekolabs.pl/upload).

## Notes

- **Unofficial.** None of these snippets are affiliated with or endorsed by the services they talk to.
- Endpoints, keys, tokens, and request signing details are taken from public clients or shipped app artifacts for interoperability and educational purposes. Services may change or break them at any time.
- Use them responsibly and follow each service's terms of service and the laws that apply to you.
- Snippets are shared as-is for reference and learning.

## Team

NekoLabs. is built by Ryuann ([@ryu4nn](https://github.com/ryu4nn)) and Nyxz ([@andhikagg](https://github.com/andhikagg)).

- Website: [snippets.nekolabs.pl](https://snippets.nekolabs.pl/)
- Repository: [github.com/ryu4nn/NekoLabs](https://github.com/ryu4nn/NekoLabs)
