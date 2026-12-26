const axios = require('axios');

class DramaBox {
    constructor() {
        this.client = axios.create({
            baseURL: 'https://www.dramabox.com',
            headers: {
                accept: 'text/html,application/xhtml+xml',
                'user-agent': 'Mozilla/5.0'
            }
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

    page(value) {
        const page = Number(value);
        if (!Number.isSafeInteger(page) || page < 1) this.fail('Invalid page input.');
        return page;
    }

    type(value) {
        const id = Number(value || 0);
        if (!Number.isSafeInteger(id) || id < 0) this.fail('Invalid type input.');
        return id;
    }

    bookId(value) {
        const id = String(value || '').trim();
        if (!/^\d{5,}$/.test(id)) this.fail('Book ID is required.');
        return id;
    }

    keyword(value) {
        const term = String(value || '').trim();
        if (!term) this.fail('Keyword is required.');
        return term;
    }

    async props(path) {
        const { data } = await this.client(path).catch((error) => {
            this.fail(error.response ? `${error.response.status} ${error.response.statusText}` : error.message);
        });

        const match = typeof data === 'string' ? data.match(/__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/) : null;
        if (!match) this.fail('Page has no embedded data.');
        let payload = null;

        try {
            payload = JSON.parse(match[1]);
        } catch {
            this.fail('Page data is unreadable.');
        }

        const props = payload.props && payload.props.pageProps;
        if (!props) this.fail('Page data is empty.');
        return props;
    }

    async home() {
        const props = await this.props('/');
        return this.tidy({
            featured: props.bigList,
            sections: props.smallData,
        });
    }

    async browse(type = 0, page = 1) {
        const typeId = this.type(type);
        const current = this.page(page);
        const props = await this.props(current === 1 ? `/browse/${typeId}` : `/browse/${typeId}/${current}`);
        if (!props.bookList || (!props.bookList.length && !props.pages)) this.fail('Unknown type.');
        return this.tidy({
            page: props.pageNo,
            pages: props.pages,
            typeId: props.typeTwoId,
            typeName: props.typeTwoName,
            types: props.types,
            books: props.bookList,
        });
    }

    async search(query, page = 1) {
        const props = await this.props(`/search?searchValue=${encodeURIComponent(this.keyword(query))}&page=${this.page(page)}`);
        return this.tidy({
            query: props.sValue,
            total: props.totalNum,
            totalPages: props.totalPage,
            page: props.pageNo,
            books: props.bookList,
            performers: props.actorList,
            similar: props.similarList,
        });
    }

    async book(id) {
        const props = await this.props(`/drama/${this.bookId(id)}`);
        if (!props.bookInfo) this.fail('Book not found.');
        return this.tidy({
            info: props.bookInfo,
            chapters: props.chapterList,
            recommends: props.recommends,
            languages: props.languages,
        });
    }

    async chapters(id) {
        return (await this.book(id)).chapters;
    }
}

module.exports = DramaBox;
