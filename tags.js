/* Reads title, artist, album, cover art and (where cheap) duration from audio files.
   Supports ID3v2.2–2.4 and ID3v1 (MP3/AAC), MP4/M4A atoms, FLAC Vorbis comments and WAV LIST/INFO.
   TagReader.read(blob) -> {title, artist, album, cover:{data:Uint8Array,mime}|null, duration} */
(function (g) {
  'use strict';
  const td = (enc, b, fatal) => new TextDecoder(enc, fatal ? { fatal: true } : undefined).decode(b);
  const trim0 = s => s.replace(/\u0000+$/g, '').trim();

  // Encoding 0 is "ISO-8859-1", but many Chinese files put Big5 or GBK bytes there.
  function legacy(b) {
    let hi = false;
    for (let i = 0; i < b.length; i++) if (b[i] > 127) { hi = true; break; }
    if (!hi) return td('latin1', b);
    for (const e of ['utf-8', 'big5', 'gbk']) { try { return td(e, b, true); } catch (e2) { /* next */ } }
    return td('latin1', b);
  }
  function utf16(b) {
    if (b[0] === 0xfe && b[1] === 0xff) return td('utf-16be', b.subarray(2));
    if (b[0] === 0xff && b[1] === 0xfe) return td('utf-16le', b.subarray(2));
    return td('utf-16le', b);
  }
  function decodeText(enc, b) {
    if (enc === 1) return utf16(b);
    if (enc === 2) return td('utf-16be', b);
    if (enc === 3) return td('utf-8', b);
    return legacy(b);
  }
  // Index of the string terminator for a text encoding, or -1.
  function term(b, from, enc) {
    if (enc === 1 || enc === 2) {
      for (let i = from; i + 1 < b.length; i += 2) if (b[i] === 0 && b[i + 1] === 0) return i;
      return -1;
    }
    for (let i = from; i < b.length; i++) if (b[i] === 0) return i;
    return -1;
  }
  const be32 = (b, o) => ((b[o] << 24) >>> 0) + (b[o + 1] << 16) + (b[o + 2] << 8) + b[o + 3];
  const le32 = (b, o) => (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
  const syncsafe = (b, o) => (b[o] << 21) | (b[o + 1] << 14) | (b[o + 2] << 7) | b[o + 3];
  const ascii = (b, o, n) => String.fromCharCode.apply(null, b.subarray(o, o + n));
  function deunsync(b) {
    const out = new Uint8Array(b.length); let j = 0;
    for (let i = 0; i < b.length; i++) { out[j++] = b[i]; if (b[i] === 0xff && b[i + 1] === 0x00) i++; }
    return out.subarray(0, j);
  }
  function sniffMime(d) {
    if (d[0] === 0x89 && d[1] === 0x50) return 'image/png';
    if (d[0] === 0xff && d[1] === 0xd8) return 'image/jpeg';
    if (d[0] === 0x47 && d[1] === 0x49) return 'image/gif';
    if (ascii(d, 8, 4) === 'WEBP') return 'image/webp';
    return 'image/jpeg';
  }

  async function bytes(blob, off, len) {
    const end = Math.min(blob.size, off + len);
    if (end <= off) return new Uint8Array(0);
    return new Uint8Array(await blob.slice(off, end).arrayBuffer());
  }

  /* ---------- ID3v2 ---------- */
  function parseId3(t, out) {
    const ver = t[3], flags = t[5];
    let data = t.subarray(10);
    if ((flags & 0x80) && ver < 4) data = deunsync(data);
    let p = 0;
    if (flags & 0x40) p = ver === 4 ? syncsafe(data, 0) : be32(data, 0) + 4;
    const idLen = ver === 2 ? 3 : 4, hdr = ver === 2 ? 6 : 10;
    while (p + hdr <= data.length) {
      const id = ascii(data, p, idLen);
      if (!/^[A-Z0-9]+$/.test(id)) break;
      let size;
      if (ver === 2) size = (data[p + 3] << 16) | (data[p + 4] << 8) | data[p + 5];
      else if (ver === 4) size = syncsafe(data, p + 4);
      else size = be32(data, p + 4);
      const f2 = ver === 2 ? 0 : data[p + 9];
      let f = data.subarray(p + hdr, p + hdr + size);
      p += hdr + size;
      if (size <= 0) continue;
      if (ver === 4) {
        if (f2 & 0x01) f = f.subarray(4);
        if (f2 & 0x02) f = deunsync(f);
      }
      if (ver !== 2 && (f2 & 0x0c)) continue; // compressed or encrypted: skip
      const key = { TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TALB: 'album', TAL: 'album', TPE2: 'albumArtist', TP2: 'albumArtist' }[id];
      if (key) {
        if (!out[key]) out[key] = trim0(decodeText(f[0], f.subarray(1))).split('\u0000').filter(Boolean).join(', ');
      } else if ((id === 'APIC' || id === 'PIC') && f.length > 4) {
        const enc = f[0]; let q = 1, mime;
        if (id === 'PIC') { mime = ascii(f, 1, 3).toLowerCase() === 'png' ? 'image/png' : 'image/jpeg'; q = 4; }
        else { const e = term(f, 1, 0); if (e < 0) continue; mime = ascii(f, 1, e - 1); q = e + 1; }
        const type = f[q]; q++;
        const e2 = term(f, q, enc); if (e2 < 0) continue;
        q = e2 + (enc === 1 || enc === 2 ? 2 : 1);
        const d = f.subarray(q);
        if (d.length && (!out.cover || type === 3)) out.cover = { data: d.slice(), mime: /image\//.test(mime) ? mime : sniffMime(d) };
      }
    }
  }

  function parseId3v1(t, out) {
    if (ascii(t, 0, 3) !== 'TAG') return;
    const s = (o, n) => trim0(legacy(t.subarray(o, o + n)).replace(/\u0000.*$/, '')).trim();
    out.title = out.title || s(3, 30);
    out.artist = out.artist || s(33, 30);
    out.album = out.album || s(63, 30);
  }

  /* ---------- MP4 / M4A ---------- */
  function boxes(b, from, to, fn) {
    let p = from;
    while (p + 8 <= to) {
      let size = be32(b, p), h = 8; const type = ascii(b, p + 4, 4);
      if (size === 1) { size = be32(b, p + 8) * 4294967296 + be32(b, p + 12); h = 16; }
      else if (size === 0) size = to - p;
      if (size < h) break;
      if (fn(type, p + h, Math.min(p + size, to)) === false) break;
      p += size;
    }
  }
  async function readMp4(blob, out) {
    // Walk top-level boxes by reading only their headers, then read moov whole.
    let p = 0, moov = null;
    while (p + 8 <= blob.size) {
      const h = await bytes(blob, p, 16);
      let size = be32(h, 0), hl = 8; const type = ascii(h, 4, 4);
      if (size === 1) { size = be32(h, 8) * 4294967296 + be32(h, 12); hl = 16; }
      else if (size === 0) size = blob.size - p;
      if (size < hl) break;
      if (type === 'moov') { moov = await bytes(blob, p + hl, Math.min(size - hl, 64 * 1024 * 1024)); break; }
      p += size;
    }
    if (!moov) return;
    const map = { '\u00a9nam': 'title', '\u00a9ART': 'artist', '\u00a9alb': 'album', aART: 'albumArtist' };
    const walk = (s, e) => boxes(moov, s, e, (type, a, z) => {
      if (type === 'mvhd') {
        const v = moov[a];
        const ts = v === 1 ? be32(moov, a + 20) : be32(moov, a + 12);
        const du = v === 1 ? be32(moov, a + 24) * 4294967296 + be32(moov, a + 28) : be32(moov, a + 16);
        if (ts) out.duration = du / ts;
      } else if (type === 'udta' || type === 'ilst') walk(a, z);
      else if (type === 'meta') {
        // Usually a full box (4 bytes version/flags); some files omit them.
        const off = ascii(moov, a + 4, 4) === 'hdlr' ? 0 : 4;
        walk(a + off, z);
      } else if (map[type] || type === 'covr') {
        boxes(moov, a, z, (dt, da, dz) => {
          if (dt !== 'data') return;
          const kind = be32(moov, da) & 0xffffff, payload = moov.subarray(da + 8, dz);
          if (type === 'covr') {
            if (!out.cover && payload.length) out.cover = { data: payload.slice(), mime: kind === 14 ? 'image/png' : sniffMime(payload) };
          } else if (!out[map[type]]) out[map[type]] = trim0(td('utf-8', payload));
          return false;
        });
      }
    });
    walk(0, moov.length);
  }

  /* ---------- FLAC ---------- */
  async function readFlac(blob, out) {
    let p = 4;
    for (let n = 0; n < 64 && p + 4 <= blob.size; n++) {
      const h = await bytes(blob, p, 4);
      const last = h[0] & 0x80, type = h[0] & 0x7f, len = (h[1] << 16) | (h[2] << 8) | h[3];
      const start = p + 4; p = start + len;
      if (type === 0) {
        const b = await bytes(blob, start, 18);
        const rate = (b[10] << 12) | (b[11] << 4) | (b[12] >> 4);
        const total = (b[13] & 0x0f) * 4294967296 + be32(b, 14);
        if (rate && total) out.duration = total / rate;
      } else if (type === 4) {
        const b = await bytes(blob, start, len);
        let q = 4 + le32(b, 0); const count = le32(b, q); q += 4;
        for (let i = 0; i < count && q + 4 <= b.length; i++) {
          const l = le32(b, q); q += 4;
          const s = td('utf-8', b.subarray(q, q + l)); q += l;
          const k = s.slice(0, s.indexOf('=')).toUpperCase(), v = s.slice(s.indexOf('=') + 1).trim();
          const key = { TITLE: 'title', ARTIST: 'artist', ALBUM: 'album', ALBUMARTIST: 'albumArtist' }[k];
          if (key && v) out[key] = out[key] ? out[key] + ', ' + v : v;
        }
      } else if (type === 6 && !out.cover && len < 32 * 1024 * 1024) {
        const b = await bytes(blob, start, len);
        let q = 4; const ml = be32(b, q); q += 4;
        const mime = ascii(b, q, ml); q += ml;
        const dl = be32(b, q); q += 4 + dl + 16;
        const size = be32(b, q); q += 4;
        const d = b.slice(q, q + size);
        if (d.length) out.cover = { data: d, mime: /image\//.test(mime) ? mime : sniffMime(d) };
      }
      if (last) break;
    }
  }

  /* ---------- WAV ---------- */
  async function readWav(blob, out) {
    let p = 12;
    for (let n = 0; n < 64 && p + 8 <= blob.size; n++) {
      const h = await bytes(blob, p, 12);
      const id = ascii(h, 0, 4), len = le32(h, 4);
      if (id === 'LIST' && ascii(h, 8, 4) === 'INFO' && len < 1024 * 1024) {
        const b = await bytes(blob, p + 12, len - 4);
        let q = 0;
        while (q + 8 <= b.length) {
          const sid = ascii(b, q, 4), sl = le32(b, q + 4);
          const v = trim0(legacy(b.subarray(q + 8, q + 8 + sl)));
          const key = { INAM: 'title', IART: 'artist', IPRD: 'album' }[sid];
          if (key && v && !out[key]) out[key] = v;
          q += 8 + sl + (sl & 1);
        }
      } else if ((id === 'id3 ' || id === 'ID3 ') && len < 16 * 1024 * 1024) {
        const b = await bytes(blob, p + 8, len);
        if (ascii(b, 0, 3) === 'ID3') parseId3(b, out);
      }
      p += 8 + len + (len & 1);
    }
  }

  async function read(blob) {
    const out = { title: '', artist: '', album: '', albumArtist: '', cover: null, duration: 0 };
    try {
      const head = await bytes(blob, 0, 64);
      const sig4 = ascii(head, 0, 4);
      if (ascii(head, 0, 3) === 'ID3') {
        const size = syncsafe(head, 6) + 10 + ((head[5] & 0x10) ? 10 : 0);
        parseId3(await bytes(blob, 0, size), out);
        // FLAC files sometimes carry an ID3 tag in front.
        const after = await bytes(blob, size, 4);
        if (ascii(after, 0, 4) === 'fLaC') await readFlac(blob.slice(size), out);
      } else if (sig4 === 'fLaC') await readFlac(blob, out);
      else if (sig4 === 'RIFF' && ascii(head, 8, 4) === 'WAVE') await readWav(blob, out);
      else if (ascii(head, 4, 4) === 'ftyp') await readMp4(blob, out);
      if (!out.title || !out.artist) {
        if (blob.size > 128) parseId3v1(await bytes(blob, blob.size - 128, 128), out);
      }
    } catch (e) { /* a damaged tag shouldn't stop the import */ }
    if (!out.artist && out.albumArtist) out.artist = out.albumArtist;
    return out;
  }

  g.TagReader = { read };
})(typeof self !== 'undefined' ? self : globalThis);
