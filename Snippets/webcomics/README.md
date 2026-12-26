# Webcomics

Fetch Webcomics manga catalogue, chapters, and comments from the Webcomics mobile API.

## Requirements

- Node.js 18 or newer
- No account, a stock device profile is used by default

## Usage

```js
const Webcomics = require('./webcomics');

const api = new Webcomics();
const book = await api.info('67945fa162661d677d599c0f');
const chapters = await api.chapters('67945fa162661d677d599c0f');
console.log(chapters.list);
```

## API

| Method | Description |
| --- | --- |
| `init()` | Home page bootstrap payload. |
| `legacyInit()` | Legacy home bootstrap payload. |
| `config()` | Client configuration and country flags. |
| `categories()` | Category list. |
| `discover()` | Discover page tabs and plate order. |
| `plate(plateIds)` | Content for one or more discover plates. |
| `bookInfos(bookIds, fields)` | Lightweight state for a set of books. |
| `search(keyword, options)` | Search with `sort`, `state`, `paymentStatus`, `tagId`. |
| `info(bookId)` | Book detail with metadata and author. |
| `chapters(bookId, groupIds)` | Chapter list. |
| `chapter(bookId, chapterId, options)` | Chapter pages with image urls. |
| `comments(bookId, chapterId, options)` | Comment thread. |

## Output

```json
{
    "list": [
        {
            "bookId": "67945fa162661d677d599c0f",
            "cover": "http://imgg.mangaina.com/25df1b7c3cc3ad8cf431b986465b00ab.webp",
            "name": "Kehamilan Ular 10 Bulan"
        }
    ]
}
```

## Notes

- Every response is a single encrypted string that is decrypted back into JSON before it is returned.
- The key is sliced out of the response itself, so no key negotiation is needed.
- Content is Indonesian, the app ships no other catalogue.
- `udid`, `user-id`, and the `info` device blob are required on every call.
