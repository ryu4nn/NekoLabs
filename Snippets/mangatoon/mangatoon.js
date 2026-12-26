const axios = require('axios');
const crypto = require('node:crypto');

class MangaToon {
    constructor(options = {}) {
        this.base = 'https://sg.mangatoon.mobi';
        this.package = 'mobi.mangatoon.comics.aphone';
        this.version = '3.39.05';
        this.build = '33905';
        this.osVersion = '11';
        this.locale = 'en_US';
        this.language = 'en';
        this.udid = '463209364bc1808ee070';
        this.preference = 'girl';
        this.secret = '66c10a61bd916c23f3b33810d3785d17';
        this.publicKey = 'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQDOAp3D6f1i548Y5LXUXqpVhODehqkTQ4G6nqfcp08Rw4iqO85DcIPTfEXUYL1832q3Zw87yh4hpgiot+CGKX6q6hHueiUqAKLHxL0r9h0DEoV0m0JdDh4+DxQmS4xDvQ8mFpGUI1RIoSTfPcG8cxwCYtHtg1IDL2YyBDgvffMlVwIDAQAB';
        this.charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        this.agent = 'Dalvik/2.1.0 (Linux; U; Android 11; WayDroid x86_64 Device Build/RQ3A.211001.001)';
        this.rsa = crypto.createPublicKey({ key: Buffer.from(this.publicKey, 'base64'), format: 'der', type: 'spki' });
        this.client = axios.create({
            baseURL: this.base,
            timeout: options.timeout || 30000,
            headers: { 'user-agent': this.agent, 'toon-network-state': 'true' },
            validateStatus: () => true
        });
    }

    fail(message) {
        throw new Error(message);
    }

    tidy(value) {
        if (Array.isArray(value)) return value.map((item) => this.tidy(item));
        if (value && typeof value === 'object') {
            const out = {};
            for (const [key, item] of Object.entries(value)) {
                if (item === null || item === undefined) continue;
                out[key] = this.tidy(item);
            }

            return out;
        }

        return value;
    }

    page(value, fallback = 1) {
        const index = Number(value === undefined ? fallback : value);
        if (!Number.isSafeInteger(index) || index < 1) this.fail('Invalid page input.');
        return index;
    }

    type(value) {
        const id = Number(value === undefined ? 1 : value);
        if (![1, 2, 4].includes(id)) this.fail('Invalid type input.');
        return id;
    }

    contentId(value) {
        const id = String(value === undefined ? '' : value).trim();
        if (!/^\d+$/.test(id)) this.fail('Content ID is required.');
        return id;
    }

    word(value) {
        const term = String(value === undefined ? '' : value).trim();
        if (!term) this.fail('Keyword is required.');
        return term;
    }

    device() {
        return {
            _package: this.package,
            _v: this.version,
            _vc: this.build,
            _ov: this.osVersion,
            _brand: 'google',
            _model: 'Pixel',
            _locale: this.locale,
            _language: this.language,
            _cpu: 'x86_64',
            _gaid: '',
            _lat: '0',
            _udid: this.udid,
            _resolution: '1080*1920',
            _ram: '',
            _tz: '7',
            _preference: this.preference,
            _webp: 'true'
        };
    }

    encrypt(text, stamp) {
        const buf = Buffer.from(text, 'utf8');
        const parts = [];
        for (let i = 0; i < buf.length; i += 117) {
            parts.push(crypto.publicEncrypt({ key: this.rsa, padding: crypto.constants.RSA_PKCS1_PADDING }, buf.subarray(i, i + 117)));
        }

        const raw = Buffer.concat(parts).toString('base64');
        const shift = stamp % 64;
        let out = '';
        for (const char of raw) {
            const index = this.charset.indexOf(char);
            out += index < 0 ? char : this.charset[(index + shift) % 64];
        }

        return out;
    }

    async request(path, params = {}) {
        const stamp = Math.floor(Date.now() / 1000);
        const payload = Object.assign(this.device(), params, { _: String(stamp), _it: String(stamp) });
        const keys = Object.keys(payload).sort();
        const target = path + keys.map((key) => `${key}=${encodeURIComponent(String(payload[key]))}`).join('&') + this.secret;
        payload.sign = crypto.createHash('md5').update(target).digest('hex');

        const { status, data } = await this.client.get(path, {
            params: { toon_data: this.encrypt(JSON.stringify(payload), stamp), toon_s: stamp }
        }).catch((error) => this.fail(error.message));

        if (!data) this.fail(`Request failed: HTTP ${status}.`);
        if (data.status === 'error') this.fail(data.message || 'Request failed.');
        return this.tidy(data.data === undefined ? data : data.data);
    }

    async home() {
        const [splash, banners, icons, suggestions, discover] = await Promise.all([
            this.request('/api/splash/index'),
            this.request('/api/homepage/banners'),
            this.request('/api/homepage/icons'),
            this.request('/api/homepage/suggestions', { page: '1' }),
            this.request('/api/homepage/discover')
        ]);

        return { splash, banners, icons, suggestions, discover };
    }

    channels() {
        return this.request('/api/channel/pages');
    }

    filters(type) {
        return this.request('/api/content/filtersInChannelPageNew', { type: String(this.type(type)) });
    }

    browse(options = {}) {
        const type = this.type(options.type);
        const params = { page: String(this.page(options.page)), type: String(type) };
        if (options.order) params.order = String(options.order);
        if (options.isEnd !== undefined) params.is_end = options.isEnd ? '1' : '0';
        if (options.gender) params.gender = String(options.gender);
        if (options.categoryId) params.category_id = String(options.categoryId);
        return this.request('/api/content/list', params);
    }

    listFilters(type) {
        return this.request('/api/content/filtersInListPage', { type: String(this.type(type)) });
    }

    search(value, page) {
        return this.request('/api/v2/mangatoon-api/search/list', { word: this.word(value), page: String(this.page(page)) });
    }

    searchTabs(value) {
        return this.request('/api/v2/mangatoon-api/search/tab', value ? { word: this.word(value) } : {});
    }

    suggest(value) {
        return this.request('/api/search/autoCompleteV2', { word: this.word(value) });
    }

    hotWords() {
        return this.request('/api/search/hotWords');
    }

    rankingFilters(projectType = 1) {
        return this.request('/api/rankings/newFilters', { project_type: String(projectType) });
    }

    ranking(options = {}) {
        const params = {
            topic_id: String(options.topicId === undefined ? 1 : options.topicId),
            subject_id: String(options.subjectId === undefined ? 1991 : options.subjectId),
            page_source: String(options.pageSource === undefined ? 0 : options.pageSource)
        };

        if (options.projectType !== undefined) params.project_type = String(options.projectType);
        return this.request('/api/rankings/newContentRankingList', params);
    }

    topTags() {
        return this.request('/api/v2/mangatoon-api/rank/topTags');
    }

    detail(id) {
        return this.request('/api/content/detail', { id: this.contentId(id) });
    }

    episodes(id) {
        return this.request('/api/content/episodes', { id: this.contentId(id) });
    }

    pictures(episodeId) {
        return this.request('/api/cartoons/pictures', { id: this.contentId(episodeId), prefetch: '1' });
    }

    info(ids) {
        const list = Array.isArray(ids) ? ids : [ids];
        const clean = list.map((item) => this.contentId(item));
        return this.request('/api/content/info', { ids: clean.join(',') });
    }

    related(id) {
        const value = this.contentId(id);
        return Promise.all([
            this.request('/api/content/alsoLikes', { id: value }),
            this.request('/api/content/mayLike', { id: value }),
            this.request('/api/content/bookcaseRecommend', { id: value })
        ]).then(([alsoLikes, mayLike, bookcaseRecommend]) => ({ alsoLikes, mayLike, bookcaseRecommend }));
    }

    series(id) {
        return this.request('/api/content/seriesContents', { id: this.contentId(id) });
    }

    comments(options = {}) {
        const params = {
            content_id: this.contentId(options.contentId),
            page: String(this.page(options.page)),
            page_size: String(options.pageSize || 20),
            type: String(options.type || 1)
        };

        if (options.episodeId) params.episode_id = this.contentId(options.episodeId);
        return this.request('/api/comments/index', params);
    }

    hotComments(options = {}) {
        const params = {
            content_id: this.contentId(options.contentId),
            type: String(options.type || 1)
        };

        if (options.episodeId) params.episode_id = this.contentId(options.episodeId);
        return this.request('/api/comments/hotComments', params);
    }

    posts(page) {
        return this.request('/api/post/list', { page: String(this.page(page)) });
    }

    topics(page) {
        return this.request('/api/post/topics', { page: String(this.page(page)) });
    }

    hotTopics() {
        return this.request('/api/post/hotTopics');
    }

    emoji() {
        return this.request('/api/v2/mangatoon-api/extra/emojiMap');
    }

    firstRelease() {
        return this.request('/api/v2/mangatoon-api/extra/firstReleaseContent');
    }

    channelPage(options = {}) {
        const params = {};
        if (options.channelId) params.channel_id = this.contentId(options.channelId);
        return this.request('/api/v2/mangatoon-api/contentZone/getChannelPage', params);
    }

}

module.exports = MangaToon;
