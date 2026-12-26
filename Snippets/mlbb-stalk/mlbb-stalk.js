const net = require('node:net');
const zlib = require('node:zlib');

class MLBBStalk {
    constructor(options = {}) {
        this.options = options || {};
        this.game = {
            version: '2.2.38.1258.1',
            versionCode: '211812583',
            authPort: 30021,
            authTimeout: 15000,
            socketTimeout: 15000,
            account: 2305542826,
            zoneId: 15031,
            authHosts: [
                'login.ml.youngjoygame.com',
                'newlogin.ml.youngjoygame.com',
                'global-login.ml.youngjoygame.com',
                'login.ml.mlbangbang.com',
            ],
        };
        this.opcode = {
            auth: 0x70000101,
            authSc: 0x70000201,
            ipList: 0x70000501,
            ipListSc: 0x70000601,
            zoneRoute: 0x70000701,
            zoneRouteSc: 0x70000801,
            connect: 0x7000914e,
            connectSc: 0x7000924e,
            roleInit: 0x7000f54e,
            roleInitSc: 0x7000f64e,
            search: 0x70009157,
            searchSc: 0x70009257,
            profile: 0x7000ea59,
            profileSc: 0x7000eb59,
        };
        this.ranks = [
            { name: 'Warrior', start: 1, end: 10, divisions: 3 },
            { name: 'Elite', start: 11, end: 25, divisions: 3 },
            { name: 'Master', start: 26, end: 45, divisions: 4 },
            { name: 'Grandmaster', start: 46, end: 75, divisions: 5 },
            { name: 'Epic', start: 76, end: 105, divisions: 5 },
            { name: 'Legend', start: 106, end: 135, divisions: 5 },
            { name: 'Mythic', start: 136, end: 160, divisions: 0 },
            { name: 'Mythical Honor', start: 161, end: 185, divisions: 0 },
            { name: 'Mythical Glory', start: 186, end: 235, divisions: 0 },
            { name: 'Glorious Mythic', start: 236, end: 9999, divisions: 0 },
        ];
        this.divisions = {
            3: ['III', 'II', 'I'],
            4: ['IV', 'III', 'II', 'I'],
            5: ['V', 'IV', 'III', 'II', 'I'],
        };
        this.heroes = [
            'Miya', 'Balmond', 'Saber', 'Alice', 'Nana', 'Tigreal', 'Alucard', 'Karina', 'Akai', 'Franco',
            'Bane', 'Bruno', 'Clint', 'Rafaela', 'Eudora', 'Zilong', 'Fanny', 'Layla', 'Minotaur', 'Lolita',
            'Hayabusa', 'Freya', 'Gord', 'Natalia', 'Kagura', 'Chou', 'Sun', 'Alpha', 'Ruby', 'Yi Sun-shin',
            'Moskov', 'Johnson', 'Cyclops', 'Estes', 'Hilda', 'Aurora', 'Lapu-Lapu', 'Vexana', 'Roger', 'Karrie',
            'Gatotkaca', 'Harley', 'Irithel', 'Grock', 'Argus', 'Odette', 'Lancelot', 'Diggie', 'Hylos', 'Zhask',
            'Helcurt', 'Pharsa', 'Lesley', 'Jawhead', 'Angela', 'Gusion', 'Valir', 'Martis', 'Uranus', 'Hanabi',
            "Chang'e", 'Kaja', 'Selena', 'Aldous', 'Claude', 'Vale', 'Leomord', 'Lunox', 'Hanzo', 'Belerick',
            'Kimmy', 'Thamuz', 'Harith', 'Minsitthar', 'Kadita', 'Faramis', 'Badang', 'Khufra', 'Granger', 'Guinevere',
            'Esmeralda', 'Terizla', 'X.Borg', 'Ling', 'Dyrroth', 'Lylia', 'Baxia', 'Masha', 'Wanwan', 'Silvanna',
            'Cecilion', 'Carmilla', 'Atlas', 'Popol and Kupa', 'Yu Zhong', 'Luo Yi', 'Benedetta', 'Khaleed', 'Barats', 'Brody',
            'Yve', 'Mathilda', 'Paquito', 'Gloo', 'Beatrix', 'Phoveus', 'Natan', 'Aulus', 'Aamon', 'Valentina',
            'Edith', 'Floryn', 'Yin', 'Melissa', 'Xavier', 'Julian', 'Fredrinn', 'Joy', 'Novaria', 'Arlott',
            'Ixia', 'Nolan', 'Cici', 'Chip', 'Zhuxin', 'Suyou', 'Lukas', 'Kalea', 'Zetian', 'Obsidia',
            'Cirrus', 'Marcel', 'Hirara', 'Dori', 'Noctis',
        ];
        this.heroAliases = {
            294: 'Classic Zilong',
            295: 'Classic Yi Sun-Shin',
            296: 'Classic Vexana',
            297: 'Classic Akai',
            298: 'Classic Chou',
        };
        this.genders = { 1: 'male', 2: 'female' };
        this.assetBase = 'https://wsavatar.yuanzhanapp.com/';
        this.templates = {
            login: 'cEBYYW5kX2NkOWU0NTllYTcwOGE5NDhkNWMyZjVhNmNhODgzOGNmMzI4NGVjZWQzZGFlZTAwYzdlMDU0NzIzLWRmNzYtNDlhOS1iMzZkLWMzMjAxZjQwZTlkMUF7Z3BzX2FkaWQ9N2UwNTQ3MjMtZGY3Ni00OWE5LWIzNmQtYzMyMDFmNDBlOWQxJmFuZHJvaWRfaWQ9MzI4NGVjZWQzZGFlZTAwYyZkZXZpY2VfdW5pcXVlX2lkPWNkOWU0NTllYTcwOGE5NDhkNWMyZjVhNmNhODgzOGNmQg0yLjIuMzguMTI1OC4xQwdhbmRfdXNhRAJpbgUCSQJJRE0RMjAxOS0yLjAxLjAwNTcuMDdOlAFncHNfYWRpZD03ZTA1NDcyMy1kZjc2LTQ5YTktYjM2ZC1jMzIwMWY0MGU5ZDEmYW5kcm9pZF9pZD0zMjg0ZWNlZDNkYWVlMDBjJmlkZmE9JmlkZnY9Jm9zX3ZlcnNpb249MTEmZGV2aWNlX25hbWU9V2F5RHJvaWQgeDg2XzY0IERldmljZSZpc3NpbXVsYXRvcj0xbw8BQARpZGZhQCQ3ZTA1NDcyMy1kZjc2LTQ5YTktYjM2ZC1jMzIwMWY0MGU5ZDF/EBABQUhidWlsZF9icmFuZD13YXlkcm9pZCZidWlsZF9kZXZpY2U9d2F5ZHJvaWRfeDg2XzY0JmxvZ2luc3ZpcD0mY291bnRyaWVzPTSAfxNAB2FuZHJvaWRDJDdlMDU0NzIzLWRmNzYtNDlhOS1iMzZkLWMzMjAxZjQwZTlkMUQQMzI4NGVjZWQzZGFlZTAwY0UkNjUxYjU2N2QtZmM0Ni1kMzcxLWM2YzEtYjNhNDI5NmU3NWRjgE8UWGFuZF9jZDllNDU5ZWE3MDhhOTQ4ZDVjMmY1YTZjYTg4MzhjZjMyODRlY2VkM2RhZWUwMGM3ZTA1NDcyMy1kZjc2LTQ5YTktYjM2ZC1jMzIwMWY0MGU5ZDFPFSBjZDllNDU5ZWE3MDhhOTQ4ZDVjMmY1YTZjYTg4MzhjZk8WF2xpbmVhZ2Vfd2F5ZHJvaWRfeDg2XzY0TxcCaW4PGGUPGQFPGnxjSEFCQVVNQk1FUUJNSUJCSmVnZTA2MEd5eHMzNGdRZkI5XzN6UVZRRG9zNTNfWXdUZVpOX1Mwb3hydE9zMnM2MWdSQ0tHVTRPR0ZrTWpJNU16SXdPVGsyT0RNeE9URTVObUl5T1RCaFptTXlaRGhrTURrM09ESTFaV2FBTxsgMTg2YzUyOGY3NzA0ODU1NmE2Mzg2ODAxOWIzZTlhYzUPHAYPHQVPJCQ0NDAyZTM3NS01MjYxLTQ2MGMtODk2Mi1jZWZhMmJmODE2ODBPJQE2DyZaTyogN2E3MWJhNWY5YmMyMWE5ZTk4ZWZkYTk2MWUzZWNhN2EPLAOA',
            ipList: 'cACqla/LCEFEem5IVGQ4elRybGZ6azhVLzdyQjdnWjZQTHphOUtyYWZ2dmFaenVZNXNiNnNwM3YvN2xYSXVTNHZlcWVrTmpsbUFnPT1CDTIuMi4zOC4xMjU4LjEFt3VGB2FuZF91c2FKCzE4Mi45LjEuMTM2C72NvdgGDAFNAklEDw8DTxICSURfEwJAHDE2X0xvd1Jlc09yZGVyX25ldzExMTI/PzA/MjFAJDE2Ml9TTG9naW5fQXN0Y0xvd19ob3V5YW5neWFuZz8/MD8xNk8UIGZjNzQ2M2ZhMWJmYTFjMWI5Y2M3N2I5NDk0MWQ2MWQ1DxUGDxZaDxcCDxgBgA==',
            zone: 'cAJlA7d1BAJFB2FuZF91c2FGAklEB6qVr8sISQ0yLjIuMzguMTI1OC4xSiNQVCBUZWxla29tdW5pa2FzaSBTZWx1bGFyIEluZG9uZXNpYU0LMTgyLjkuMS4xMzZOAklETw8RMjAxOS0yLjAxLjAwNTcuMDdPECAxNTE1NzQ1MTA5NGQ3YzI4NDM4MjhjMmRlYzU2YzcwYw8RBoA=',
            connect: 'cACqla/LCEFEem5IVGQ4elRybGZ6azhVLzdyQjdnWjZQTHphOUtyYWZ2dmFaenVZNXNiNnNwM3YvN2xYSXVTNHZlcWVrTmpsbUFnPT0Ct3VEDTIuMi4zOC4xMjU4LjEGAkcLMTgyLjkuMS4xMzZICTIxMTgxMjU4M0kCSURKEGUwNzQ3NDZkN2E4MjU0NTVLDTIuMi4zOC4xMjU4LjFNB2FuZF91c2FOJldheWRyb2lkIFdheURyb2lkIHg4Nl82NCBEZXZpY2UteDg2LTY0Tw9YYW5kX2NkOWU0NTllYTcwOGE5NDhkNWMyZjVhNmNhODgzOGNmMzI4NGVjZWQzZGFlZTAwYzdlMDU0NzIzLWRmNzYtNDlhOS1iMzZkLWMzMjAxZjQwZTlkMU8RDTIuMi4zOC4xMjU4LjFPEgBPExM3OTMwNTg1NjkwNTc1MzQwNTQ1fxRAB2FuZHJvaWRBAEIAQyQ3ZTA1NDcyMy1kZjc2LTQ5YTktYjM2ZC1jMzIwMWY0MGU5ZDFEEDMyODRlY2VkM2RhZWUwMGNFJDY1MWI1NjdkLWZjNDYtZDM3MS1jNmMxLWIzYTQyOTZlNzVkY0YEbm9uZUcASACADxUBDxcGTxgATxkkNDQwMmUzNzUtNTI2MS00NjBjLTg5NjItY2VmYTJiZjgxNjgwTxoBNk8eAIA=',
            roleInit: 'cABtQQdhbmRfdXNhAgJDJldheWRyb2lkIFdheURyb2lkIHg4Nl82NCBEZXZpY2UteDg2LTY0RAJpbgWgtckBBsM8RwJJREhYYW5kX2NkOWU0NTllYTcwOGE5NDhkNWMyZjVhNmNhODgzOGNmMzI4NGVjZWQzZGFlZTAwYzdlMDU0NzIzLWRmNzYtNDlhOS1iMzZkLWMzMjAxZjQwZTlkMUkIMTM2Niw3NjhKEDMyODRlY2VkM2RhZWUwMGNLAEwATSQ3ZTA1NDcyMy1kZjc2LTQ5YTktYjM2ZC1jMzIwMWY0MGU5ZDFPDx1BbmRyb2lkIE9TIDExO1JRM0EuMjExMDAxLjAwMU8QETIwMTktMi4wMS4wMDU3LjA3TxEjUFQgVGVsZWtvbXVuaWthc2kgU2VsdWxhciBJbmRvbmVzaWFPEgBPEwAPFAQPFQEPFgFPFwBPGAQyMDE5fxlAH1dheWRyb2lkIFdheURyb2lkIHg4Nl82NCBEZXZpY2VBLUhhcmR3YXJlCTogUXVhbGNvbW0gVGVjaG5vbG9naWVzLCBJbmMgTVNNODk5OEIgTWVzYSBJbnRlbChSKSBVSEQgR3JhcGhpY3MgKEpTTCkDwzwEAYBPGlpZRFdEbU1oelBLOWZNTVpnd1MybS8vWXdack1VTHcwd1YxTk5KdWZHVHpDVDZ6dUNCQjJpS0xKVUlJeVdyVHF1ZE10U0V0ZXZJQzJJYmZRc3RaMlJ3dUhINTVPGw0yLjIuMzguMTI1OC4xTxwNMi4yLjM4LjEyNTguMU8dEzc5MzA1ODU2OTA1NzUzNDA1NDVPHiBjZDllNDU5ZWE3MDhhOTQ4ZDVjMmY1YTZjYTg4MzhjZk8fBG5vbmUPIAF/IUAHYW5kcm9pZEEAQgBDJDdlMDU0NzIzLWRmNzYtNDlhOS1iMzZkLWMzMjAxZjQwZTlkMUQQMzI4NGVjZWQzZGFlZTAwY0UkNjUxYjU2N2QtZmM0Ni1kMzcxLWM2YzEtYjNhNDI5NmU3NWRjRgRub25lRwBIAIBPIhJjb20ubW9iaWxlLmxlZ2VuZHN/JIAPJQFPJiA0OTRjMmJhMTZhYmVkMjUzNGEzZTZiZTM4ZjgxNGU3NA8nk5zb2AYPKAZPKgBPKyQ0NDAyZTM3NS01MjYxLTQ2MGMtODk2Mi1jZWZhMmJmODE2ODBPLAE2XzECQBNTeXN0ZW1fU3VycHJpc2VDYXJkQBhTeXN0ZW1fTWFpbkludGVyZmFjZTIwMjQPMgEPM80GTzQgZjc3NmQzMDNhMDNhMzJlYzVjMzg0MjFjNGY3YzE5MGRPNgAPOgJPOwBPPABPPgAPPwFPQQCA',
        };
        this.types = {
            INT: 0,
            NEG: 1,
            FLOAT: 2,
            DOUBLE: 3,
            STRING: 4,
            LIST: 5,
            MAP: 6,
            STRUCT: 7,
            END: 8,
        };
        this.timeout = this.options.timeout || this.game.socketTimeout;
        this.authTimeout = this.options.authTimeout || this.game.authTimeout;
        this.attempts = this.options.attempts || 3;
        this.link = null;
        this.msgId = 0;
    }

    fail(message, details = {}) {
        const error = new Error(message);
        error.name = 'MlbbError';
        error.code = details.code;
        error.status = details.status;
        return error;
    }

    readVar(buffer, position) {
        let value = 0n;
        let shift = 0n;
        let index = position;
        for (;;) {
            if (index >= buffer.length) throw this.fail('truncated varint');
            const byte = buffer[index++];
            value |= BigInt(byte & 0x7f) << shift;
            if (!(byte & 0x80)) break;
            shift += 7n;
            if (shift > 70n) throw this.fail('varint too long');
        }
        return { value, next: index };
    }

    writeVar(value) {
        let rest = BigInt(value);
        const bytes = [];
        do {
            let byte = Number(rest & 0x7fn);
            rest >>= 7n;
            if (rest !== 0n) byte |= 0x80;
            bytes.push(byte);
        } while (rest !== 0n);
        return Buffer.from(bytes);
    }

    readHead(buffer, position) {
        const byte = buffer[position++];
        const type = byte >> 4;
        let tag = byte & 0x0f;
        if (tag === 15) {
            const extended = this.readVar(buffer, position);
            tag = Number(extended.value);
            position = extended.next;
        }
        return { type, tag, next: position };
    }

    decodeNode(buffer, position) {
        const { INT, NEG, FLOAT, DOUBLE, STRING, LIST, MAP, STRUCT, END } = this.types;
        const head = this.readHead(buffer, position);
        const index = head.next;
        if (head.type === INT) {
            const value = this.readVar(buffer, index);
            return [{ tag: head.tag, type: INT, v: value.value }, value.next];
        }
        if (head.type === NEG) {
            const value = this.readVar(buffer, index);
            return [{ tag: head.tag, type: NEG, v: -value.value }, value.next];
        }
        if (head.type === FLOAT) return [{ tag: head.tag, type: FLOAT, v: buffer.readFloatLE(index) }, index + 4];
        if (head.type === DOUBLE) return [{ tag: head.tag, type: DOUBLE, v: buffer.readDoubleLE(index) }, index + 8];
        if (head.type === STRING) {
            const length = this.readVar(buffer, index);
            const size = Number(length.value);
            return [{ tag: head.tag, type: STRING, raw: Buffer.from(buffer.subarray(length.next, length.next + size)) }, length.next + size];
        }
        if (head.type === LIST) {
            const count = this.readVar(buffer, index);
            const items = [];
            let cursor = count.next;
            for (let i = 0n; i < count.value; i += 1n) {
                const [node, next] = this.decodeNode(buffer, cursor);
                items.push(node);
                cursor = next;
            }
            return [{ tag: head.tag, type: LIST, items }, cursor];
        }
        if (head.type === MAP) {
            const count = this.readVar(buffer, index);
            const entries = [];
            let cursor = count.next;
            for (let i = 0n; i < count.value; i += 1n) {
                const [key, keyNext] = this.decodeNode(buffer, cursor);
                const [value, valueNext] = this.decodeNode(buffer, keyNext);
                entries.push([key, value]);
                cursor = valueNext;
            }
            return [{ tag: head.tag, type: MAP, entries }, cursor];
        }
        if (head.type === STRUCT) {
            const fields = [];
            let cursor = index;
            for (;;) {
                if (cursor >= buffer.length) throw this.fail('unclosed struct');
                if (buffer[cursor] >> 4 === END) {
                    cursor = this.readHead(buffer, cursor).next;
                    break;
                }
                const [node, next] = this.decodeNode(buffer, cursor);
                fields.push(node);
                cursor = next;
            }
            return [{ tag: head.tag, type: STRUCT, fields }, cursor];
        }
        if (head.type === END) return [{ tag: head.tag, type: END }, index];
        throw this.fail(`unknown sdp type ${head.type}`);
    }

    decode(buffer) {
        const nodes = [];
        let cursor = 0;
        while (cursor < buffer.length) {
            const [node, next] = this.decodeNode(buffer, cursor);
            nodes.push(node);
            cursor = next;
        }
        return nodes;
    }

    writeHead(tag, type) {
        if (tag < 15) return Buffer.from([(type << 4) | tag]);
        return Buffer.concat([Buffer.from([(type << 4) | 15]), this.writeVar(tag)]);
    }

    encodeNode(node) {
        const { INT, NEG, FLOAT, DOUBLE, STRING, LIST, MAP, STRUCT, END } = this.types;
        const head = this.writeHead(node.tag, node.type);
        if (node.type === INT || node.type === NEG) return Buffer.concat([head, this.writeVar(node.type === NEG ? -node.v : node.v)]);
        if (node.type === FLOAT) {
            const body = Buffer.alloc(4);
            body.writeFloatLE(node.v);
            return Buffer.concat([head, body]);
        }
        if (node.type === DOUBLE) {
            const body = Buffer.alloc(8);
            body.writeDoubleLE(node.v);
            return Buffer.concat([head, body]);
        }
        if (node.type === STRING) return Buffer.concat([head, this.writeVar(node.raw.length), node.raw]);
        if (node.type === LIST) return Buffer.concat([head, this.writeVar(node.items.length), ...node.items.map((item) => this.encodeNode(item))]);
        if (node.type === MAP) return Buffer.concat([head, this.writeVar(node.entries.length), ...node.entries.flatMap(([key, value]) => [this.encodeNode(key), this.encodeNode(value)])]);
        if (node.type === STRUCT) return Buffer.concat([head, ...node.fields.map((field) => this.encodeNode(field)), this.writeHead(0, END)]);
        if (node.type === END) return head;
        throw this.fail(`unknown sdp type ${node.type}`);
    }

    encode(nodes) {
        return Buffer.concat(nodes.map((node) => this.encodeNode(node)));
    }

    pick(nodes, tag) {
        return (Array.isArray(nodes) ? nodes.find((node) => node.tag === tag) : null) || null;
    }

    fieldsOf(node) {
        return (node && node.type === this.types.STRUCT && node.fields) || [];
    }

    intOf(nodes, tag, fallback = 0) {
        const field = this.pick(nodes, tag);
        if (!field || (field.type !== this.types.INT && field.type !== this.types.NEG)) return fallback;
        return Number(field.v);
    }

    textOf(nodes, tag) {
        const field = this.pick(nodes, tag);
        if (!field || field.type !== this.types.STRING) return null;
        return field.raw.toString('utf8');
    }

    set(nodes, tag, value) {
        const field = this.pick(nodes, tag);
        if (!field) throw this.fail(`template field ${tag} is missing`);
        if (typeof value === 'string') {
            field.type = this.types.STRING;
            field.raw = Buffer.from(value, 'utf8');
            delete field.v;
        } else {
            const big = BigInt(value);
            field.type = big < 0n ? this.types.NEG : this.types.INT;
            field.v = big < 0n ? -big : big;
            delete field.raw;
        }
        delete field.items;
        delete field.entries;
        delete field.fields;
        return nodes;
    }

    plain(node) {
        const { INT, NEG, FLOAT, DOUBLE, STRING, LIST, MAP, STRUCT } = this.types;
        if (!node) return null;
        if (node.type === INT || node.type === NEG) return Number(node.v);
        if (node.type === FLOAT || node.type === DOUBLE) return Number(node.v);
        if (node.type === STRING) return node.raw.toString('utf8');
        if (node.type === LIST) return (node.items || []).map((item) => this.plain(item));
        if (node.type === MAP) return (node.entries || []).map(([key, value]) => [this.plain(key), this.plain(value)]);
        if (node.type === STRUCT) {
            const out = {};
            for (const field of node.fields || []) out[field.tag] = this.plain(field);
            return out;
        }
        return null;
    }

    frameInner(opcode, seq, body) {
        const head = Buffer.alloc(6);
        head.writeUInt32BE(opcode >>> 0, 0);
        head[4] = seq & 0xff;
        head[5] = 0x45;
        return Buffer.concat([head, this.writeVar(body.length), body, Buffer.from([0x80])]);
    }

    frameWrap(inner) {
        const payload = zlib.zstdCompressSync(inner);
        const head = Buffer.alloc(4);
        head.writeUInt16BE(0x1000, 0);
        head.writeUInt16BE(payload.length + 4, 2);
        return Buffer.concat([head, payload]);
    }

    frameZone(opcode, lead, msgId, body) {
        const parts = lead.map((value) => this.writeVar(value));
        parts.push(this.writeVar(msgId), Buffer.from([0x45]), this.writeVar(body.length), body, Buffer.from([0x80]));
        const payload = Buffer.concat(parts);
        const outer = Buffer.alloc(8);
        outer.writeUInt32BE(payload.length + 8, 0);
        outer.writeUInt32BE(opcode >>> 0, 4);
        return Buffer.concat([outer, payload]);
    }

    frameAt(raw, offset) {
        if (offset + 5 > raw.length) return null;
        const opcode = raw.readUInt32BE(offset);
        const start = offset + 4;
        const limit = Math.min(raw.length - start - 1, 24);
        for (let pos = 1; pos < limit; pos += 1) {
            const cursor = start + pos;
            if (raw[cursor] !== 0x45 && raw[cursor] !== 0x46) continue;
            let declared = null;
            try {
                declared = this.readVar(raw, cursor + 1);
            } catch {
                continue;
            }
            const bodyStart = declared.next;
            const bodyEnd = bodyStart + Number(declared.value);
            if (bodyEnd >= raw.length || raw[bodyEnd] !== 0x80) continue;
            const prefix = raw.subarray(start, cursor);
            const vars = [];
            let index = 0;
            let valid = true;
            while (index < prefix.length) {
                try {
                    const value = this.readVar(prefix, index);
                    vars.push(Number(value.value));
                    index = value.next;
                } catch {
                    valid = false;
                    break;
                }
            }
            if (!valid) continue;
            return {
                opcode,
                vars,
                msgId: vars.length ? vars[vars.length - 1] : 0,
                body: raw.subarray(bodyStart, bodyEnd),
                next: bodyEnd + 1,
            };
        }
        return null;
    }

    frameStream(raw) {
        const frames = [];
        let offset = 0;
        while (offset < raw.length) {
            const frame = this.frameAt(raw, offset);
            if (!frame) throw this.fail('cannot parse frame stream');
            frames.push(frame);
            offset = frame.next;
        }
        return frames;
    }

    parseAddress(value) {
        const parts = String(value || '').trim().split(':');
        const port = Number(parts[1]);
        return { host: parts[0], port: Number.isSafeInteger(port) && port > 0 ? port : 30103 };
    }

    connectLink(host, port, timeout) {
        return new Promise((resolve, reject) => {
            const link = { buffer: Buffer.alloc(0), frames: [], waiters: [], timeout, connected: false };
            link.write = (buffer) => link.socket.write(buffer);
            link.close = () => {
                if (link.socket) link.socket.destroy();
            };
            link.push = (frame) => {
                const index = link.waiters.findIndex((waiter) => waiter.opcode === frame.opcode);
                if (index < 0) {
                    link.frames.push(frame);
                    return;
                }
                const waiter = link.waiters.splice(index, 1)[0];
                clearTimeout(waiter.timer);
                waiter.resolve(frame);
            };
            link.wait = (opcode, ms = link.timeout) => {
                const index = link.frames.findIndex((frame) => frame.opcode === opcode);
                if (index >= 0) return Promise.resolve(link.frames.splice(index, 1)[0]);
                return new Promise((done, failed) => {
                    const entry = { opcode, resolve: done, reject: failed, timer: null };
                    entry.timer = setTimeout(() => {
                        const at = link.waiters.indexOf(entry);
                        if (at >= 0) link.waiters.splice(at, 1);
                        failed(this.fail(`no answer for opcode ${opcode}`, { status: 408 }));
                    }, ms);
                    link.waiters.push(entry);
                });
            };
            link.receive = (chunk) => {
                link.buffer = Buffer.concat([link.buffer, chunk]);
                for (;;) {
                    if (link.buffer.length >= 4 && link.buffer.readUInt16BE(0) === 0x1000) {
                        const total = link.buffer.readUInt16BE(2);
                        if (total < 4 || link.buffer.length < total) return;
                        const raw = zlib.zstdDecompressSync(link.buffer.subarray(4, total));
                        link.buffer = link.buffer.subarray(total);
                        for (const frame of this.frameStream(raw)) link.push(frame);
                        continue;
                    }
                    if (link.buffer.length < 8) return;
                    const length = link.buffer.readUInt32BE(0);
                    if (length < 9 || length > 0x100000) {
                        link.buffer = link.buffer.subarray(1);
                        continue;
                    }
                    if (link.buffer.length < length) return;
                    let frame = null;
                    try {
                        frame = this.frameAt(link.buffer.subarray(4, length), 0);
                    } catch {
                        frame = null;
                    }
                    if (!frame) {
                        link.buffer = link.buffer.subarray(1);
                        continue;
                    }
                    link.buffer = link.buffer.subarray(length);
                    link.push(frame);
                }
            };
            link.socket = net.connect({ host, port });
            link.socket.setNoDelay(true);
            link.socket.on('data', (chunk) => link.receive(chunk));
            link.socket.once('connect', () => {
                link.connected = true;
                resolve(link);
            });
            link.socket.once('error', (error) => {
                if (!link.connected) reject(error);
            });
            link.socket.on('close', () => {
                while (link.waiters.length) {
                    const waiter = link.waiters.shift();
                    clearTimeout(waiter.timer);
                    waiter.reject(this.fail('connection closed'));
                }
            });
        });
    }

    rate(wins, matches) {
        return matches ? Number(((wins / matches) * 100).toFixed(2)) : 0;
    }

    iso(value) {
        return Number(value) ? new Date(Number(value) * 1000).toISOString() : null;
    }

    compact(value) {
        if (Array.isArray(value)) {
            const items = value.map((item) => this.compact(item)).filter((item) => item !== undefined);
            return items.length ? items : undefined;
        }
        if (value && typeof value === 'object') {
            const out = {};
            for (const [key, item] of Object.entries(value)) {
                const clean = this.compact(item);
                if (clean !== undefined) out[key] = clean;
            }
            return Object.keys(out).length ? out : undefined;
        }
        if (value === null || value === undefined || value === '') return undefined;
        if (typeof value === 'number' && !Number.isFinite(value)) return undefined;
        return value;
    }

    rankOf(value) {
        const level = Number(value);
        if (!Number.isFinite(level) || level <= 0) return null;
        const group = this.ranks.find((item) => level >= item.start && level <= item.end);
        if (!group) return { level, name: 'Unranked', division: null, fullName: 'Unranked' };
        if (!group.divisions) return { level, name: group.name, division: null, fullName: group.name };
        const span = (group.end - group.start + 1) / group.divisions;
        const index = Math.min(group.divisions - 1, Math.floor((level - group.start) / span));
        const division = this.divisions[group.divisions][index];
        return { level, name: group.name, division, fullName: `${group.name} ${division}` };
    }

    heroName(value) {
        const heroId = Number(value);
        if (!Number.isSafeInteger(heroId) || heroId <= 0) return null;
        return this.heroes[heroId - 1] || this.heroAliases[heroId] || `Hero ${heroId}`;
    }

    parseTarget(value, zoneId) {
        const pair = (role, zone) => {
            const roleId = Number(role);
            const zoneValue = zone === undefined || zone === null || zone === '' ? null : Number(zone);
            if (!Number.isSafeInteger(roleId) || roleId <= 0) throw this.fail('roleId must be a positive integer');
            if (zoneValue !== null && (!Number.isSafeInteger(zoneValue) || zoneValue <= 0)) throw this.fail('zoneId must be a positive integer');
            return { roleId, zoneId: zoneValue };
        };
        if (value && typeof value === 'object') return pair(value.roleId, value.zoneId);
        if (zoneId !== undefined && zoneId !== null) return pair(value, zoneId);
        if (typeof value === 'number') return pair(value, null);
        const match = String(value ?? '').trim().match(/^(\d{3,})(?:\s*(?:[([\s]*(\d{2,})\s*[)\]]|[,/|:\-\s]\s*(\d{2,})))?$/);
        if (!match) throw this.fail('pass roleId and zoneId, or a string like "12345678 (1234)"');
        return pair(match[1], match[2] ?? match[3] ?? null);
    }

    async login() {
        const hosts = this.options.authHosts || (this.options.authHost ? [this.options.authHost] : this.game.authHosts);
        let last = null;
        for (const host of hosts) {
            const link = await this.connectLink(host, this.options.authPort || this.game.authPort, this.authTimeout).catch((error) => error);
            if (link instanceof Error) {
                last = link;
                continue;
            }
            try {
                const nodes = this.decode(Buffer.from(this.templates.login, 'base64'));
                this.set(nodes[0].fields, 2, this.game.version);
                link.write(this.frameWrap(this.frameInner(this.opcode.auth, 1, this.encode(nodes))));
                const frame = await link.wait(this.opcode.authSc, this.authTimeout);
                const fields = this.fieldsOf(this.pick(this.decode(frame.body), 0));
                const sessionKey = this.textOf(fields, 1);
                if (!sessionKey) throw this.fail('login rejected by server');
                this.host = host;
                this.account = this.intOf(fields, 0) || Number(this.options.account || this.game.account);
                this.sessionKey = sessionKey;
                this.ip = this.textOf(fields, 7);
                this.zoneId = this.intOf(this.fieldsOf(this.pick(fields, 2)), 0) || Number(this.options.zoneId || this.game.zoneId);
                this.country = this.textOf(fields, 9);
                return this;
            } catch (error) {
                last = error;
            } finally {
                link.close();
            }
        }
        throw last || this.fail('no login host available');
    }

    async requestZone(zoneId) {
        const wanted = Number(zoneId || this.zoneId);
        const hosts = [this.host, ...this.game.authHosts.filter((host) => host !== this.host)];
        let last = null;
        for (const host of hosts) {
            const link = await this.connectLink(host, this.options.authPort || this.game.authPort, this.authTimeout).catch((error) => error);
            if (link instanceof Error) {
                last = link;
                continue;
            }
            try {
                const listNodes = this.decode(Buffer.from(this.templates.ipList, 'base64'));
                const listFields = listNodes[0].fields;
                this.set(listFields, 0, this.account);
                this.set(listFields, 1, this.sessionKey);
                this.set(listFields, 2, this.game.version);
                this.set(listFields, 5, wanted);
                this.set(listFields, 10, this.ip);
                link.write(this.frameWrap(this.frameInner(this.opcode.ipList, 2, this.encode(listNodes))));
                const frame = await link.wait(this.opcode.ipListSc, this.authTimeout);
                const answer = this.fieldsOf(this.pick(this.decode(frame.body), 0));
                const address = this.parseAddress(this.textOf(answer, 1));
                const zoneNodes = this.decode(Buffer.from(this.templates.zone, 'base64'));
                const zoneFields = zoneNodes[0].fields;
                this.set(zoneFields, 3, wanted);
                this.set(zoneFields, 7, this.account);
                this.set(zoneFields, 9, this.game.version);
                this.set(zoneFields, 13, this.ip);
                link.write(this.frameWrap(this.frameInner(this.opcode.zoneRoute, 3, this.encode(zoneNodes))));
                await link.wait(this.opcode.zoneRouteSc, 3000).catch(() => null);
                return {
                    zoneId: this.intOf(answer, 0) || wanted,
                    version: this.textOf(answer, 2),
                    host: address.host,
                    port: address.port,
                    alternates: String(this.textOf(answer, 13) || '').split(';').filter(Boolean),
                };
            } catch (error) {
                last = error;
            } finally {
                link.close();
            }
        }
        throw last || this.fail('no login host available');
    }

    async request(opcode, expect, body, lead = [1]) {
        this.msgId += 1;
        this.link.write(this.frameZone(opcode, lead, this.msgId, body));
        return this.link.wait(expect, this.timeout);
    }

    async connect() {
        const nodes = this.decode(Buffer.from(this.templates.connect, 'base64'));
        const fields = nodes[0].fields;
        this.set(fields, 0, this.account);
        this.set(fields, 1, this.sessionKey);
        this.set(fields, 2, this.zoneId);
        this.set(fields, 4, this.game.version);
        this.set(fields, 7, this.ip);
        this.set(fields, 8, this.game.versionCode);
        this.set(fields, 11, this.game.version);
        this.set(fields, 17, this.game.version);
        const frame = await this.request(this.opcode.connect, this.opcode.connectSc, this.encode(nodes));
        const answer = this.fieldsOf(this.pick(this.decode(frame.body), 0));
        const sessionKey = this.textOf(answer, 0);
        if (sessionKey) this.sessionKey = sessionKey;
        const initNodes = this.decode(Buffer.from(this.templates.roleInit, 'base64'));
        const initFields = initNodes[0].fields;
        this.set(initFields, 26, sessionKey || this.sessionKey);
        this.set(initFields, 27, this.game.version);
        this.set(initFields, 28, this.game.version);
        await this.request(this.opcode.roleInit, this.opcode.roleInitSc, this.encode(initNodes));
        return this;
    }

    async search(roleId) {
        const body = this.encode([{
            tag: 0,
            type: this.types.STRUCT,
            fields: [
                { tag: 0, type: this.types.STRING, raw: Buffer.alloc(0) },
                { tag: 1, type: this.types.INT, v: BigInt(roleId) },
            ],
        }]);
        const frame = await this.request(this.opcode.search, this.opcode.searchSc, body);
        const root = this.plain(this.decode(frame.body)[0]);
        return (root['0'] || [])
            .map((item) => ({ roleId: Number(item['0']), zoneId: Number(item['1']), nickname: item['2'] || null }))
            .filter((item) => item.roleId === Number(roleId));
    }

    async profile(roleId, zoneId) {
        const body = this.encode([{
            tag: 0,
            type: this.types.STRUCT,
            fields: [
                { tag: 0, type: this.types.INT, v: BigInt(roleId) },
                { tag: 1, type: this.types.INT, v: BigInt(zoneId) },
            ],
        }]);
        const frame = await this.request(this.opcode.profile, this.opcode.profileSc, body);
        return this.plain(this.decode(frame.body)[0]);
    }

    async open() {
        await this.login();
        const route = await this.requestZone(this.zoneId);
        this.link = await this.connectLink(route.host, route.port, this.timeout);
        await this.connect();
        return this;
    }

    close() {
        if (this.link) this.link.close();
        this.link = null;
    }

    isStub(profile) {
        if (!profile || typeof profile !== 'object') return true;
        const base = profile['0'] || {};
        return Object.keys(profile).every((key) => key === '0') && Object.keys(base).every((key) => key === '0' || key === '1');
    }

    async fetch(roleId, zoneId) {
        await this.open();
        try {
            let resolvedZone = zoneId;
            let raw = null;
            if (resolvedZone !== null) {
                raw = await this.profile(roleId, resolvedZone);
                if (this.isStub(raw)) raw = null;
            }
            if (!raw) {
                const [hit] = await this.search(roleId);
                if (!hit) throw this.fail('role not found');
                resolvedZone = hit.zoneId;
                raw = await this.profile(roleId, resolvedZone);
                if (this.isStub(raw)) throw this.fail('profile not available');
            }
            return this.formatProfile(raw, { roleId, zoneId: resolvedZone });
        } finally {
            this.close();
        }
    }

    async byId(target, zoneId) {
        const ids = this.parseTarget(target, zoneId);
        let last = null;
        for (let attempt = 0; attempt < this.attempts; attempt += 1) {
            try {
                return await this.fetch(ids.roleId, ids.zoneId);
            } catch (error) {
                last = error;
                this.close();
                if (/role not found|profile not available/.test(error.message)) throw error;
            }
        }
        throw last || this.fail('profile fetch failed');
    }

    parseBattle(data) {
        if (!data || typeof data !== 'object') return null;
        const matches = Number(data['0']) || 0;
        const wins = Number(data['1']) || 0;
        return {
            matches,
            wins,
            losses: Math.max(0, matches - wins),
            winRate: this.rate(wins, matches),
            mvp: Number(data['2']) || 0,
            loseMvp: Number(data['14']) || 0,
            kills: Number(data['16']) || 0,
            assists: Number(data['17']) || 0,
            deaths: Number(data['18']) || 0,
            avgKda: Number(((Number(data['8']) || 0) / 100).toFixed(2)),
            maxKill: Number(data['20']) || 0,
            maxAssist: Number(data['21']) || 0,
            maxWinStreak: Number(data['22']) || 0,
            firstBlood: Number(data['26']) || 0,
        };
    }

    parseTitle(title) {
        if (!title || !Array.isArray(title['3'])) return null;
        const params = title['3'];
        const area = String(params[0] || '').split('|');
        return this.compact({
            titleId: Number(title['0']) || null,
            configId: Number(title['1']) || null,
            expiresAt: Number(title['2']) || null,
            heroId: Number(params[2]) || null,
            hero: this.heroName(params[2]),
            rank: Number(params[1]) || null,
            country: area[0],
            region: area[1],
        });
    }

    formatProfile(raw, meta) {
        const p = raw['0'] || {};
        const statsIndex = Array.isArray(raw['29']) ? raw['29'] : [];
        const statOf = (key) => {
            const entry = statsIndex.find((item) => Array.isArray(item) && item[0] === key);
            return entry && entry[1] && typeof entry[1] === 'object' ? entry[1] : null;
        };
        const location = Array.isArray(p['71']) ? p['71'] : Array.isArray(p['173']) ? p['173'] : null;
        const collection = raw['12'] || null;
        const achieve = p['157'] || null;
        const battle = p['76'] || null;
        const used = new Map();
        for (const id of Array.isArray(p['91']) ? p['91'] : []) used.set(Number(id), (used.get(Number(id)) || 0) + 1);

        const recentHeroes = (Array.isArray(raw['32']) ? raw['32'] : [])
            .filter((item) => item && typeof item === 'object' && Number(item['0']))
            .map((item) => {
                const heroId = Number(item['0']);
                return this.compact({
                    heroId,
                    hero: this.heroName(heroId),
                    cultivateLevel: Number(item['1']) || 0,
                    title: this.parseTitle(item['2']),
                });
            });

        return this.compact({
            roleId: Number(p['0']) || meta.roleId,
            zoneId: Number(p['1']) || meta.zoneId,
            nickname: p['2'] || null,
            level: Number(p['3']) || 0,
            gender: this.genders[Number(p['27'])] || null,
            rank: this.rankOf(p['8']),
            historyMaxRank: this.rankOf(p['95']),
            country: p['87'] || p['97'] || null,
            location: location ? location.join(', ') : null,
            squad: p['30'] || p['31'] ? { name: p['30'] || null, tag: p['31'] || null } : null,
            teamId: Number(p['130']) || null,
            avatar: p['16'] ? `${this.assetBase}${p['16']}` : null,
            faceId: Number(p['4']) || null,
            faceBorderId: Number(p['14']) || null,
            clientVersion: p['13'] || null,
            boundAccount: Boolean(p['67']),
            lastLogin: this.iso(p['5']),
            lastLogout: this.iso(p['176']),
            title: this.parseTitle(p['92']),
            road: p['137'] ? { road: Number(p['137']['0']) || null, level: Number(p['137']['1']) || null } : null,
            collection: {
                skins: Number(p['83']) || 0,
                achievementScore: Number(p['7']) || Number(achieve && achieve['0']) || 0,
                popularity: Number(p['49']) || 0,
                level: collection ? Number(collection['0']) || null : null,
                score: collection ? Number(collection['1']) || null : null,
                rank: collection ? Number(collection['7']) || null : null,
            },
            medals: raw['11'] ? {
                legend: Number(raw['11']['0']) || 0,
                honorMythic: Number(raw['11']['1']) || 0,
            } : null,
            battleRecord: battle ? {
                total: Number(battle['0']) || 0,
                wins: Number(battle['1']) || 0,
                rankedTotal: Number(battle['2']) || 0,
                rankedWins: Number(battle['3']) || 0,
                seasonTotal: Number(battle['4']) || 0,
                seasonWins: Number(battle['5']) || 0,
                seasonRankedTotal: Number(battle['6']) || 0,
                seasonRankedWins: Number(battle['7']) || 0,
            } : null,
            stats: {
                allTime: this.parseBattle(statOf('0:0')),
                season: this.parseBattle(statOf('1:0')),
            },
            mostUsedHeroes: [...used.entries()]
                .sort((a, b) => b[1] - a[1])
                .map(([heroId, uses]) => ({ heroId, hero: this.heroName(heroId), uses })),
            recentHeroes,
            localRanks: recentHeroes
                .filter((item) => item.title && item.title.rank)
                .map((item) => ({
                    heroId: item.title.heroId || item.heroId,
                    hero: item.title.hero || item.hero,
                    rank: item.title.rank,
                    country: item.title.country,
                    region: item.title.region,
                })),
            live: raw['14'] ? {
                certified: Boolean(raw['14']['0']),
                fans: Number(raw['14']['1']) || 0,
                popularity: Number(raw['14']['2']) || 0,
                open: Boolean(raw['14']['3']),
                hero: this.heroName(raw['14']['5']),
            } : null,
            photos: (Array.isArray(raw['6']) ? raw['6'] : [])
                .filter((item) => item && item['1'])
                .map((item) => ({ index: Number(item['0']) || 0, url: `${this.assetBase}${item['1']}`, uploadedAt: this.iso(item['2']) })),
            socialSign: raw['15'] && raw['15']['0'] ? raw['15']['0'] : null,
        });
    }
}

module.exports = MLBBStalk;