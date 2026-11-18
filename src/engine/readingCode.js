(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.SorenReadingCode = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var PREFIX = 'SAJU1-';
  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  var B64_REV = {};
  for (var i = 0; i < B64_CHARS.length; i++) {
    B64_REV[B64_CHARS.charAt(i)] = i;
  }

  function utf8ToBytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
        var c2 = str.charCodeAt(i + 1);
        if (c2 >= 0xdc00 && c2 <= 0xdfff) {
          c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
          i++;
        }
      }
      if (c < 0x80) {
        bytes.push(c);
      } else if (c < 0x800) {
        bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      } else if (c < 0x10000) {
        bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
      } else {
        bytes.push(
          0xf0 | (c >> 18),
          0x80 | ((c >> 12) & 0x3f),
          0x80 | ((c >> 6) & 0x3f),
          0x80 | (c & 0x3f)
        );
      }
    }
    return bytes;
  }

  function bytesToUtf8(bytes) {
    var out = '';
    var i = 0;
    while (i < bytes.length) {
      var b0 = bytes[i++];
      if (b0 < 0x80) {
        out += String.fromCharCode(b0);
      } else if ((b0 & 0xe0) === 0xc0) {
        var b1 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b0 & 0x1f) << 6) | b1);
      } else if ((b0 & 0xf0) === 0xe0) {
        var c1 = bytes[i++] & 0x3f;
        var c2 = bytes[i++] & 0x3f;
        out += String.fromCharCode(((b0 & 0x0f) << 12) | (c1 << 6) | c2);
      } else {
        var d1 = bytes[i++] & 0x3f;
        var d2 = bytes[i++] & 0x3f;
        var d3 = bytes[i++] & 0x3f;
        var cp = ((b0 & 0x07) << 18) | (d1 << 12) | (d2 << 6) | d3;
        cp -= 0x10000;
        out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
      }
    }
    return out;
  }

  function base64UrlEncode(bytes) {
    var out = '';
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i];
      var hasB = i + 1 < bytes.length;
      var hasC = i + 2 < bytes.length;
      var b = hasB ? bytes[i + 1] : 0;
      var c = hasC ? bytes[i + 2] : 0;
      var triple = (a << 16) | (b << 8) | c;
      out += B64_CHARS.charAt((triple >> 18) & 0x3f);
      out += B64_CHARS.charAt((triple >> 12) & 0x3f);
      if (hasB) out += B64_CHARS.charAt((triple >> 6) & 0x3f);
      if (hasC) out += B64_CHARS.charAt(triple & 0x3f);
    }
    return out;
  }

  function base64UrlDecode(str) {
    var clean = String(str || '').replace(/=+$/, '');
    var bytes = [];
    for (var i = 0; i < clean.length; i += 4) {
      var c0 = B64_REV[clean.charAt(i)];
      var c1 = B64_REV[clean.charAt(i + 1)];
      var c2 = i + 2 < clean.length ? B64_REV[clean.charAt(i + 2)] : null;
      var c3 = i + 3 < clean.length ? B64_REV[clean.charAt(i + 3)] : null;
      if (c0 === undefined || c1 === undefined) throw new Error('Invalid Base64URL character');
      bytes.push((c0 << 2) | (c1 >> 4));
      if (c2 !== null && c2 !== undefined) {
        bytes.push(((c1 & 0x0f) << 4) | (c2 >> 2));
      }
      if (c3 !== null && c3 !== undefined) {
        bytes.push(((c2 & 0x03) << 6) | c3);
      }
    }
    return bytes;
  }

  function encode(payload) {
    var json = JSON.stringify(payload);
    var bytes = utf8ToBytes(json);
    return PREFIX + base64UrlEncode(bytes);
  }

  function decode(code) {
    if (!code || typeof code !== 'string') return null;
    var trimmed = code.trim();
    if (trimmed.indexOf(PREFIX) === 0) {
      trimmed = trimmed.slice(PREFIX.length);
    } else if (trimmed.charAt(0) === '{') {
      try { return JSON.parse(trimmed); } catch (e) { return null; }
    } else {
      return null;
    }
    try {
      var bytes = base64UrlDecode(trimmed);
      var json = bytesToUtf8(bytes);
      return JSON.parse(json);
    } catch (e) {
      return null;
    }
  }

  function summarize(payload) {
    if (!payload || typeof payload !== 'object') return 'Empty or unrecognized reading code';
    if (payload.type === 'relocation') {
      return 'City Comparison: ' + (payload.originName || payload.originCityId || 'Origin') +
        ' -> ' + (payload.cityAName || payload.cityAId || 'City A') +
        ' vs. ' + (payload.cityBName || payload.cityBId || 'City B') +
        ' (' + (payload.targetYear || 2026) + ')';
    }
    if (payload.type === 'synastry') {
      var aDate = payload.personA && payload.personA.year ? payload.personA.year + '-' + payload.personA.month + '-' + payload.personA.day : 'Person A';
      var bDate = payload.personB && payload.personB.year ? payload.personB.year + '-' + payload.personB.month + '-' + payload.personB.day : 'Person B';
      return 'Dual-Chart Synastry: ' + aDate + ' & ' + bDate;
    }
    if (payload.type === 'iching') {
      return 'I Ching 3-Coin Cast: Hexagram #' + (payload.baseNumber || '?') +
        (payload.changedNumber ? ' -> #' + payload.changedNumber : ' (Static)');
    }
    if (payload.type === 'meihua') {
      return 'Meihua & Omikuji Cast (' + (payload.numbers ? payload.numbers.join(', ') : '') + '): Hexagram #' + (payload.baseNumber || '?');
    }
    var b = payload.birth || payload;
    if (b && b.year) {
      return 'Saju Birth Chart: ' + b.year + '-' + b.month + '-' + b.day +
        (b.unknownTime ? ' (Time Unknown)' : ' ' + (b.hour !== undefined ? b.hour : '') + ':' + (b.minute !== undefined ? String(b.minute).padStart ? String(b.minute).padStart(2, '0') : ('0' + b.minute).slice(-2) : '00')) +
        (b.cityName ? ' · ' + b.cityName : '');
    }
    return 'Attached Reading Context';
  }

  return {
    PREFIX: PREFIX,
    encode: encode,
    decode: decode,
    summarize: summarize
  };
});
