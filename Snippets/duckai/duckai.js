const axios = require('axios');
const { JSDOM } = require('jsdom');
const UserAgent = require('user-agents');
const sharp = require('sharp');
const fileType = require('file-type');
const fs = require('node:fs');
const { randomBytes, randomInt, createHash } = require('node:crypto');

class DuckAI {
    constructor(options = {}) {
        this.base = 'https://duck.ai';
        this.beVersion = 'serp_20261204_174213_ET';
        this.feHash = '8bfdb131a9754cd30eb6bd8d94143e5f721e5e2b';
        this.uaFallback = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
        this.platform = 'Linux x86_64';
        this.ua = this.uaFallback;
        this.metaAt = 0;
        this.maxAttempts = 6;
        this.maxImageSize = 12 * 1024 * 1024;
        this.maxFileSize = 5 * 1024 * 1024;
        this.imageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/bmp'];
        this.fileTypes = ['application/pdf'];
        this.models = {
            'gpt-6-luna': ['none', 'low'],
            'gpt-5.4-mini': ['none', 'low', 'medium'],
            'claude-haiku-5-5': ['none', 'low'],
            'tinfoil/gemma4-31b': ['none', 'low'],
            'tinfoil/gpt-oss-120b': ['low'],
            'mistral-small-2603': [],
        };
        this.window = null;
        this.lock = Promise.resolve();
        this.history = [];
        this.options = options || {};
    }

    rand(min, max) {
        return randomInt(min, max + 1);
    }

    hex(size) {
        return randomBytes(size).toString('hex');
    }

    sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    rotate() {
        try {
            const ua = new UserAgent({ deviceCategory: 'desktop' });
            const string = ua.toString();
            if (/Chrome|Firefox|Safari/.test(string)) {
                this.ua = string;
                this.platform = String(ua.data.platform || this.platform);
            }
        } catch {}
    }

    async dom() {
        if (this.window) return this.window;
        const instance = new JSDOM('<!DOCTYPE html><html><head></head><body></body></html>', {
            url: `${this.base}/`,
            runScripts: 'dangerously',
        });
        
        const win = instance.window;
        const define = (key, get) => {
            try {
                Object.defineProperty(win.navigator, key, { configurable: true, get });
            } catch {}
        };

        define('userAgent', () => this.ua);
        define('appVersion', () => this.ua);
        define('platform', () => this.platform);
        define('webdriver', () => false);
        define('vendor', () => 'Google Inc.');
        define('languages', () => ['en-US', 'en']);
        define('hardwareConcurrency', () => 8);
        define('deviceMemory', () => 8);
        define('plugins', () => ({ length: this.rand(2, 5) }));

        try {
            win.chrome = { runtime: { id: undefined } };
        } catch {}

        this.window = win;
        return win;
    }

    async exclusive(task) {
        const run = this.lock.then(task, task);
        this.lock = run.then(
            () => undefined,
            () => undefined
        );

        return run;
    }

    async siteMeta() {
        if (this.metaAt && Date.now() - this.metaAt < 30 * 60 * 1000) {
            return { beVersion: this.beVersion, feHash: this.feHash };
        }

        try {
            const { data } = await axios.get(`${this.base}/`, {
                responseType: 'text',
                timeout: 15000,
                headers: { 'user-agent': this.ua },
            });

            const be = (String(data).match(/serp_\d{8}_\d{6}_ET/) || [])[0];
            const fe = (String(data).match(/[a-f0-9]{40}/) || [])[0];
            if (be) this.beVersion = be;
            if (fe) this.feHash = fe;
        } catch {}

        this.metaAt = Date.now();
        return { beVersion: this.beVersion, feHash: this.feHash };
    }

    async solve(raw) {
        let source;

        try {
            source = Buffer.from(decodeURIComponent(raw), 'base64').toString('utf8');
        } catch {
            source = Buffer.from(raw, 'base64').toString('utf8');
        }

        return this.exclusive(async () => {
            const win = await this.dom();
            win.__DDG_BE_VERSION__ = this.beVersion;
            win.__DDG_FE_CHAT_HASH__ = this.feHash;

            try {
                win.document.head.innerHTML = '';
                win.document.body.innerHTML = '';
            } catch {}

            const result = await win.eval(`(async()=>{return await ${source}})()`);
            const clientHashes = await Promise.all(
                (result.client_hashes || []).map((item) => createHash('sha256').update(String(item)).digest('base64'))
            );

            return Buffer.from(
                JSON.stringify({
                    server_hashes: result.server_hashes || [],
                    client_hashes: clientHashes,
                    signals: result.signals || {},
                    meta: {
                        ...(result.meta || {}),
                        v: '4',
                        origin: this.base,
                        stack: `Error\n    at l (${this.base}/dist/duckai-dist/entry.duckai.js:2:1)`,
                        duration: String(this.rand(30, 200)),
                    },
                })
            ).toString('base64');
        });
    }

    async read(source) {
        if (Buffer.isBuffer(source)) {
            if (!source.length) throw new Error('Attachment is empty.');
            return source;
        }

        if (typeof source !== 'string') throw new Error('Attachment source is invalid.');
        if (/^https?:\/\//i.test(source)) {
            const { data, status } = await axios
                .get(source, {
                    responseType: 'arraybuffer',
                    maxContentLength: this.maxImageSize,
                    timeout: 30000,
                    validateStatus: () => true,
                    headers: { 'user-agent': this.ua, accept: '*/*' },
                })
                .catch((error) => {
                    throw new Error(`Attachment download failed: ${error.message}`);
                });
            if (status >= 400) throw new Error(`Attachment download failed: HTTP ${status}`);
            return Buffer.from(data);
        }

        if (!fs.existsSync(source)) throw new Error(`Attachment not found: ${source}`);
        const buffer = fs.readFileSync(source);
        if (!buffer.length) throw new Error('Attachment is empty.');
        return buffer;
    }

    async attachment(source) {
        const buffer = await this.read(source);
        const detected = await fileType.fromBuffer(buffer);
        if (!detected) throw new Error('Unsupported attachment type.');
        const name = `upload_${this.hex(8)}.${detected.ext}`;
        if (this.imageTypes.includes(detected.mime)) {
            if (buffer.length > this.maxImageSize) throw new Error(`Image exceeds ${this.maxImageSize} bytes.`);
            let webp;
            try {
                webp = await sharp(buffer).webp({ quality: 90 }).toBuffer();
            } catch (error) {
                throw new Error(`Image conversion failed: ${error.message}`);
            }
            return { type: 'image', mimeType: 'image/webp', image: `data:image/webp;base64,${webp.toString('base64')}` };
        }

        if (!this.fileTypes.includes(detected.mime)) throw new Error(`Unsupported attachment type: ${detected.mime}`);
        if (buffer.length > this.maxFileSize) throw new Error(`File exceeds ${this.maxFileSize} bytes.`);
        return {
            type: 'file',
            content: buffer.toString('base64'),
            encoding: 'base64',
            mimeType: detected.mime,
            filename: name,
        };
    }

    effort(model, effort) {
        const allowed = this.models[model];
        if (!allowed || !allowed.length) return undefined;
        if (!effort) return allowed[0];
        if (allowed.includes(effort)) return effort;
        throw new Error(`Model ${model} accepts effort ${allowed.join(', ')}.`);
    }

    parse(raw) {
        let text = '';
        const sources = [];
        let model = null;
        for (const line of String(raw).split('\n')) {
            if (!line.startsWith('data: {')) continue;
            let data;

            try {
                data = JSON.parse(line.slice(6));
            } catch {
                continue;
            }

            if (data.model) model = data.model;
            if (data.role === 'assistant' && data.action === 'success' && typeof data.message === 'string') {
                text += data.message;
            }

            if (data.role === 'source' && data.source) {
                sources.push({ url: data.source.url, title: data.source.title, site: data.source.site });
            }
        }

        const failure = String(raw).match(/"type":"([^"]+)"/);
        return { text: text.trim(), sources, model, failure: failure ? failure[1] : null };
    }

    async chat(prompt, options = {}) {
        const {
            model = 'gpt-6-luna',
            effort,
            attachments = [],
            history = this.history,
            tools = {},
            maxAttempts = this.maxAttempts,
        } = options || {};

        const content = [];
        if (prompt) content.push({ type: 'text', text: String(prompt) });
        for (const source of attachments.filter(Boolean)) content.push(await this.attachment(source));
        if (!content.length) throw new Error('Prompt or attachment is required.');

        const metadata = {};
        if (tools.webSearch || tools.generateImage) {
            metadata.toolChoice = {};
            if (tools.webSearch) metadata.toolChoice.WebSearch = true;
            if (tools.generateImage) metadata.toolChoice.GenerateImage = true;
        }

        const messages = [...history, { role: 'user', content }];
        const reasoningEffort = this.effort(model, effort);
        let lastError = null;

        for (let attempt = 0; attempt < maxAttempts; attempt++) {
            this.rotate();
            const journey = this.hex(16);
            const client = axios.create({
                baseURL: this.base,
                headers: {
                    'user-agent': this.ua,
                    accept: '*/*',
                    'accept-language': 'en-US,en;q=0.9',
                    origin: this.base,
                    referer: `${this.base}/`,
                },
                validateStatus: () => true,
                timeout: this.options.timeout || 120000,
            });

            try {
                const meta = await this.siteMeta();
                const status = await client.get('/duckchat/v1/status', {
                    headers: { 'x-vqd-accept': '1', 'x-ddg-journey-id': journey },
                });

                const challenge = status.headers['x-vqd-hash-1'];
                if (!challenge) {
                    lastError = `status ${status.status} without challenge`;
                    continue;
                }

                const vqd = await this.solve(challenge);
                const signals = Buffer.from(
                    JSON.stringify({
                        start: Date.now() - this.rand(1800, 4000),
                        events: [
                            { name: 'startNewChat_free', delta: this.rand(1500, 4000) },
                            { name: 'initSwitchModel', delta: this.rand(2000, 5000) },
                        ],
                        end: this.rand(3000, 8000),
                    })
                ).toString('base64');

                const body = {
                    model,
                    messages,
                    canUseTools: true,
                    reasoningEffort,
                    canUseApproxLocation: null,
                    canDelegateImageGeneration: null,
                    replySuggestionsVersion: 1,
                    canShowGreeting: false,
                };

                if (metadata.toolChoice) body.metadata = metadata;
                const chat = await client.post('/duckchat/v1/chat', body, {
                    headers: {
                        accept: 'text/event-stream',
                        'content-type': 'application/json',
                        'x-ddg-journey-id': journey,
                        'x-vqd-hash-1': vqd,
                        'x-fe-signals': signals,
                        'x-fe-version': `${meta.beVersion}-${meta.feHash}`,
                        'x-duckai-consent-purposes': 'user-location,image-generation,web-search',
                        'x-duckai-continuation': 'resubmit-context',
                        'x-duckai-tool-approval': 'web-search',
                    },
                    responseType: 'text',
                });

                const parsed = this.parse(chat.data);
                if (chat.status === 200 && parsed.text) {
                    this.history = [...messages, { role: 'assistant', content: parsed.text }];
                    return {
                        text: parsed.text,
                        sources: parsed.sources,
                        model: parsed.model || model,
                        error: null,
                        attempts: attempt + 1,
                    };
                }
                
                if (chat.status === 404 && parsed.failure === 'ERR_MODEL_RESTRICTED') {
                    throw new Error(`Model ${model} requires a signed-in account.`);
                }

                if (chat.status === 400) {
                    throw new Error(`Request rejected for model ${model} with effort ${reasoningEffort}.`);
                }

                lastError = chat.status === 200 ? 'empty response' : `HTTP ${chat.status} ${parsed.failure || ''}`.trim();
            } catch (error) {
                if (/requires a signed-in|Request rejected/.test(error.message)) throw error;
                lastError = error.message;
            }

            await this.sleep(800 + attempt * 700);
        }

        return { text: '', sources: [], model, error: lastError || 'request failed', attempts: maxAttempts };
    }

    reset() {
        this.history = [];
        return this;
    }
}

const d = new DuckAI();
d.chat('hi').then(console.log)