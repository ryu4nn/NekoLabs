# Duck.ai

Chat client for duck.ai. Sends prompts, keeps conversation history, and attaches images or PDF files.

## Requirements

- Node.js 18+
- `axios`, `jsdom`, `sharp`, `file-type`, `user-agents`

## Usage

```js
const DuckAI = require('./duckduckgo-ai.js');

const duck = new DuckAI();

const first = await duck.chat('Nama saya Riru. Ingat ya.');
const next = await duck.chat('Siapa nama saya?');
console.log(next.text);
```

Pass `attachments` with local paths, `http(s)` URLs, or `Buffer`s to attach files. `{ model, effort, tools, history, maxAttempts }` adjust the request; `tools` takes `{ webSearch, generateImage }`.

## API

| Method | Description |
| --- | --- |
| `chat(prompt, options)` | Send a prompt and return the reply. Every reply is appended to the instance history, so consecutive calls continue the same conversation. |
| `reset()` | Clear the stored conversation history. |

## Output

```json
{
    "text": "Nama Anda Riru.",
    "sources": [],
    "model": "gpt-6-luna",
    "error": null,
    "attempts": 3
}
```

`sources` holds `{ url, title, site }` entries produced by the web search tool.

## Notes

- Attachments are typed with `file-type`, not by file name. Images are re-encoded to WebP because `gpt-6-luna` refuses every other mime type with `418`; PDFs are sent inline as base64. Any other type is rejected before the request. The uploaded file name is generated as `upload_<hex>.<ext>` with the extension taken from the detected type.
- Anonymous sessions reach the free tier only: `gpt-6-luna` and `claude-haiku-5-5` take effort `none` or `low`, `gpt-5.4-mini` also takes `medium`, `tinfoil/gpt-oss-120b` takes `low` alone, and `mistral-small-2603` takes none. Any other value is answered with `400`, so it is validated before sending. `gpt-6.1-terra`, `gpt-6.2-sol`, `claude-sonnet-5-5`, and `claude-opus-5-5` need a Plus or Pro session and answer with `404 ERR_MODEL_RESTRICTED`.
- Every request is signed with an `x-vqd-hash-1` token. The token is a base64 payload wrapping a JavaScript challenge, fetched from `/duckchat/v1/status` and evaluated inside a shared jsdom window; the client hashes are SHA-256 hashed into the final payload.
- HTTP 418 is a challenge mismatch, not a rate limit. Each attempt rotates the user agent, journey id, and challenge, which is what clears it. Assistant turns are sent back as `{ role: 'assistant', content: '<text>' }`; any other shape is rejected with `400`.
