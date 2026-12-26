# AnimeLovers

Fetch anime series, episodes, and stream mirrors from the AnimeLovers mobile API.

## Requirements

- Node.js 18 or newer
- No account or API key

## Usage

```js
const AnimeLovers = require('./animelovers');

const api = new AnimeLovers();
const series = await api.latest();
const episode = await api.episode(148630);
console.log(episode.stream);
```

## API

| Method | Description |
| --- | --- |
| `latest(page, limit)` | Recently updated series. |
| `trending(page)` | Trending series. |
| `ongoing(page)` | Ongoing series. |
| `movies(page)` | Movie entries. |
| `recommendations()` | Recommended series. |
| `series(page, options)` | Series list with `search`, `genre`, `sortBy`, `order`, `limit`. |
| `search(keyword, page, limit)` | Search series by title. |
| `byGenre(genre, page, limit)` | Series filtered by one or more genres. |
| `detail(slug)` | Series detail with synopsis, episodes, and relations. |
| `seriesById(id)` | Series detail by numeric id. |
| `episode(id)` | Episode detail with stream mirrors per resolution. |
| `lookup(url)` | Episode by its public url slug. |
| `likes(episodeId)` | Like and dislike counters for an episode. |
| `banners()` | Home banner list. |
| `health()` | API status. |

## Output

```json
{
    "id": 148630,
    "episode": "1",
    "url": "al-153308-1",
    "reso": ["480p", "720p"],
    "stream": [
        {
            "reso": "480p",
            "video_data": [
                {
                    "provide": 871,
                    "reso": "480p",
                    "data": "https://storage.animekita.org/ro/bf62-1775380055227.mp4"
                }
            ]
        }
    ]
}
```

## Notes

- Every request runs an X25519 handshake once per instance and reuses the session for 24 hours.
- Request bodies and responses are AES-256-CBC with an OpenSSL `Salted__` envelope.
- Series metadata keeps the app's original Indonesian labels such as `judul` and `sinopsis`.
- Genres and sort fields are validated locally before the request is sent.
