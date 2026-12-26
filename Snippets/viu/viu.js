const axios = require('axios');

class Viu {
    constructor(options = {}) {
        this.base = 'https://api-gateway-global.viu.com';
        this.tokenPath = '/api/auth/token';
        this.agent = 'okhttp/5.4.0';
        this.platform = 'android';
        this.bundle = 'com.vuclip.viu';
        this.appVersion = '2.32.0';
        this.buildVersion = '867';
        this.deviceId = options.deviceId || 'e3ee4721-46c5-4642-ac90-e02bb3509680';
        this.trackingId = options.trackingId || '7e054723-df76-49a9-b36d-c3201f40e9d1';
        this.brand = options.brand || 'waydroid';
        this.model = options.model || 'WayDroid x86_64 Device';
        this.osVersion = options.osVersion || '30';
        this.carrierId = options.carrierId || '72';
        this.carrierName = options.carrierName || 'Telkomsel';
        this.country = options.country || 'ID';
        this.area = options.area || '1000';
        this.languages = { id: '8', en: '3' };
        this.platformFlag = 'phone';
        this.osFlag = '2';
        this.flavour = 'all';
        this.timeout = options.timeout || 30000;
        this.client = axios.create({ baseURL: this.base, timeout: this.timeout });
        this.token = null;
    }

    language(language) {
        const value = this.languages[language || 'en'];
        if (!value) throw new Error(`Unknown language: ${language}. Available: ${Object.keys(this.languages).join(', ')}.`);
        return value;
    }

    headers() {
        const headers = { platform: this.platform, 'user-agent': this.agent };
        if (this.token) headers.authorization = `Bearer ${this.token}`;
        return headers;
    }

    common(language) {
        return {
            platform_flag_label: this.platformFlag,
            language_flag_id: this.language(language),
            ut: '0',
            area_id: this.area,
            os_flag_id: this.osFlag,
            countryCode: this.country
        };
    }

    query(params) {
        const search = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
        }
        return search.toString();
    }

    async auth(language) {
        const body = this.query({
            countryCode: this.country,
            platform: this.platform,
            platformFlagLabel: this.platformFlag,
            language: this.language(language),
            deviceId: this.deviceId,
            dataTrackingDeviceId: this.trackingId,
            osVersion: this.osVersion,
            appVersion: this.appVersion,
            buildVersion: this.buildVersion,
            carrierId: this.carrierId,
            carrierName: this.carrierName,
            appBundleId: this.bundle,
            vuclipUserId: '',
            deviceBrand: this.brand,
            deviceModel: this.model,
            flavour: this.flavour
        });
        const response = await this.client.post(this.tokenPath, body, {
            headers: { platform: this.platform, 'content-type': 'application/x-www-form-urlencoded', 'user-agent': this.agent },
            validateStatus: () => true
        });
        if (response.status !== 200 || !response.data || !response.data.token) {
            throw new Error('Token request failed.');
        }
        this.token = response.data.token;
        return this.token;
    }

    async ensure(language) {
        if (!this.token) await this.auth(language);
        return this.token;
    }

    async get(path, params, language) {
        await this.ensure(language);
        const text = this.query(params || {});
        const response = await this.client.get(text ? `${path}?${text}` : path, {
            headers: this.headers(),
            validateStatus: () => true
        });
        if (response.status !== 200) throw new Error(`Request failed with status ${response.status}.`);
        return response.data;
    }

    async config(language) {
        return this.get('/api/config', {}, language);
    }

    async home(language) {
        return this.get('/api/mobile', { r: '/home/index', ...this.common(language) }, language);
    }

    async recommendations(pageType = 'home', language) {
        return this.get('/api/audienceTargeting/v2/recommendations', {
            pageType,
            deviceId: this.trackingId,
            areaId: this.area,
            languageId: this.language(language),
            platform: 'android_phone',
            deviceType: 'ADID',
            abtestId: 'z'
        }, language);
    }

    async categories(language) {
        return this.get('/api/mobile', { r: '/category/list', ...this.common(language) }, language);
    }

    async live(language) {
        return this.get('/api/mobile', { r: '/live/list', ...this.common(language) }, language);
    }

    async envInfo(language) {
        return this.get('/api/mobile', { r: '/env/info', ...this.common(language) }, language);
    }

    async prediction(keyword, language) {
        if (!keyword) throw new Error('Keyword is required.');
        return this.get('/api/mobile', { r: '/search/prediction', keyword, ...this.common(language) }, language);
    }

    async defaultKeywords(language) {
        return this.get('/api/mobile', { r: '/search-setting/default-keyword', ...this.common(language) }, language);
    }

    async search(keyword, language) {
        if (!keyword) throw new Error('Keyword is required.');
        return this.get('/api/mobile', { r: '/search/video', keyword, ...this.common(language) }, language);
    }

    async detail(productId, seriesId, language) {
        if (!productId || !seriesId) throw new Error('Product id and series id are required.');
        return this.get('/api/mobile', {
            r: '/vod/detail',
            product_id: productId,
            series_id: seriesId,
            ...this.common(language)
        }, language);
    }

    async productList(productId, seriesId, language) {
        if (!productId) throw new Error('Product id is required.');
        return this.get('/api/mobile', {
            r: '/vod/product-list',
            product_id: productId,
            series_id: seriesId,
            size: 1000,
            ...this.common(language)
        }, language);
    }

    async playback(productId, language) {
        if (!productId) throw new Error('Product id is required.');
        return this.get('/api/playback/distribute', {
            ccs_product_id: productId,
            ...this.common(language)
        }, language);
    }

    async playbackMicrodrama(ccsId, language) {
        if (!ccsId) throw new Error('Microdrama id is required.');
        return this.get('/api/playback/microdrama/distribute', {
            ...this.common(language),
            languageFlagId: this.language(language),
            areaId: this.area,
            platformFlagLabel: this.platformFlag,
            ccsidList: [].concat(ccsId).join(',')
        }, language);
    }

    async microdramaForYou(limit = 20, offset = 0, language) {
        return this.get('/api/microdrama/forYou', {
            ...this.common(language),
            languageFlagId: this.language(language),
            areaId: this.area,
            platformFlagLabel: this.platformFlag,
            limit,
            offset,
            hash: 'null'
        }, language);
    }
}

module.exports = Viu;
