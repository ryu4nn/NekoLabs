# Noveltoon

Scrapes the NovelToon Android API: novel catalog, search, rankings, chapter text, and community feed.

## Requirements

- Node.js 18+
- `axios` 1.x

## Usage

```js
const NovelToon = require('./noveltoon.js');

const toon = new NovelToon();
const list = await toon.browse();
const episodes = await toon.episodes(list[0].id);
const chapter = await toon.read(episodes[0].id);
console.log(list[0].title, chapter.messages.length);
```

## API

| Method | Description |
| --- | --- |
| `home()` | Splash, banners, icons, suggestion shelves, and discover list. |
| `channels()` | Top-level channel pages. |
| `genres()` | Genre list for the current language. |
| `filters(type)` | Genre and tag groups for a content type. |
| `listFilters(type)` | Sort and status filters for the browse list. |
| `browse(options)` | Novel list by type, page, order, status, gender, or category. |
| `search(word, page)` | Search results. |
| `searchTabs(word)` | Search result tab definitions. |
| `suggest(word)` | Search autocomplete. |
| `hotWords()` | Trending search terms. |
| `rankingFilters(projectType)` | Ranking topic and subject definitions. |
| `ranking(options)` | Ranking entries for a topic and subject. |
| `topTags()` | Tag popularity ranking. |
| `detail(id)` | Title detail with author, tags, and first episode. |
| `episodes(id)` | Episode list for a title. |
| `content(episodeId)` | Chapter metadata and the chapter file URL. |
| `read(episodeId)` | Decrypted chapter messages. |
| `info(ids)` | Compact title info for one or more IDs. |
| `related(id)` | Also-likes, may-like, and bookcase recommendations. |
| `comments(options)` | Comment page for a title or episode. |
| `hotComments(options)` | Hot comments for a title or episode. |
| `posts(page)` | Community post feed. |
| `topics(page)` | Community topics. |
| `hotTopics()` | Trending community topics. |
| `emoji()` | Comment emoji map. |
| `firstRelease()` | First-release titles. |
| `channelPage(options)` | Channel landing page. |
| `rooms()` | Writing room list. |
| `broadcast()` | Author broadcast banners. |

## Output

```json
{
    "messages": [
        {
            "id": 5073688621,
            "character_id": 0,
            "type": 1,
            "position": 0,
            "content": "Emrys's pov :"
        }
    ]
}
```

## Notes

- Chapter files are `*.bin` blobs; `read()` applies the byte substitution and rotation tables and parses the resulting JSON.
- Content types are `1` comic, `2` chat story, `4` novel; `browse()` defaults to `4`.
- Signing matches MangaToon because both apps share one backend.
- `null` values are dropped from every response.
