#!/usr/bin/env node
/*
 * Tra sẵn ảnh THẬT cho 500 món và lưu vào js/dish-photos.js (chạy lại khi thêm món):
 *   node scripts/build-dish-photos.js
 *
 * Với mỗi món:
 *   1. Bài Wikipedia tiếng Việt trùng đúng tên món có ảnh chụp (không lấy SVG).
 *   2. Không có thì tìm trên Wikimedia Commons, chỉ nhận file có tên chứa NGUYÊN cụm tên món (giữ dấu).
 *   3. Không có thì ghi null: web hiện biểu tượng và mời người dùng góp ảnh tự chụp.
 * Gọi API lần lượt, có nghỉ giữa các lần để không bị Wikimedia chặn.
 */
const fs = require('fs');
const path = require('path');
const { DISHES } = require('../js/data.js');
const { fileMatches } = require('../js/wiki-images.js');

const UA = 'AnGiHopLy-dish-photos/1.0 (static site build script)';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getJSON(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    const data = await res.json().catch(() => null);
    if (res.ok && data && !data.error) return data;
    const wait = 2000 * (i + 1);
    console.warn(`  ! ${res.status} ${data && data.error ? data.error.code : ''}, thử lại sau ${wait} ms`);
    await sleep(wait);
  }
  throw new Error('API lỗi liên tục: ' + url);
}

function cleanName(s) { return String(s).replace(/\(.*?\)/g, '').replace(/\s+/g, ' ').trim(); }

async function wikiExact(names) {
  const out = {};
  for (let i = 0; i < names.length; i += 50) {
    const batch = names.slice(i, i + 50);
    const url = 'https://vi.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1' +
      '&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=480&pilicense=free&titles=' +
      encodeURIComponent(batch.join('|'));
    const q = (await getJSON(url)).query || {};
    const map = {}; batch.forEach(t => { map[t] = t; });
    for (const x of (q.normalized || []).concat(q.redirects || [])) for (const k in map) if (map[k] === x.from) map[k] = x.to;
    const pages = {};
    for (const p of q.pages || []) {
      if (p.missing || !p.thumbnail || !p.pageimage || /\.svg$/i.test(p.pageimage)) continue;
      pages[p.title] = { src: p.thumbnail.source, page: p.fullurl, file: 'File:' + p.pageimage, source: 'wikipedia' };
    }
    batch.forEach(t => { out[t] = pages[map[t]] || null; });
    await sleep(500);
  }
  return out;
}

async function commonsSearch(name) {
  const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2' +
    '&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' + encodeURIComponent(name + ' filetype:bitmap') +
    '&prop=imageinfo&iiprop=url&iiurlwidth=480';
  const pages = (((await getJSON(url)).query || {}).pages || [])
    .filter(p => p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl && fileMatches(p.title, name))
    .sort((a, b) => (a.index || 0) - (b.index || 0));
  const p = pages[0];
  return p ? { src: p.imageinfo[0].thumburl, page: p.imageinfo[0].descriptionurl, file: p.title, source: 'commons' } : null;
}

(async () => {
  const names = DISHES.map(d => cleanName(d.name)).map(n => n.charAt(0).toUpperCase() + n.slice(1));
  console.log('Tra Wikipedia cho', names.length, 'món…');
  const wiki = await wikiExact(names);
  const dishes = {};
  let found = 0;
  for (let i = 0; i < DISHES.length; i++) {
    const d = DISHES[i];
    let hit = wiki[names[i]];
    if (!hit) { hit = await commonsSearch(cleanName(d.name)); await sleep(700); }
    dishes[d.id] = hit;
    if (hit) found++;
    console.log(`${i + 1}/${DISHES.length} ${d.name}: ${hit ? hit.file : '—'}`);
  }
  const out = '/* Tạo tự động bởi scripts/build-dish-photos.js — ' + new Date().toISOString().slice(0, 10) +
    '. Ảnh từ Wikipedia / Wikimedia Commons (giấy phép tự do). null = chưa có ảnh đúng món. */\n' +
    '(function (root) {\n  var data = ' + JSON.stringify({ dishes }, null, 1) + ';\n' +
    "  if (typeof module !== 'undefined' && module.exports) module.exports = data;\n  else root.DishPhotos = data;\n})(this);\n";
  fs.writeFileSync(path.join(__dirname, '..', 'js', 'dish-photos.js'), out);
  console.log(`Xong: ${found}/${DISHES.length} món có ảnh thật. Đã ghi js/dish-photos.js`);
})().catch(e => { console.error(e); process.exit(1); });
