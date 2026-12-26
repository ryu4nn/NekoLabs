# Mangatoon

Scrapes the MangaToon Android API: catalog, search, rankings, chapter images, and comments.

## Requirements

- Node.js 18+
- `axios` 1.x

## Usage

```js
const MangaToon = require('./mangatoon.js');

const toon = new MangaToon();
const detail = await toon.detail('3727959');
const episodes = await toon.episodes(detail.id);
const pages = await toon.pictures(episodes[0].id);
console.log(detail.title, episodes.length, pages.length);
```

## API

| Method | Description |
| --- | --- |
| `home()` | Splash, banners, icons, suggestion shelves, and discover list. |
| `channels()` | Top-level channel pages. |
| `filters(type)` | Genre and tag groups for a content type. |
| `listFilters(type)` | Sort and status filters for the browse list. |
| `browse(options)` | Content list by type, page, order, status, gender, or category. |
| `search(word, page)` | Search results. |
| `searchTabs(word)` | Search result tab definitions. |
| `suggest(word)` | Search autocomplete. |
| `hotWords()` | Trending search terms. |
| `rankingFilters(projectType)` | Ranking topic and subject definitions. |
| `ranking(options)` | Ranking entries for a topic and subject. |
| `topTags()` | Tag popularity ranking. |
| `detail(id)` | Title detail with author, tags, and first episode. |
| `episodes(id)` | Episode list for a title. |
| `pictures(episodeId)` | Comic page images for an episode. |
| `info(ids)` | Compact title info for one or more IDs. |
| `related(id)` | Also-likes, may-like, and bookcase recommendations. |
| `series(id)` | Titles in the same series. |
| `comments(options)` | Comment page for a title or episode. |
| `hotComments(options)` | Hot comments for a title or episode. |
| `posts(page)` | Community post feed. |
| `topics(page)` | Community topics. |
| `hotTopics()` | Trending community topics. |
| `emoji()` | Comment emoji map. |
| `firstRelease()` | First-release titles. |
| `channelPage(options)` | Channel landing page. |

## Output

```json
{
    "id": 3727959,
    "title": "Only Love",
    "type": 1,
    "score": 4.760663507109005,
    "watch_count": 3216044,
    "favorite_count": 10972,
    "is_end": false,
    "image_url": "http://cn-e-pic.mangatoon.mobi/cartoon-posters/37279597b3e.webp-posterup6",
    "tags": [
        { "id": 8, "name": "Romance", "type": 1 },
        { "id": 2, "name": "School life", "type": 2 }
    ],
    "first_episode": { "id": 172127, "title": "Episode 1" }
}
```

## Notes

- Requests are RSA encrypted and MD5 signed; `axios` carries the result as `toon_data` with a matching `toon_s` timestamp.
- Content types are `1` comic, `2` chat story, `4` novel.
- `pictures()` returns the encrypted CDN image list; URLs download as-is.
- `null` values are dropped from every response.
