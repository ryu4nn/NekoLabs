const axios = require('axios');
const crypto = require('node:crypto');

class Webcomics {
    constructor(options = {}) {
        this.base = 'https://api.webcomicsapp.com';
        this.udid = options.udid || '34269afdc6005ab4';
        this.userId = options.userId || '8585ab2133fe5a24d59160c2';
        this.adid = options.adid || '7e054723-df76-49a9-b36d-c3201f40e9d1';
        this.package = 'com.webcomics.manga';
        this.appVersion = '3.9.71';
        this.appVersionCode = 3971;
        this.platform = 'android';
        this.osVersion = 30;
        this.brand = 'waydroid';
        this.model = 'WayDroid x86_64 Device';
        this.country = 'id';
        this.language = 'in_ID';
        this.channel = 'gp';
        this.gmt = 7;
        this.statuses = { ongoing: 0, completed: 1 };
        this.sorts = { latest: 0, popular: 1 };
        this.payments = { all: 0, free: 1, paid: 2 };
        this.timeout = options.timeout || 30000;
        this.client = axios.create({ baseURL: this.base, timeout: this.timeout });
    }

    deviceInfo() {
        return {
            os_type: this.platform,
            adid: this.adid,
            pkg_name: this.package,
            udid: this.udid,
            brand: this.brand,
            model: this.model,
            country: this.country,
            city: '',
            language: this.language,
            os_version: this.osVersion,
            app_version: this.appVersion,
            app_version_code: this.appVersionCode,
            network: 'Cellular',
            resolution: '635*674',
            screen_size: '5.144519311247084',
            memory_total: '7,57GB',
            channel: this.channel,
            GMT: this.gmt,
            sex: 1,
            gp_refer: '',
            fcm_token: '',
            sim_country_code: '',
            imsi: '',
            birthday: 1357044075068,
            app_type: 1,
            is_root: true,
            is_emulator: false,
            is_virtual_apk: false,
            is_login: 0,
            appsflyer_id: '006900d6061bd6dc3e8df574d69bff94'
        };
    }

    headers() {
        const now = Date.now();
        return {
            'content-type': 'application/json; charset=utf-8',
            'user-agent': 'okhttp/4.12.0',
            udid: this.udid,
            'user-id': this.userId,
            'ac-id': this.userId,
            'pkg-name': this.package,
            'app-type': '1',
            useremail: '',
            oauthLogin: '0',
            timestamp: String(now),
            time: String(now),
            info: JSON.stringify(this.deviceInfo())
        };
    }

    decrypt(text) {
        const index = text.charCodeAt(0) - 0x30;
        const key = Buffer.from(text.slice(index + 1, index + 17));
        const payload = text.slice(1, 1 + index) + text.slice(index + 17);
        const decipher = crypto.createDecipheriv('aes-128-ecb', key, null);
        return Buffer.concat([decipher.update(Buffer.from(payload, 'base64')), decipher.final()]).toString();
    }

    async call(path, body) {
        const response = await this.client.post(path, body || {}, {
            headers: this.headers(),
            validateStatus: () => true,
            responseType: 'json'
        });
        const data = response.data;
        if (!data || typeof data !== 'object') throw new Error('Unexpected response.');
        if (typeof data.data === 'string') {
            const decoded = JSON.parse(this.decrypt(data.data));
            if (decoded.code === 1006) throw new Error(decoded.msg);
            return decoded;
        }
        if (data.code !== undefined && data.code !== 1000 && data.code !== 0) {
            throw new Error(data.msg || 'Request failed.');
        }
        return data;
    }

    async init() {
        return this.call('/api/new/base/initv2');
    }

    async legacyInit() {
        return this.call('/api/new/base/init', {
            beginPageId: '0',
            groupIds: [],
            giftsBookListTime: '0',
            showCPMId: '0'
        });
    }

    async config() {
        return this.call('/api/new/base/config', { groupIds: [] });
    }

    async categories() {
        return this.call('/api/new/book/category/listV3', {});
    }

    async discover() {
        return this.call('/api/new/find/discover/init', {
            pageType: 0,
            isConspicuousArea: true,
            isPageTabs: true,
            groupIds: [],
            pageId: 0
        });
    }

    async plate(plateIds) {
        const list = [].concat(plateIds);
        if (!list.length) throw new Error('At least one plate id is required.');
        return this.call('/api/new/find/discover/plate', {
            plateIdList: list,
            groupIds: [],
            content: '{}'
        });
    }

    async bookInfos(bookIds, fields) {
        const ids = [].concat(bookIds);
        if (!ids.length) throw new Error('At least one book id is required.');
        return this.call('/api/new/find/discover/bookInfos', {
            field: fields || ['lastPlusCpNameInfo', 'state', 'stateDetail', 'lastPlusChapterCount', 'isWaitFree', 'dailyFreeNum', 'isActivated'],
            groupIds: [],
            mangaIds: ids
        });
    }

    async search(keyword, options = {}) {
        if (!keyword) throw new Error('Keyword is required.');
        return this.call('/api/new/book/searchV2', {
            sourceType: options.sourceType || 0,
            tagId: options.tagId || 0,
            sex: options.sex || 1,
            groupIds: options.groupIds || ['10002603'],
            name: keyword,
            state: options.state || 0,
            sort: options.sort || 1,
            paymentStatus: options.paymentStatus || 0,
            timestamp: options.timestamp || 0
        });
    }

    async info(bookId) {
        if (!bookId) throw new Error('Book id is required.');
        return this.call('/api/new/book/baseDetail', {
            mangaId: bookId,
            groupIds: [],
            isPremiumBookPage: false
        });
    }

    async chapters(bookId, groupIds) {
        if (!bookId) throw new Error('Book id is required.');
        return this.call('/api/new/book/chapter/list', {
            mangaId: bookId,
            groupIds: groupIds || ['10011901']
        });
    }

    async chapter(bookId, chapterId = '0', options = {}) {
        if (!bookId) throw new Error('Book id is required.');
        return this.call('/api/new/book/chapterDetailV3', {
            mangaId: bookId,
            chapterId,
            groupIds: options.groupIds || ['10011901'],
            index: options.index || 1,
            action: options.action || 1,
            type: 0,
            isNextWaitFree: false
        });
    }

    async comments(bookId, chapterId, options = {}) {
        if (!bookId || !chapterId) throw new Error('Book id and chapter id are required.');
        return this.call('/api/v6/comment/list', {
            mangaId: bookId,
            chapterId,
            source: options.source || 1,
            type: options.type || 2,
            timestamp: options.timestamp || '0'
        });
    }
}

module.exports = Webcomics;
