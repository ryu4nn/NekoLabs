# NekoLabs.

> Code snippets, scripts, and tiny utilities from the NekoLabs lab, all in one place.

This repository is the public source behind **[snippets.nekolabs.pl](https://snippets.nekolabs.pl/)** — a browsable collection of small, self-contained Node.js utilities and unofficial service clients. Every entry lives in its own folder with a dedicated README documenting its requirements and API.

## Repository layout

```text
Snippets/
  <name>/
    <name>.js      # self-contained CommonJS module
    README.md      # requirements, API reference, and examples
```

The folder name always matches the module filename without its extension. Each folder's `README.md` is the place to look for details on that specific utility.

The [NekoLabs Snippets](https://snippets.nekolabs.pl/) site reads this repository directly through the GitHub API and caches the listing for 5 minutes. New entries can be added manually or uploaded from [snippets.nekolabs.pl/upload](https://snippets.nekolabs.pl/upload).

## Notes

- **Unofficial.** Nothing here is affiliated with or endorsed by the services the utilities interact with.
- Endpoints, keys, tokens, and request signing details are taken from public clients or shipped app artifacts for interoperability and educational purposes. Services may change or break them at any time.
- Use them responsibly and follow each service's terms of service and the laws that apply to you.
- Utilities are shared as-is for reference and learning.

## Team

NekoLabs. is built by Ryuann ([@ryu4nn](https://github.com/ryu4nn)) and Nyxz ([@andhikagg](https://github.com/andhikagg)).

- Website: [snippets.nekolabs.pl](https://snippets.nekolabs.pl/)
- Repository: [github.com/ryu4nn/NekoLabs](https://github.com/ryu4nn/NekoLabs)
