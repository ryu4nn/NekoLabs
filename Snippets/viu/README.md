# Viu

Fetch Viu catalogue, recommendations, and playback streams from the Viu mobile API.

## Requirements

- Node.js 18 or newer
- No account, the client requests an anonymous token on first use

## Usage

```js
const Viu = require('./viu');

const api = new Viu();
const home = await api.home();
const stream = await api.playback(1166319417);
console.log(stream.data.stream);
```

## API

| Method | Description |
| --- | --- |
| `config()` | App configuration including carrier and region defaults. |
| `home(language)` | Home page layout and shelves. |
| `recommendations(pageType, language)` | Audience targeting recommendations. |
| `categories(language)` | Category tree. |
| `live(language)` | Live channel list. |
| `envInfo(language)` | Environment info such as CDN hosts. |
| `prediction(keyword, language)` | Search suggestions. |
| `defaultKeywords(language)` | Default search keywords. |
| `search(keyword, language)` | Search catalogue by keyword. |
| `detail(productId, seriesId, language)` | Series detail with synopsis and episodes. |
| `productList(productId, seriesId, language)` | Episodes belonging to a series. |
| `playback(productId, language)` | Stream sources for a product. |
| `playbackMicrodrama(ccsId, language)` | Stream sources for a microdrama episode. |
| `microdramaForYou(limit, offset, language)` | Microdrama feed. |

## Output

```json
{
    "status": 1,
    "data": {
        "grid": [
            {
                "grid_id": "1111",
                "name": "Horor Favorit",
                "data_type": "1"
            }
        ]
    }
}
```

## Notes

- Pass `en` or `id` as the language argument, English maps to language flag 3 and Indonesian to 8.
- The anonymous token is cached per instance and reused for every following request.
- `platform: android` and an `okhttp` user agent are required on the token request.
