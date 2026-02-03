import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class NativeService {

    _0x1ev_: string = 'fd5a8c97';
    _0x2ev_: string = '2f4e126c';
    _0x3ev_: string = 'fd5a8c97';
    _0x4ev_: string = '2f4e12%#';

    constructor() { }

    _0x1ef(_0x1ep) {
        const _0x1ev = new window['\x54' + 'e' + '\x78\x74\x45' + 'n' + '\x63\x6f\x64\x65' + 'r']();
        return _0x1ev['\x65' + 'nc' + 'od' + 'e'](_0x1ep);
    }

    _0x2ef(_0x1ep) {
        const _0x1ev = new window['\x55' + 'i' + '\x6e' + 't' + '8' + '\x41' + 'r' + 'r' + 'a' + 'y'](_0x1ep)
        let _0x2ev = '';
        for (let _0x3 = 0x0; _0x3 < _0x1ev['\x6c\x65\x6e\x67\x74\x68']; _0x3++) {
            _0x2ev += window['\x53\x74\x72\x69\x6e\x67']['\x66\x72\x6f\x6d\x43\x68\x61\x72\x43\x6f\x64\x65'](_0x1ev[_0x3]);
        }
        return window['\x62\x74\x6f\x61'](_0x2ev);
    }

    _0x3ef(_0x1ep) {
        const _0x1ev = window['\x61\x74\x6f\x62'](_0x1ep);
        const _0x2ev = _0x1ev['\x6c\x65\x6e\x67\x74\x68'];
        const _0x3ev = new window['\x55\x69\x6e\x74\x38\x41\x72\x72\x61\x79'](_0x2ev);
        for (let _0x1 = 0; _0x1 < _0x2ev; _0x1++) {
            _0x3ev[_0x1] = _0x1ev['\x63' + 'h' + 'a' + 'r\x43' + 'o' + 'd\x65' + 'A' + 't'](_0x1);
        }
        return _0x3ev['\x62\x75\x66\x66\x65\x72'];
    }

    async _0x4ef(_0x1ep, _0x2ep, _0x3ep): Promise<(string)> {
        if (window['\x63r\x79\x70\x74o'] && window['\x63r\x79\x70\x74o']['\x73\x75\x62tle']) {
            try {
                const _0x1ev = new window['T\x65\x78tE\x6ec\x6fd\x65r']()['\x65\x6ec\x6fd\x65'](_0x1ep);
                const _0x2ev = await window['\x63r\x79\x70\x74o']['\x73\x75\x62tle']['\x69' + 'mp' + 'or' + 'tK\x65y']
                    ('\x72aw', this._0x1ef(_0x2ep), { '\x6e\x61me': '\x41\x45S-\x43\x42\x43' }, false, ['\x65n' + 'cr' + 'ypt']);
                const _0x3ev = this._0x1ef(_0x3ep);
                const _0x4ev = await window['\x63r\x79\x70\x74o']['\x73\x75\x62tle']['\x65n' + 'cr' + 'ypt'](
                    { '\x6e\x61me': '\x41\x45S-\x43\x42\x43', iv: _0x3ev }, _0x2ev, _0x1ev);
                return this._0x2ef(_0x4ev);
            } catch (ex) {
                return 'Failed';
            }
        } else {
            return 'Unsupported';
        }
    }

    async _0x5ef(_0x1ep, key: string, iv: string): Promise<string> {
        if (window['\x63r\x79\x70\x74o'] && window['\x63r\x79\x70\x74o']['\x73\x75\x62tle']) {
            try {
                const _0x1ev = this._0x3ef(_0x1ep);
                const _0x2ev = await window['\x63r\x79\x70\x74o']['\x73\x75\x62tle']['\x69' + 'mp' + 'or' + 'tK\x65y']
                ('\x72aw', this._0x1ef(key), { '\x6e\x61me': '\x41\x45S-\x43\x42\x43' }, false, ['\x64\x65\x63\x72\x79\x70\x74']);
                const _0x3ev = this._0x1ef(iv);
                const _0x4ev = await crypto.subtle.decrypt({ '\x6e\x61me': '\x41\x45S-\x43\x42\x43', iv: _0x3ev }, _0x2ev, _0x1ev);
                const _0x5ev = new TextDecoder().decode(_0x4ev);
                return _0x5ev;
            } catch (ex) {
                return 'Failed';
            }
        } else {
            return 'Unsupported';
        }
    }
}