// Muse占いの結果リンク（# の後ろ）を読む。ブラウザでは window.MuseUranai、node では require で使う。
(function (root) {
  const ANIMALS = ['ねこ', 'いぬ', 'うさぎ', 'カラス', 'フクロウ', 'キツネ', 'タヌキ', 'クマ',
    'ペンギン', 'ハムスター', 'リス', 'カワウソ', 'イルカ', 'クジラ', 'カメ', 'ハリネズミ',
    'ナマケモノ', 'ライオン', 'オオカミ', 'パンダ', 'アルパカ', 'インコ', 'ハチ', 'カピバラ'];
  const TYPES = ['湯たんぽ型', '夜なべのこびと型', '目覚まし時計型', 'カーナビ型',
    '縁側型', '日なたぼっこ型', '灯台型', '旅人型'];

  function cut(s, max) {
    return [...s].slice(0, max).join('');
  }

  function decode(s) {
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  function parse(input) {
    const errors = [];
    const warnings = [];
    let s = String(input || '');
    const hashAt = s.indexOf('#');
    if (hashAt >= 0) s = s.slice(hashAt + 1);
    // Muse が全角で書いても読めるようにする
    s = s.trim().replace(/＆/g, '&').replace(/＝/g, '=');

    const kv = {};
    for (const part of s.split('&')) {
      const eq = part.indexOf('=');
      if (eq <= 0) continue;
      kv[part.slice(0, eq).trim()] = decode(part.slice(eq + 1)).trim();
    }

    function score(key, label) {
      const v = kv[key];
      if (!/^\d$/.test(v || '')) { errors.push(`${label}の点数がありません`); return null; }
      const n = Number(v);
      if (n < 1 || n > 4) {
        warnings.push(`${label}の点数 ${n} を1〜4に寄せました`);
        return Math.min(4, Math.max(1, n));
      }
      return n;
    }

    // s は共通の3本を3桁まとめて書く形なので、1桁ずつに分けて同じ検査を通す
    const commonNames = ['世話焼き度', 'まっすぐ度', '自走度'];
    const common = [];
    if (/^\d{3}$/.test(kv.s || '')) {
      kv.s.split('').forEach((d, i) => { kv['_s' + i] = d; common.push(score('_s' + i, commonNames[i])); });
    } else {
      errors.push('共通の3本（s）の点数がありません');
    }

    const custom = [1, 2, 3].map((i) => {
      const name = cut(kv['x' + i] || '', 8) || `軸${i + 3}`;
      return { name, value: score('p' + i, name) };
    });

    if (errors.length) return { ok: false, errors, warnings };

    const axes = [];
    for (let i = 0; i < 3; i++) {
      axes.push({ name: commonNames[i], value: common[i] });
      axes.push(custom[i]);
    }

    // 点数 3 以上＝その軸の2問以上で該当（世話焼き度はAの数＋1、ほか2本はBの数＋1）
    const care = common[0] >= 3;
    const straight = common[1] >= 3;
    const self = common[2] >= 3;
    const typeNo = (care ? 0 : 4) + (straight ? 2 : 0) + (self ? 1 : 0) + 1;
    if (kv.t && Number(kv.t) !== typeNo) {
      warnings.push(`タイプ番号 ${kv.t} は点数と合わないので、点数から ${typeNo} にしました`);
    }

    const aNo = Number(kv.a);
    let animal = null;
    if (Number.isInteger(aNo) && aNo >= 1 && aNo <= ANIMALS.length) {
      animal = { no: aNo, name: ANIMALS[aNo - 1] };
    } else {
      warnings.push('動物の番号が一覧にありません');
    }

    return {
      ok: true,
      animal,
      axes,
      type: {
        no: typeNo,
        name: TYPES[typeNo - 1],
        traits: [care ? '世話焼き' : '見守り', straight ? 'まっすぐ' : '包む', self ? '自走' : '委ねる'],
      },
      nickname: cut(kv.n || '', 12),
      relation: cut(kv.r || '', 12),
      message: cut(kv.m || '', 30),
      warnings,
      errors,
    };
  }

  const api = { parse, ANIMALS, TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MuseUranai = api;
})(typeof window !== 'undefined' ? window : globalThis);
