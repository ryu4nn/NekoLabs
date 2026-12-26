const axios = require('axios');
const crypto = require('node:crypto');

class Webtoon {
    constructor(options = {}) {
        this.base = 'https://global.apis.naver.com/lineWebtoon/webtoon/';
        this.key = 'gUtPzJFZch4ZyAGviiyH94P99lQ3pFdRTwpJWDlSGFfwgpr6ses5ALOxWHOIT7R1';
        this.agent = 'nApps (Android 11; WayDroid x86_64 Device; linewebtoon; 26.121.2)';
        this.language = 'en';
        this.locale = 'en';
        this.countryCode = 'US';
        this.client = axios.create({
            timeout: options.timeout || 30000,
            headers: { 'user-agent': this.agent },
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

    titleNo(value) {
        const id = String(value === undefined ? '' : value).trim();
        if (!/^\d+$/.test(id)) this.fail('Title number is required.');
        return id;
    }

    episodeNo(value) {
        const id = String(value === undefined ? '' : value).trim();
        if (!/^\d+$/.test(id)) this.fail('Episode number is required.');
        return id;
    }

    query(value) {
        const term = String(value === undefined ? '' : value).trim();
        if (!term) this.fail('Keyword is required.');
        return term;
    }

    count(value, fallback = 20) {
        const size = Number(value === undefined ? fallback : value);
        if (!Number.isSafeInteger(size) || size < 1 || size > 100) this.fail('Invalid count input.');
        return String(size);
    }

    sign(url) {
        const stamp = Date.now();
        const digest = crypto.createHmac('sha1', this.key).update(url.slice(0, 255) + stamp).digest('base64');
        return `${url}${url.includes('?') ? '&' : '?'}msgpad=${stamp}&md=${encodeURIComponent(digest)}`;
    }

    async request(path, params = {}) {
        const common = {
            serviceZone: 'GLOBAL',
            v: '1',
            language: this.language,
            locale: this.locale,
            platform: 'APP_ANDROID'
        };
        
        const query = new URLSearchParams(Object.assign(common, params)).toString();
        const target = this.sign(`${this.base}${path}?${query}`);
        const { status, data } = await this.client.get(target).catch((error) => this.fail(error.message));
        if (!data || !data.message) this.fail(`Request failed: HTTP ${status}.`);
        const payload = data.message;
        if (payload.code && payload.code !== 200) this.fail(payload.message || `Request failed: ${payload.code}.`);
        return this.tidy(payload.result);
    }

    home(weekday) {
        return this.request('home_v2.json', weekday ? { weekday: String(weekday).toUpperCase() } : {});
    }

    hero(deviceKey) {
        return this.request('heroSectionV2', {
            wtu: deviceKey || crypto.randomBytes(16).toString('hex'),
            privacyDataUsageRefuse: 'false',
            forceRefresh: 'false'
        });
    }

    theme(deviceKey, truncateCount = 5) {
        return this.request('themeHomeRecommendV1', {
            wtu: deviceKey || crypto.randomBytes(16).toString('hex'),
            privacyDataUsageRefuse: 'false',
            truncateCount: this.count(truncateCount)
        });
    }

    challenge() {
        return this.request('challengeHomeMainV1');
    }

    challengeRealTime(deviceKey) {
        return this.request('challengeHomeRealTimeV1', {
            wtu: deviceKey || crypto.randomBytes(16).toString('hex'),
            privacyDataUsageRefuse: 'false'
        });
    }

    title(no) {
        return this.request('titleHomeMainV3', { titleNo: this.titleNo(no) });
    }

    titleRealTime(no) {
        return this.request('titleHomeMainRealTimeV2', { titleNo: this.titleNo(no) });
    }

    episodes(no, options = {}) {
        return this.request('titleHomeEpisodeListV3', {
            titleNo: this.titleNo(no),
            offset: String(options.offset === undefined ? 0 : options.offset),
            pageSize: this.count(options.pageSize, 30),
            ordering: String(options.ordering || 'OLDEST').toUpperCase()
        });
    }

    episode(no, episode) {
        return this.request('episodeInfo.json', { titleNo: this.titleNo(no), episodeNo: this.episodeNo(episode) });
    }

    recommendTab(no, deviceKey, type = 'WEBTOON') {
        return this.request('episodeListRecommendTab.json', {
            wtu: deviceKey || crypto.randomBytes(16).toString('hex'),
            webtoonType: String(type).toUpperCase(),
            titleNo: this.titleNo(no),
            privacyLaw: 'NONE',
            isCMP: 'false',
            countryCode: this.countryCode
        });
    }

    titleRules(no) {
        return this.request('titleRulesetV1', { titleNo: this.titleNo(no), countryCode: this.countryCode });
    }

    search(value, options = {}) {
        return this.request('searchAllV2', {
            query: this.query(value),
            startIndex: String(options.startIndex === undefined ? 1 : options.startIndex),
            pageSize: this.count(options.pageSize, 20)
        });
    }

    searchTabs() {
        return this.request('searchTabV2');
    }

    trending(size) {
        return this.request('trendingChartTitles.json', { size: this.count(size, 24) });
    }

    popular(count) {
        return this.request('getPopularRankingTitleList', { count: this.count(count, 30) });
    }

    genreRanking(genre, count) {
        return this.request('getGenreRankingTitleList', { genre: String(genre || 'DRAMA').toUpperCase(), count: this.count(count, 30) });
    }

    genreTabs() {
        return this.request('getGenreRankingTabList');
    }

    trendingTabs() {
        return this.request('getTrendingAndPopularRankingTabList');
    }

    ranking(count) {
        return this.request('ranking.json', { count: this.count(count, 30) });
    }

    genres() {
        return this.request('genreList.json');
    }

    onboarding() {
        return this.request('getOnboardingGenreList.json');
    }

    titles() {
        return this.request('titleList.json');
    }

    banners() {
        return this.request('titleListBanner.json');
    }

    service() {
        return this.request('serviceInfo.json');
    }

    country(code) {
        return this.request('countryInfo.json', code ? { countryCode: String(code).toUpperCase() } : {});
    }
}

module.exports = Webtoon;