const axios = require('axios');
const { wrapper } = require('axios-cookiejar-support');
const { CookieJar } = require('tough-cookie');
const { createContext, runInContext } = require('node:vm');
const { randomUUID, randomInt, createHash, createHmac } = require('node:crypto');
const { setDefaultResultOrder } = require('node:dns');
const fs = require('node:fs');

try {
    setDefaultResultOrder('ipv4first');
} catch {}

class Dola {
    constructor(options = {}) {
        this.base = 'https://www.dola.com';
        this.sdk = 'https://sf-flow-web-cdn.ciciai.com/obj/ocean-flow-web-sg/dola_web/static/js/async/bdms-sdk.73a2ce5cc9.js';
        this.agent = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36';
        this.aid = '495671';
        this.botId = '7339470689562525703';
        this.code = '20800';
        this.version = '3.48.0';
        this.language = 'id';
        this.region = 'ID';
        this.timezone = 'Asia/Jakarta';
        this.pageId = 26930;
        this.signedPaths = ['/alice', '/samantha', '/biz', '/chat/completion', '/chat/async/chunk_stream', '/creativity/canvas_workspace/tool/exec'];
        this.imageTypes = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'];
        this.maxImageSize = 12 * 1024 * 1024;
        this.prototypes = [Object.prototype, Array.prototype, String.prototype, Function.prototype, Number.prototype, Boolean.prototype, RegExp.prototype, Error.prototype, Date.prototype, Promise.prototype];
        this.options = options || {};
        this.jar = new CookieJar();
        this.clientInstance = null;
        this.signState = null;
        this.webId = '';
        this.deviceId = '';
        this.webTabId = randomUUID();
    }

    fail(message) {
        throw new Error(message);
    }

    uuid() {
        return randomUUID();
    }

    digits(length) {
        return Array.from({ length }, () => randomInt(0, 10)).join('');
    }

    verifyFp() {
        return `verify_${this.digits(8)}_${this.digits(8)}_${this.digits(4)}_${this.digits(4)}_${this.digits(4)}`;
    }

    query(params) {
        return Object.entries(params)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
            .join('&');
    }

    common() {
        return {
            version_code: this.code,
            language: this.language,
            device_platform: 'web',
            doubao_device_platform: 'web',
            aid: this.aid,
            os: '',
            real_aid: this.aid,
            pkg_type: 'release_version',
            pc_version: this.version,
            doubao_pc_version: this.version,
            region: this.region,
            sys_region: this.region,
            samantha_web: '1',
            web_platform: 'browser',
            'use-olympus-account': '1',
            web_tab_id: this.webTabId,
        };
    }

    scrub() {
        for (const proto of this.prototypes) {
            for (const key in proto) {
                if (Object.prototype.hasOwnProperty.call(proto, key)) {
                    try {
                        delete proto[key];
                    } catch {}
                }
            }
        }
    }

    sandbox() {
        const s = {};
        const agent = this.agent;
        s.self = s;
        s.window = s;
        s.globalThis = s;
        s.top = s;
        s.parent = s;
        s.frames = s;
        s.navigator = {
            userAgent: agent,
            appVersion: agent,
            platform: 'Linux x86_64',
            product: 'Gecko',
            language: 'en-US',
            languages: ['en-US', 'en'],
            hardwareConcurrency: 8,
            deviceMemory: 8,
            webdriver: false,
            productSub: '20030107',
            vendor: 'Google Inc.',
            vendorSub: '',
            appName: 'Netscape',
            appCodeName: 'Mozilla',
            cookieEnabled: true,
            doNotTrack: null,
            maxTouchPoints: 0,
            onLine: true,
            plugins: [],
            mimeTypes: [],
            getBattery: () => Promise.resolve({ charging: true, level: 1, chargingTime: 0, dischargingTime: Infinity }),
        };
        s.location = {
            href: `${this.base}/chat/`,
            protocol: 'https:',
            host: 'www.dola.com',
            hostname: 'www.dola.com',
            pathname: '/chat/',
            search: '',
            hash: '',
            origin: this.base,
            reload() {},
            replace() {},
            assign() {},
        };
        s.screen = {
            width: 1920,
            height: 1080,
            availWidth: 1920,
            availHeight: 1040,
            colorDepth: 24,
            pixelDepth: 24,
            availLeft: 0,
            availTop: 0,
            orientation: { type: 'landscape-primary', angle: 0 },
        };
        s.devicePixelRatio = 1;
        s.innerWidth = 1920;
        s.innerHeight = 919;
        s.outerWidth = 1920;
        s.outerHeight = 1080;
        s.screenX = 0;
        s.screenY = 0;
        s.pageXOffset = 0;
        s.pageYOffset = 0;
        s.scrollX = 0;
        s.scrollY = 0;
        s.history = { length: 2, state: null, back() {}, forward() {}, go() {}, pushState() {}, replaceState() {} };
        const storage = {
            _d: {},
            getItem(key) {
                return this._d[key] ?? null;
            },
            setItem(key, value) {
                this._d[key] = String(value);
            },
            removeItem(key) {
                delete this._d[key];
            },
            clear() {},
            key() {
                return null;
            },
            length: 0,
        };
        s.localStorage = storage;
        s.sessionStorage = storage;
        s.addEventListener = () => {};
        s.removeEventListener = () => {};
        s.dispatchEvent = () => true;
        s.setTimeout = setTimeout;
        s.clearTimeout = clearTimeout;
        s.setInterval = setInterval;
        s.clearInterval = clearInterval;
        s.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
        s.cancelAnimationFrame = clearTimeout;
        s.performance = { now: () => Date.now(), timeOrigin: Date.now(), getEntriesByType: () => [], getEntries: () => [] };
        s.btoa = (value) => Buffer.from(value, 'binary').toString('base64');
        s.atob = (value) => Buffer.from(value, 'base64').toString('binary');
        s.Buffer = Buffer;
        s.TextEncoder = TextEncoder;
        s.URL = URL;
        s.URLSearchParams = URLSearchParams;
        s.document = {
            cookie: '',
            referrer: '',
            title: 'Dola',
            readyState: 'complete',
            currentScript: null,
            documentElement: this.element('html'),
            head: this.element('head'),
            body: this.element('body'),
            createElement: (tag) => this.element(tag),
            createElementNS: (_ns, tag) => this.element(tag),
            createTextNode: (text) => ({ textContent: text }),
            getElementById: () => null,
            getElementsByTagName: () => [],
            getElementsByClassName: () => [],
            querySelector: () => null,
            querySelectorAll: () => [],
            addEventListener() {},
            removeEventListener() {},
            createEvent: () => ({ initEvent() {} }),
        };
        s.HTMLCanvasElement = function () {};
        s.Image = function () {
            return this.element('img');
        };
        s.Event = function () {};
        s.CustomEvent = function () {};
        s.EventTarget = function () {
            this.addEventListener = () => {};
            this.removeEventListener = () => {};
            this.dispatchEvent = () => true;
        };
        s.WebSocket = function () {
            this.close = () => {};
            this.send = () => {};
            this.addEventListener = () => {};
        };
        s.XMLHttpRequest = class {
            open(method, url) {
                this._method = method;
                this._url = url;
            }
            setRequestHeader() {}
            send() {}
            abort() {}
            addEventListener() {}
            removeEventListener() {}
        };
        s.fetch = () => Promise.reject(new Error('no network'));
        s.Blob = function () {};
        s.FormData = function () {};
        s.Headers = function () {};
        s.Request = function () {};
        s.Response = function () {};
        s.RTCPeerConnection = function () {
            this.createDataChannel = () => ({});
            this.createOffer = () => Promise.resolve();
            this.setLocalDescription = () => Promise.resolve();
            this.close = () => {};
        };
        s.webkitRTCPeerConnection = s.RTCPeerConnection;
        s.mozRTCPeerConnection = s.RTCPeerConnection;
        createContext(s);
        return s;
    }

    async signer() {
        if (!this.signState) {
            this.signState = this.buildSigner().catch((error) => {
                this.signState = null;
                this.fail(error.message);
            });
        }
        return this.signState;
    }

    async buildSigner() {
        const sandbox = this.sandbox();
        let captured = null;
        sandbox.rspackChunkapp_flow_chat = {
            push: (value) => {
                captured = value;
            },
        };
        const { data } = await axios
            .get(this.sdk, { responseType: 'text', headers: { 'user-agent': this.agent }, timeout: 30000 })
            .catch((error) => this.fail(`SDK fetch failed: ${error.message}`));
        runInContext(data, sandbox);
        this.scrub();

        if (!captured) this.fail('SDK did not initialize.');
        const modules = captured[1];
        const cache = {};
        const requireModule = (id) => {
            if (id in cache) return cache[id].exports;
            if (id === 'Dhu') {
                cache[id] = { exports: undefined };
                return undefined;
            }
            const mod = { exports: {} };
            cache[id] = mod;
            const factory = modules[id];
            if (!factory) this.fail(`Missing SDK module ${id}.`);
            factory(mod, mod.exports, requireModule);
            return mod.exports;
        };
        requireModule('kF7');

        sandbox.bdms.init({
            aid: Number(this.aid),
            pageId: this.pageId,
            paths: { include: this.signedPaths, exclude: [] },
            ic: 13,
            ddrt: 13,
        });
        this.scrub();

        const sign = (relative, body) => {
            try {
                const xhr = new sandbox.XMLHttpRequest();
                xhr.open('POST', relative);
                try {
                    xhr.send(body);
                } catch {}
                try {
                    xhr.abort();
                } catch {}
                if (typeof xhr._url !== 'string' || !xhr._url.includes('a_bogus=')) this.fail('Request was not signed.');
                return xhr._url;
            } finally {
                this.scrub();
            }
        };

        return { sign, sandbox };
    }

    async client() {
        if (this.clientInstance) return this.clientInstance;
        this.clientInstance = wrapper(
            axios.create({
                baseURL: this.base,
                jar: this.jar,
                headers: {
                    accept: '*/*',
                    'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
                    'agw-js-conv': 'str, str',
                    'content-type': 'application/json',
                    dnt: '1',
                    origin: this.base,
                    referer: `${this.base}/chat/`,
                    'user-agent': this.agent,
                },
                timeout: this.options.timeout || 120000,
                validateStatus: () => true,
                maxBodyLength: Infinity,
            })
        );
        return this.clientInstance;
    }

    async seed() {
        const client = await this.client();
        const home = await client.get('/chat/');
        const state = await this.signer();
        const ttwid = (home.headers['set-cookie'] || []).map((item) => item.split(';')[0]).find((item) => item.startsWith('ttwid='));
        if (ttwid) state.sandbox.document.cookie = ttwid;
        return client;
    }

    async post(path, params, body) {
        const client = await this.client();
        const { sign } = await this.signer();
        const payload = JSON.stringify(body);
        const signed = sign(`${path}?${this.query(params)}`, payload);
        const url = new URL(signed.startsWith('http') ? signed : this.base + signed);
        return client.post(url.pathname + url.search, payload, { headers: { 'content-type': 'application/json' } });
    }

    async bootstrap() {
        if (this.webId) return this;
        await this.seed();
        const anon = await this.post('/alice/user/get_web_anon_id', { ...this.common(), device_id: '' }, {});
        const json = anon.data || {};
        this.webId = String(json.uid || '');
        this.deviceId = String(json.web_id || '');
        if (!this.webId) this.fail('Anonymous identity is unavailable.');
        await this.post('/alice/user/launch', this.launchParams(), {
            select: { launch_config: true, assistant_bot_info: true, landing_config: true, user_info: true },
        });
        return this;
    }

    launchParams() {
        return { ...this.common(), device_id: this.deviceId, web_id: this.webId, tea_uuid: this.webId };
    }

    async read(source) {
        if (Buffer.isBuffer(source)) {
            return { buffer: source, name: 'image.jpg' };
        }
        if (typeof source !== 'string') this.fail('Image source is invalid.');
        if (/^https?:\/\//i.test(source)) {
            const { data, headers } = await axios
                .get(source, {
                    responseType: 'arraybuffer',
                    maxContentLength: this.maxImageSize,
                    timeout: 60000,
                    headers: { 'user-agent': this.agent },
                    validateStatus: () => true,
                })
                .catch((error) => this.fail(`Image download failed: ${error.message}`));
            const named = String(headers['content-disposition'] || '').match(/filename="?([^";]+)"?/);
            const guess = source.split('?')[0].split('/').pop();
            return { buffer: Buffer.from(data), name: (named && named[1]) || guess || 'image.jpg' };
        }
        if (!fs.existsSync(source)) this.fail(`Image not found: ${source}`);
        return { buffer: fs.readFileSync(source), name: source.split('/').pop() };
    }

    async uploadImage(source) {
        const { buffer, name } = await this.read(source);
        if (!buffer.length) this.fail('Image is empty.');
        if (buffer.length > this.maxImageSize) this.fail(`Image exceeds ${this.maxImageSize} bytes.`);
        await this.bootstrap();

        const ext = (name.split('.').pop() || 'jpeg').toLowerCase().replace('jpg', 'jpeg');
        const format = this.imageTypes.includes(ext) ? ext : 'jpeg';

        const prep = await this.post('/alice/resource/prepare_upload', this.launchParams(), { tenant_id: '5', scene_id: '4', resource_type: 2 });
        const payload = prep.data && prep.data.data;
        if (!payload) this.fail(`Upload preparation failed: ${(prep.data && prep.data.msg) || 'unknown error'}.`);
        const token = payload.upload_auth_token || {};
        const host = payload.upload_host;
        const region = (host.match(/^[a-z0-9]+-([a-z0-9-]+)\./) || [])[1] || 'ap-southeast-1';
        const service = 'imagex';
        const amzDate = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

        const applyQuery = {
            Action: 'ApplyImageUpload',
            Version: '2018-08-01',
            ServiceId: payload.service_id,
            FileSize: String(buffer.length),
            FileExtension: `.${format}`,
            s: Math.random().toString(36).slice(2, 13),
            device_platform: 'web',
        };
        const apply = await axios.get(`https://${host}/?${this.query(applyQuery)}`, {
            headers: {
                'x-amz-date': amzDate,
                'x-amz-security-token': token.session_token,
                authorization: this.awsSign({
                    method: 'GET',
                    host,
                    query: applyQuery,
                    body: '',
                    access: token.access_key,
                    secret: token.secret_key,
                    token: token.session_token,
                    region,
                    service,
                    amzDate,
                }),
                'user-agent': this.agent,
                accept: '*/*',
            },
            validateStatus: () => true,
            timeout: 30000,
        });
        const address = apply.data && apply.data.Result && apply.data.Result.UploadAddress;
        if (!address) this.fail('Upload address is unavailable.');
        const store = address.StoreInfos[0];
        const uploadHost = (address.UploadHosts && address.UploadHosts[0]) || host;

        const put = await axios.post(`https://${uploadHost}/upload/v1/${store.StoreUri}`, buffer, {
            headers: {
                Authorization: store.Auth,
                'Content-CRC32': this.crc32(buffer),
                'Content-Disposition': `attachment; filename="${name}"`,
                'Content-Type': 'application/octet-stream',
                'X-Storage-U': '',
                'user-agent': this.agent,
                origin: this.base,
                referer: `${this.base}/`,
            },
            maxBodyLength: Infinity,
            validateStatus: () => true,
            timeout: 120000,
        });
        if (put.status >= 400) this.fail(`Upload failed: HTTP ${put.status}.`);

        const commitQuery = { Action: 'CommitImageUpload', Version: '2018-08-01', ServiceId: payload.service_id };
        const commitBody = JSON.stringify({ SessionKey: address.SessionKey });
        await axios.post(`https://${host}/?${this.query(commitQuery)}`, commitBody, {
            headers: {
                'content-type': 'application/json',
                'x-amz-date': amzDate,
                'x-amz-security-token': token.session_token,
                authorization: this.awsSign({
                    method: 'POST',
                    host,
                    query: commitQuery,
                    body: commitBody,
                    access: token.access_key,
                    secret: token.secret_key,
                    token: token.session_token,
                    region,
                    service,
                    amzDate,
                }),
                'user-agent': this.agent,
            },
            validateStatus: () => true,
            timeout: 30000,
        });

        return {
            block_type: 10052,
            content: {
                attachment_block: {
                    attachments: [
                        {
                            type: 1,
                            identifier: this.uuid(),
                            image: {
                                name,
                                uri: store.StoreUri,
                                image_ori: { url: '', width: 0, height: 0, format, url_formats: {} },
                            },
                            parse_state: 0,
                            review_state: 1,
                            upload_status: 1,
                            progress: 100,
                            src: '',
                        },
                    ],
                },
                pc_event_block: '',
            },
            block_id: this.uuid(),
            parent_id: '',
            meta_info: [],
            extra_info: {},
            append_fields: [],
        };
    }

    textBlock(text) {
        return {
            block_type: 10000,
            content: {
                text_block: { text, icon_url: '', icon_url_dark: '', summary: '' },
                pc_event_block: '',
            },
            block_id: this.uuid(),
            parent_id: '',
            meta_info: [],
            extra_info: {},
            append_fields: [],
        };
    }

    async chat(message, options = {}) {
        const { conversationId = null, sectionId = null, images = [], deepThink = false } = options || {};
        const list = images.filter(Boolean);
        if (!message && !list.length) this.fail('Message or image is required.');
        await this.bootstrap();

        const blocks = [];
        for (const source of list) {
            blocks.push(await this.uploadImage(source));
        }
        if (message) blocks.push(this.textBlock(String(message)));

        const body = {
            client_meta: {
                local_conversation_id: `local_${this.digits(13)}`,
                conversation_id: conversationId || '',
                bot_id: this.botId,
                last_section_id: sectionId || '',
                last_message_index: null,
            },
            messages: [{ local_message_id: this.uuid(), content_block: blocks, message_status: 0 }],
            option: {
                send_message_scene: '',
                create_time_ms: Date.now(),
                agent_mode: 2,
                need_deep_think: deepThink ? 1 : 0,
                unique_key: this.uuid(),
                need_create_conversation: !conversationId,
                conversation_init_option: { need_ack_conversation: true },
                conversation_init_ext: { model_item_key: '0', reasoning_effort: '3', mode_id: '1' },
                sse_recv_event_options: { support_chunk_delta: true },
                support_lazy_fetch_stream: true,
                recovery_option: {
                    is_recovery: false,
                    req_create_time_sec: Math.floor(Date.now() / 1000),
                    append_sse_event_scene: 0,
                },
                message_storage_type: 0,
            },
            user_context: [],
            ext: {
                agent_mode: '2',
                use_deep_think: deepThink ? '1' : '0',
                sub_conv_firstmet_type: '1',
                is_finish: '1',
                conversation_init_option: '{"need_ack_conversation":true}',
            },
        };

        const params = { ...this.launchParams(), tz_name: this.timezone, fp: this.verifyFp() };
        const response = await this.post('/chat/completion', params, body);
        if (response.status >= 400) this.fail(`Chat request failed: HTTP ${response.status}.`);
        const parsed = this.parseSSE(response.data);
        return {
            text: parsed.text,
            images: parsed.images,
            error: parsed.error,
            messageId: parsed.messageId,
            conversationId: parsed.conversationId || conversationId,
            sectionId: parsed.sectionId,
            agentName: parsed.agentName,
        };
    }

    element(tag) {
        return {
            tagName: String(tag).toUpperCase(),
            style: {},
            dataset: {},
            children: [],
            innerHTML: '',
            textContent: '',
            appendChild(child) {
                this.children.push(child);
                return child;
            },
            removeChild(child) {
                return child;
            },
            setAttribute() {},
            getAttribute() {
                return null;
            },
            addEventListener() {},
            removeEventListener() {},
            getContext() {
                return null;
            },
            toDataURL() {
                return 'data:,';
            },
            getBoundingClientRect() {
                return { width: 0, height: 0, top: 0, left: 0, right: 0, bottom: 0, x: 0, y: 0 };
            },
        };
    }

    crc32(buf) {
        const table = new Int32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            table[n] = c;
        }
        let c = 0xffffffff;
        for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
        return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
    }

    hmac(key, data) {
        return createHmac('sha256', key).update(data).digest();
    }

    awsSign(opts) {
        const date = opts.amzDate.slice(0, 8);
        const query = Object.keys(opts.query)
            .sort()
            .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(opts.query[key])}`)
            .join('&');
        const signed = 'host;x-amz-date;x-amz-security-token';
        const headers = `host:${opts.host}\nx-amz-date:${opts.amzDate}\nx-amz-security-token:${opts.token}\n`;
        const bodyHash = createHash('sha256').update(opts.body || '').digest('hex');
        const request = [opts.method, '/', query, headers, signed, bodyHash].join('\n');
        const scope = `${date}/${opts.region}/${opts.service}/aws4_request`;
        const target = `AWS4-HMAC-SHA256\n${opts.amzDate}\n${scope}\n${createHash('sha256').update(request).digest('hex')}`;
        const key = this.hmac(this.hmac(this.hmac(this.hmac(`AWS4${opts.secret}`, date), opts.region), opts.service), 'aws4_request');
        const signature = createHmac('sha256', key).update(target).digest('hex');
        return `AWS4-HMAC-SHA256 Credential=${opts.access}/${scope}, SignedHeaders=${signed}, Signature=${signature}`;
    }

    collectText(blocks) {
        if (!Array.isArray(blocks)) return '';
        let out = '';
        for (const block of blocks) {
            const text = block && block.content && block.content.text_block && block.content.text_block.text;
            if (typeof text === 'string') out += text;
        }
        return out;
    }

    collectImages(target, blocks) {
        if (!Array.isArray(blocks)) return;
        for (const block of blocks) {
            const creations = block && block.content && block.content.creation_block && block.content.creation_block.creations;
            if (!Array.isArray(creations)) continue;
            for (const item of creations) {
                const image = item && item.image;
                if (!image) continue;
                const thumb = image.image_thumb || {};
                const ori = image.image_ori || {};
                target.push({
                    url: thumb.url || ori.url || '',
                    width: thumb.width || ori.width || 0,
                    height: thumb.height || ori.height || 0,
                });
            }
        }
    }

    parseSSE(raw) {
        const result = { text: '', images: [], error: null, conversationId: null, messageId: null, agentName: null, sectionId: null };
        let streamed = '';
        for (const block of String(raw).split(/\n\n+/)) {
            const eventMatch = block.match(/^event:\s*(.+)$/m);
            const dataMatch = block.match(/^data:\s*([\s\S]*)$/m);
            if (!dataMatch) continue;
            const event = eventMatch ? eventMatch[1].trim() : '';
            const data = dataMatch[1].trim();
            if (!data || data === '{}') continue;

            if (event.includes('ERROR') || data.includes('error_code')) {
                try {
                    const json = JSON.parse(data);
                    if (json.error_msg) result.error = json.error_msg;
                } catch {}
                continue;
            }

            let json;
            try {
                json = JSON.parse(data);
            } catch {
                continue;
            }

            const meta = json.ack_client_meta;
            if (meta) {
                if (meta.conversation_id) result.conversationId = meta.conversation_id;
                if (meta.section_id) result.sectionId = meta.section_id;
            }
            const message = json.message;
            if (message) {
                if (!result.messageId && message.message_id) result.messageId = message.message_id;
                if (message.conversation_id) result.conversationId = message.conversation_id;
            }
            if (json.message_id) result.messageId = json.message_id;

            if (event === 'STREAM_MSG_NOTIFY') {
                const ext = json.content && json.content.ext;
                if (ext && ext.agent_name) result.agentName = ext.agent_name;
                streamed += this.collectText(json.content && json.content.content_block);
                this.collectImages(result.images, json.content && json.content.content_block);
                continue;
            }

            if (event === 'STREAM_CHUNK') {
                for (const op of json.patch_op || []) {
                    if (op.patch_object !== 1) continue;
                    const value = op.patch_value || {};
                    if (value.ext && value.ext.agent_name) result.agentName = value.ext.agent_name;
                    streamed += this.collectText(value.content_block);
                    this.collectImages(result.images, value.content_block);
                }
            }
        }
        result.text = streamed.trim();
        return result;
    }
}

module.exports = Dola;