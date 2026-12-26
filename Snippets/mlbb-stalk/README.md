# MLBB Stalk

Fetch a Mobile Legends: Bang Bang account profile by role ID using the game's own zone protocol.

No third-party API. All endpoints, opcodes, framing and headers are taken from the APK.

## Requirements

- Node.js 20+
- Outbound TCP access to the MLBB auth and zone servers

## Usage

```js
const MLBBStalk = require('./mlbb-stalk.js');

const stalk = new MLBBStalk();
const profile = await stalk.byId(882232197);
console.log(profile);
```

Explicit zone, skipping the search step:

```js
const profile = await stalk.byId(882232197, 12488);
```

## API

| Method | Description |
| --- | --- |
| `byId(target, zoneId)` | Resolve and return a formatted profile. `target` may be a number or a string like `"882232197 (12488)"`. |
| `fetch(roleId, zoneId)` | Single attempt, no retry. |
| `search(roleId)` | Search for a role and return matching `{ roleId, zoneId, nickname }` entries. |
| `profile(roleId, zoneId)` | Raw decoded profile response. |
| `formatProfile(raw, meta)` | Convert a raw response into the output shape below. |
| `open()` | Connect and complete the handshake. Required before direct `search` or `profile` calls. |
| `heroName(id)` | Resolve a hero ID to a name. |
| `rankOf(level)` | Resolve a rank level to `{ level, name, division, fullName }`. |
| `parseTarget(value, zoneId)` | Normalize input into `{ roleId, zoneId }`. |
| `close()` | Close the open socket. |

`byId` retries three times by default. The zone server drops roughly one in three handshakes.

## Output

```json
{
    "roleId": 882232197,
    "zoneId": 12488,
    "nickname": "Niancyyy.",
    "level": 125,
    "gender": "female",
    "rank": { "level": 80, "name": "Epic", "division": "V", "fullName": "Epic V" },
    "historyMaxRank": { "level": 239, "name": "Glorious Mythic", "fullName": "Glorious Mythic" },
    "country": "id",
    "location": "Indonesia, Bali, Jembrana, Negara, Lelateng",
    "squad": { "name": "MOTH.AURA", "tag": "AURA" },
    "teamId": 6273912,
    "avatar": "https://wsavatar.yuanzhanapp.com/dist/face/...",
    "collection": { "skins": 553, "achievementScore": 116010, "popularity": 5664 },
    "stats": { "allTime": {}, "season": {} },
    "mostUsedHeroes": [{ "heroId": 31, "hero": "Moskov", "uses": 8 }],
    "recentHeroes": [{ "heroId": 31, "hero": "Moskov", "cultivateLevel": 2 }],
    "photos": [{ "index": 1, "url": "https://wsavatar.yuanzhanapp.com/dist/photo/...", "uploadedAt": "2025-05-14T11:56:14.000Z" }],
    "socialSign": "Nihaoo..."
}
```

Fields that the server does not return are omitted. Null values are not emitted.

## Hero IDs

Heroes 1–135 resolve from the shipped table. Heroes 294–298 are the Classic variants:

| ID | Name | Base hero |
| --- | --- | --- |
| 294 | Classic Zilong | 16 |
| 295 | Classic Yi Sun-Shin | 30 |
| 296 | Classic Vexana | 38 |
| 297 | Classic Akai | 9 |
| 298 | Classic Chou | 26 |

Unknown IDs render as `Hero <id>`.

Values that are not heroes stay unresolved by design. For example `279` is a costume code for Wukong skin 8 (`27 * 10 + 9`), not a hero ID.

## Notes

- 4-space indentation, CommonJS, class-based.
- Constants, opcodes, rank table and hero table live in the constructor.
- Socket and zlib are the only module-level requires.