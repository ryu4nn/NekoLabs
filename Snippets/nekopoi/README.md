# NekoPoi

Query the NekoPoi API for listings, genres, search results, and post details.

Endpoint, path, token, and app signature come from the app's native library, not from a third party.

## Requirements

- Node.js 18+
- `axios` 1.x

## Usage

```js
const NekoPoi = require('./nekopoi.js');

const neko = new NekoPoi();
const result = await neko.search('shoujo ramune');
console.log(result);
```

## API

| Method | Description |
| --- | --- |
| `latest(page)` | Recent posts. Defaults to page 1. |
| `list(letter, type, page)` | Index listing. `letter` is `0-9` or `a` to `z`; `type` is one of `hentai`, `2d_animation`, `3d_hentai`, `jav`, `jav_cosplay`. |
| `genre(name)` | Posts for a genre name, case-insensitive. |
| `genres()` | Map of every genre name to its term ID. Cached after the first call. |
| `search(query, page)` | Free-text search. |
| `post(id)` | Single post with metadata, streams, and download links. |
| `series(id)` | Series detail for a post ID. |

Every method returns the parsed JSON response. Paginated endpoints expose `total`, `totalPages`, and `result`.

## Output

```json
{
    "total": 200,
    "totalPages": 54,
    "result": [
        {
            "id": 15482,
            "date": "Oktober 23, 2026",
            "title": "Shoujo Ramune Episode 8 Subtitle Indonesia",
            "image": "https://p.3z094n2681i06q8k14w31cu4q80d5p.com/wp-content/uploads/...",
            "type": "hentai"
        }
    ]
}
```

`latest()` returns two keys instead:

```json
{
    "carousel": [{ "id": 65754, "date": "2026-12-07 14:36:39", "title": "Sare Tsuma wa Ubawaretai", "slug": "sare-tsuma-wa-ubawaretai", "image": "...", "description": "..." }],
    "posts": []
}
```

Post detail:

```json
{
    "id": 65754,
    "date": "2026-12-07 14:36:39",
    "title": "Sare Tsuma wa Ubawaretai",
    "slug": "sare-tsuma-wa-ubawaretai",
    "content": "...",
    "image": "https://p.3z094n2681i06q8k14w31cu4q80d5p.com/wp-content/uploads/...",
    "series": null,
    "note": "",
    "streamnote": "",
    "stream": [],
    "download": null
}
```

## Genre terms

`genre()` resolves the name against `/genre` instead of a local array. The API exposes 78 genres with non-sequential term IDs, so a hardcoded index does not work.

```js
const map = await neko.genres();
map.get('loli');
```

## Token origin

All four secrets are base64 strings inside `.rodata` of `lib/arm64-v8a/libnative-lib.so`, returned by JNI exports:

| Export | Value |
| --- | --- |
| `Java_com_kcstream_cing_api_Service_getAPIUrl` | `https://api.explorethefrontierforlimitlessimaginationanddiscov.com` |
| `Java_com_kcstream_cing_api_Service_getAPIPath` | `330cceade91a6a9cd30fb8042222ed56/71b8acf33b508c7543592acd9d9eb70d` |
| `Java_com_kcstream_cing_api_Service_getAPIKey` | the `token` header |
| `Java_com_kcstream_cing_api_Service_getAPISignature` | the `appsignature` header |

`appbuildcode` is `25301`, matching the app build `2.5.3-build01`. Extract with:

```bash
unzip -p nekopoi.apk lib/arm64-v8a/libnative-lib.so > libnative-lib.so
strings -n 20 libnative-lib.so | grep -E '^[A-Za-z0-9+/]{40,}={0,2}$' | base64 -d
```

## Notes

- Requests need `token`, `appsignature`, `appbuildcode`, and the `okhttp/4.10.0` user agent. Missing or wrong values return 403.
- A missing genre, invalid page, or unknown ID throws with the list of valid values.
- HTTP failures raise the status and reason. Upstream `{ error }` payloads raise the message, for example `Post not found`.
