# Dramabox (Web)

Scrapes the Dramabox web catalog: home feed, browse listings, search, and drama detail with chapter video links.

## Requirements

- Node.js 18+
- `axios` 1.x

## Usage

```js
const DramaBox = require('./dramabox.js');

const drama = new DramaBox();
const detail = await drama.book('41000117672');
console.log(detail.info.bookName, detail.chapters.length);
```

## API

| Method | Description |
| --- | --- |
| `home()` | Featured books and the home page sections. |
| `browse(type, page)` | Books for a type ID, plus the type list. Defaults to type `0` and page `1`. |
| `search(query, page)` | Search results, performers, and similar books. |
| `book(id)` | Book info, chapters, recommendations, and language list. |
| `chapters(id)` | Chapter list only. |

## Output

```json
{
    "info": {
        "bookId": "41000117672",
        "bookName": "Forever After, Never Again",
        "chapterCount": 81,
        "cover": "https://thwztchapter.dramaboxdb.com/data/cppartner/4x1/...",
        "language": "ENGLISH",
        "typeTwoNames": ["Romance"],
        ...
    },
    "chapters": [
        {
            "id": "595589489",
            "name": "第一集",
            "index": 0,
            "indexStr": "001",
            "unlock": true,
            "duration": 179187,
            "cover": "https://thwztvideo.dramaboxdb.com/...",
            "mp4": "https://hwvideoseo.dramaboxdb.com/98/.../595589489.720p.narrowv3.mp4?Expires=...",
            ...
        }
    ],
    ...
}
```

## Notes

- Reads the `__NEXT_DATA__` JSON embedded in each `https://www.dramabox.com` page; no API key or signature is used.
- `browse` page 1 uses `/browse/<type>`, later pages use `/browse/<type>/<page>`; `0` means all types.
- `mp4` links are signed and expire, and only unlocked chapters carry one. Locked chapters have `unlock: false` and no `mp4`.
- The user agent must stay generic; a full Chrome UA string gets a 403.
