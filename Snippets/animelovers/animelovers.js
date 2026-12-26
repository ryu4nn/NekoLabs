const axios = require('axios');
const crypto = require('node:crypto');

class AnimeLovers {
    constructor(options = {}) {
        this.base = 'https://api.animeverse.id/api/v1';
        this.passphrase = 'TIR9cVnmr1rxOqtGIztdGy2UX704PbZ2EHoJAhyeojolU3IZxZ4YEaPQcawSXvLq';
        this.info = 'anilovers-enc-session-v3';
        this.agent = 'okhttp/4.12.0';
        this.timeout = options.timeout || 30000;
        this.genres = ['action', 'adventure', 'comedy', 'demons', 'drama', 'ecchi', 'fantasy', 'game', 'harem', 'historical', 'horror', 'josei', 'magic', 'martial-arts', 'mecha', 'military', 'music', 'mystery', 'psychological', 'parody', 'police', 'romance', 'samurai', 'school', 'sci-fi', 'seinen', 'shoujo', 'shounen', 'slice-of-life', 'sports', 'space', 'super-power', 'supernatural', 'thriller', 'vampire'];
        this.sorts = ['judul', 'score', 'updated', 'id'];
        this.orders = ['asc', 'desc'];
        this.client = axios.create({
            baseURL: this.base,
            timeout: this.timeout,
            headers: { 'user-agent': this.agent },
            validateStatus: () => true,
            responseType: 'text',
            transformResponse: [(data) => data]
        });
        this.session = null;
    }

    evp(pass, salt, length = 48) {
        const pw = Buffer.from(pass);
        let previous = Buffer.alloc(0);
        let out = Buffer.alloc(0);
        while (out.length < length) {
            previous = crypto.createHash('md5').update(Buffer.concat([previous, pw, salt])).digest();
            out = Buffer.concat([out, previous]);
        }
        return out.slice(0, length);
    }

    wrap(pass, payload) {
        const salt = crypto.randomBytes(8);
        const derived = this.evp(pass, salt);
        const cipher = crypto.createCipheriv('aes-256-cbc', derived.slice(0, 32), derived.slice(32, 48));
        return Buffer.concat([Buffer.from('Salted__'), salt, cipher.update(JSON.stringify(payload)), cipher.final()]).toString('base64');
    }

    unwrap(pass, text) {
        const buffer = Buffer.from(String(text), 'base64');
        if (buffer.slice(0, 8).toString() !== 'Salted__') throw new Error('Response is not encrypted.');
        const derived = this.evp(pass, buffer.slice(8, 16));
        const decipher = crypto.createDecipheriv('aes-256-cbc', derived.slice(0, 32), derived.slice(32, 48));
        return Buffer.concat([decipher.update(buffer.slice(16)), decipher.final()]).toString();
    }

    async handshake() {
        if (this.session && this.session.expiresAt > Date.now()) return this.session;
        const pair = crypto.generateKeyPairSync('x25519');
        const der = pair.publicKey.export({ type: 'spki', format: 'der' });
        const clientPublic = der.slice(-32);
        const response = await this.client.post('/auth/handshake', this.wrap(this.passphrase, {
            client_public_key: clientPublic.toString('base64')
        }), { headers: { 'content-type': 'application/octet-stream', 'X-Enc-Ver': '2' } });
        const body = JSON.parse(this.unwrap(this.passphrase, response.data));
        if (!body.success) throw new Error(body.error ? body.error.message : 'Handshake failed.');
        const data = body.data;
        const serverPublic = Buffer.from(data.server_public_key, 'base64');
        const serverKey = crypto.createPublicKey({
            key: Buffer.concat([der.slice(0, 12), serverPublic]),
            format: 'der',
            type: 'spki'
        });
        const shared = crypto.diffieHellman({ privateKey: pair.privateKey, publicKey: serverKey });
        const key = Buffer.from(crypto.hkdfSync('sha256', shared, Buffer.concat([clientPublic, serverPublic]), Buffer.from(this.info), 32));
        this.session = {
            id: data.session_id,
            pass: key.toString('base64'),
            expiresAt: Date.now() + (data.expires_in - 60) * 1000
        };
        return this.session;
    }

    async request(method, path, payload) {
        const session = await this.handshake();
        const headers = { 'X-Enc-Ver': '3', 'X-Enc-Session': session.id };
        const options = { headers, responseType: 'text', transformResponse: [(data) => data] };
        let response;
        if (method === 'GET') {
            response = await this.client.get(path, options);
        } else {
            response = await this.client.request({
                method,
                url: path,
                headers: { ...headers, 'content-type': 'application/octet-stream' },
                data: this.wrap(session.pass, payload || {}),
                responseType: 'text',
                transformResponse: [(data) => data],
                transformRequest: [(data) => data]
            });
        }
        if (response.status === 401) throw new Error('Login required for this endpoint.');
        const text = String(response.data).trim();
        const decoded = text.startsWith('{') ? text : this.unwrap(session.pass, text);
        const body = JSON.parse(decoded);
        if (body && body.success === false) throw new Error(body.error ? body.error.message : 'Request failed.');
        return Object.prototype.hasOwnProperty.call(body, 'data') ? body.data : body;
    }

    check(value, list, label) {
        if (!list.includes(value)) throw new Error(`Unknown ${label}: ${value}. Available: ${list.join(', ')}.`);
    }

    checkPage(page) {
        const value = Number(page);
        if (!Number.isInteger(value) || value < 1) throw new Error('Page must be a positive integer.');
        return value;
    }

    query(params) {
        const search = new URLSearchParams();
        for (const [key, value] of Object.entries(params)) {
            if (value !== undefined && value !== null && value !== '') search.set(key, String(value));
        }
        const text = search.toString();
        return text ? `?${text}` : '';
    }

    async series(page = 1, options = {}) {
        if (options.sortBy) this.check(options.sortBy, this.sorts, 'sort');
        if (options.order) this.check(options.order, this.orders, 'order');
        if (options.genre) for (const genre of [].concat(options.genre)) this.check(genre, this.genres, 'genre');
        const params = {
            page: this.checkPage(page),
            limit: options.limit,
            search: options.search,
            genre: options.genre ? [].concat(options.genre).join(',') : undefined,
            sort_by: options.sortBy,
            order: options.order
        };
        return this.request('GET', `/series${this.query(params)}`);
    }

    async latest(page = 1, limit) {
        return this.series(page, { sortBy: 'updated', order: 'desc', limit });
    }

    async trending(page = 1) {
        return this.request('GET', `/series/trending${this.query({ page: this.checkPage(page) })}`);
    }

    async ongoing(page = 1) {
        return this.request('GET', `/series/ongoing${this.query({ page: this.checkPage(page) })}`);
    }

    async movies(page = 1) {
        return this.request('GET', `/series/movie${this.query({ page: this.checkPage(page) })}`);
    }

    async recommendations() {
        return this.request('GET', '/series/recommendation');
    }

    async search(keyword, page = 1, limit) {
        if (!keyword) throw new Error('Keyword is required.');
        return this.series(page, { search: keyword, limit });
    }

    async byGenre(genre, page = 1, limit) {
        const list = [].concat(genre);
        if (!list.length) throw new Error('Genre is required.');
        return this.series(page, { genre: list, limit });
    }

    async detail(slug) {
        if (!slug) throw new Error('Slug is required.');
        return this.request('GET', `/series/${encodeURIComponent(slug)}`);
    }

    async seriesById(id) {
        if (!id) throw new Error('Series id is required.');
        return this.request('GET', `/series/${encodeURIComponent(id)}`);
    }

    async episode(id) {
        if (!id) throw new Error('Episode id or slug is required.');
        return this.request('GET', `/episodes/${encodeURIComponent(id)}`);
    }

    async lookup(url) {
        if (!url) throw new Error('Episode url is required.');
        return this.request('GET', `/episodes/lookup${this.query({ url })}`);
    }

    async likes(episodeId) {
        if (!episodeId) throw new Error('Episode id is required.');
        return this.request('GET', `/count/likes${this.query({ episode_id: episodeId })}`);
    }

    async banners() {
        return this.request('GET', '/home-banners');
    }

    async health() {
        const response = await this.client.get('/health');
        return JSON.parse(String(response.data));
    }
}

module.exports = AnimeLovers;
