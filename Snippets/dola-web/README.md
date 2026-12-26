# Dola (Web)

Chat client for dola.com. Sends prompts, keeps conversation context, and attaches images through an anonymous web session.

## Requirements

- Node.js 18+
- `axios`, `axios-cookiejar-support`, `tough-cookie`

## Usage

```js
const Dola = require('./dola.js');

const dola = new Dola();

const first = await dola.chat('Nama saya Riru. Ingat ya.');
const next = await dola.chat('Siapa nama saya?', {
    conversationId: first.conversationId,
    sectionId: first.sectionId,
});
console.log(next.text);
```

## API

| Method | Description |
| --- | --- |
| `chat(message, options)` | Send a prompt and return the reply. Options: `conversationId`, `sectionId`, `images`, `deepThink`. |

`images` accepts local paths, `http(s)` URLs, and `Buffer`s. `conversationId` and `sectionId` come from the previous reply; without them a new conversation starts.

## Output

```json
{
    "text": "Nama kamu adalah Riru.",
    "images": [],
    "error": null,
    "messageId": "1763807570093585",
    "conversationId": "38418644825551377",
    "sectionId": "38418644825551633",
    "agentName": "Doubao"
}
```

## Notes

- Every request is signed with a ByteDance `a_bogus` token. The `bdms` SDK from the Dola bundle runs inside a `node:vm` sandbox and signs through its own `XMLHttpRequest` hook. The SDK URL is a constant; update it when Dola rebuilds its frontend.
- The sandbox leaks enumerable marker properties onto host prototypes, which breaks unrelated code that uses `for..in`. Those properties are deleted after every SDK call.
- The session is created on first use: `GET /chat/` seeds cookies, then `get_web_anon_id` returns the identity used for every later call. No account is required.
- Images upload to `imagex` with a SigV4 request: `prepare_upload`, `ApplyImageUpload`, the bytes with a CRC32 header, then `CommitImageUpload`. Capped at 12 MB; unknown formats are sent as JPEG.
