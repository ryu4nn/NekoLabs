# Webtoon

Scrapes the WEBTOON Android API: home feed, title detail, episode lists, search, and rankings.

## Requirements

- Node.js 18+
- `axios` 1.x

## Usage

```js
const Webtoon = require('./webtoon.js');

const toon = new Webtoon();
const popular = await toon.popular(5);
const titleNo = String(popular.titleList[0].titleNo);
const title = await toon.title(titleNo);
const episodes = await toon.episodes(titleNo);
console.log(title.title, episodes.episodeList.length);
```

## API

| Method | Description |
| --- | --- |
| `home(weekday)` | Home feed for a weekday, or the default selection. |
| `hero(deviceKey)` | Hero carousel items. |
| `theme(deviceKey, truncateCount)` | Themed recommendation components. |
| `challenge()` | Challenge home sections. |
| `challengeRealTime(deviceKey)` | Challenge home keyword recommendations. |
| `title(no)` | Title detail. |
| `titleRealTime(no)` | Real-time title sections. |
| `episodes(no, options)` | Episode list by offset, page size, and ordering. |
| `episode(no, episode)` | Episode metadata and image list. |
| `recommendTab(no, deviceKey, type)` | Recommendation tab for a title. |
| `titleRules(no)` | Title ruleset and badges. |
| `search(value, options)` | Search across webtoons, challenges, and short dramas. |
| `searchTabs()` | Search tab definitions. |
| `trending(size)` | Trending titles. |
| `popular(count)` | Popular ranking titles. |
| `genreRanking(genre, count)` | Genre ranking titles. |
| `genreTabs()` | Genre ranking tab definitions. |
| `trendingTabs()` | Trending and popular tab definitions. |
| `ranking(count)` | Ranking tabs with title numbers. |
| `genres()` | Genre list with icons and colors. |
| `onboarding()` | Onboarding genre list. |
| `titles()` | Title list. |
| `banners()` | Title list banners. |
| `service()` | Service info with image domains. |
| `country(code)` | Country info, optionally forced to a country code. |

## Output

```json
{
    "episodeInfo": {
        "episodeSeq": 1,
        "episodeTitle": "Episode 1",
        "nextEpisodeNo": 2,
        "likeItCount": 115403,
        "writingAuthorName": "Peglo",
        "weekday": "TUESDAY",
        "imageInfo": [
            {
                "sortOrder": 1,
                "cutId": 1,
                "url": "/20251105_296/1762286523182gieyQ_JPEG/17622865231643096_Superfish_Episode_1_0001.jpg?type=q70",
                "fileSize": 52856,
                "width": 800,
                "height": 1280
            }
        ]
    }
}
```

## Notes

- Every request is HMAC-SHA1 signed; `msgpad` and `md` are appended after the query string.
- Episode image URLs are relative to `imageDomain` from `service()`.
- `hero()`, `theme()`, `challengeRealTime()`, and `recommendTab()` accept a device key as their `wtu` value; a random one is generated when omitted.
- `language`, `locale`, and `countryCode` default to English and `US`; set them on the instance for another region.
