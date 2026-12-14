/*
 * Ảnh thật cho món ăn và nguyên liệu / gia vị, lấy từ Wikipedia tiếng Việt (ảnh trên Wikimedia Commons,
 * giấy phép tự do). Chạy trên trình duyệt người dùng, không cần khoá API.
 *
 * Thứ tự tìm ảnh cho 1 món (chỉ dùng ảnh chụp món ăn, không dùng ảnh nguyên liệu thay thế):
 *   1. Bài Wikipedia trùng tên món (VD: "Phở", "Bánh xèo", "Bún chả")            => ảnh đúng món
 *   2. Ảnh trên Wikimedia Commons có tên/mô tả chứa đủ các từ trong tên món
 *      (VD: tìm "Su su xào tỏi" ra ảnh đĩa su su xào tỏi)                         => ảnh đúng món
 *   3. Bỏ dần từ cuối tên, tối thiểu 2 từ (VD: "Canh chua cá lóc" -> "Canh chua") => ảnh món cùng loại
 *   Không tìm được thì để biểu tượng và mời người dùng góp ảnh tự chụp.
 * Ảnh do người dùng tự chụp và tải lên (kho ảnh) luôn được ưu tiên hơn ảnh Wikipedia.
 *
 * Kết quả được lưu đệm trong localStorage 14 ngày để không gọi lại API.
 */
(function (root) {
  var API = {
    vi: 'https://vi.wikipedia.org/w/api.php',
    en: 'https://en.wikipedia.org/w/api.php',
    commons: 'https://commons.wikimedia.org/w/api.php'
  };
  var CACHE_KEY = 'aghl_wiki_images_v2';
  var TTL = 14 * 24 * 3600 * 1000;
  var BATCH = 50;

  // Từ quá chung chung, không dùng làm tên tìm ảnh (tránh ra ảnh con gà sống cho "Gà")
  var TOO_GENERIC = ['ga', 'bo', 'ca', 'tom', 'thit', 'rau', 'canh', 'banh', 'com', 'bun', 'mi', 'xoi', 'chao', 'lau',
    'muoi', 'duong', 'nuoc', 'dau an', 'ot', 'toi', 'hanh', 'thit lon', 'thit heo'];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }
  function cleanName(s) {
    return String(s || '').replace(/\(.*?\)/g, '').replace(/&/g, 'và').replace(/\s+/g, ' ').trim();
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  var cache = (function () {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
      if (!c.t || Date.now() - c.t > TTL) return { t: Date.now(), vi: {}, en: {}, commons: {} };
      return c;
    } catch (e) { return { t: Date.now(), vi: {}, en: {}, commons: {} }; }
  })();
  function saveCache() { try { localStorage.setItem(CACHE_KEY, JSON.stringify(cache)); } catch (e) { /* đầy bộ nhớ thì thôi */ } }

  // Danh sách tên bài Wikipedia nên thử cho 1 món, kèm mức độ khớp
  // ingredientNames: tên mọi nguyên liệu (đã chuẩn hoá) để không coi "Cá chép" (con cá) là "món tương tự" của "Cá chép om dưa"
  function dishCandidates(dish, pantryWords, ingredientNames) {
    var out = [];
    var name = cleanName(dish.name);
    out.push({ title: cap(name), lang: 'vi', match: 'exact' });
    var words = name.split(' ');
    for (var n = words.length - 1; n >= 2; n--) {
      var t = words.slice(0, n).join(' ');
      if (TOO_GENERIC.indexOf(norm(t)) < 0 && !(ingredientNames && ingredientNames[norm(t)])) {
        out.push({ title: cap(t), lang: 'vi', match: 'similar' });
        if (n >= 3) out.push({ title: t, lang: 'commons', match: 'similar' });
      }
    }
    out.splice(1, 0, { title: cap(name), lang: 'en', match: 'exact' }, { title: name, lang: 'commons', match: 'exact' });
    return out;
  }

  function ingredientCandidates(name) {
    var n = cleanName(name);
    var out = [{ title: cap(n), lang: 'vi', match: 'exact' }];
    var words = n.split(' ');
    if (words.length > 2) out.push({ title: cap(words.slice(0, 2).join(' ')), lang: 'vi', match: 'similar' });
    return out;
  }

  // ---- Gọi API theo lô, gộp nhiều yêu cầu trong cùng 1 nhịp ----
  var pending = { vi: {}, en: {}, commons: {} }, waiters = [], timer = null;

  function lookup(lang, titles) {
    var need = titles.filter(function (t) { return !(t in cache[lang]); });
    if (!need.length) return Promise.resolve();
    return new Promise(function (resolve) {
      need.forEach(function (t) { pending[lang][t] = 1; });
      waiters.push(resolve);
      if (!timer) timer = setTimeout(flush, 60);
    });
  }

  function flush() {
    timer = null;
    var ws = waiters; waiters = [];
    var jobs = [];
    Object.keys(pending.commons).forEach(function (q) { jobs.push(searchCommons(q)); });
    pending.commons = {};
    ['vi', 'en'].forEach(function (lang) {
      var titles = Object.keys(pending[lang]); pending[lang] = {};
      for (var i = 0; i < titles.length; i += BATCH) jobs.push(fetchBatch(lang, titles.slice(i, i + BATCH)));
    });
    Promise.all(jobs).then(function () { saveCache(); ws.forEach(function (r) { r(); }); });
  }

  function fetchBatch(lang, titles) {
    var url = API[lang] + '?action=query&format=json&formatversion=2&origin=*&redirects=1' +
      '&prop=pageimages|info&inprop=url&piprop=thumbnail|name&pithumbsize=480&pilicense=free' +
      '&titles=' + encodeURIComponent(titles.join('|'));
    return fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      var q = data.query || {};
      var map = {}; // tên gốc -> tên sau chuẩn hoá/chuyển hướng
      titles.forEach(function (t) { map[t] = t; });
      (q.normalized || []).forEach(function (x) { Object.keys(map).forEach(function (k) { if (map[k] === x.from) map[k] = x.to; }); });
      (q.redirects || []).forEach(function (x) { Object.keys(map).forEach(function (k) { if (map[k] === x.from) map[k] = x.to; }); });
      var pages = {};
      (q.pages || []).forEach(function (p) {
        if (p.missing || !p.thumbnail || !p.pageimage) return;
        // Bỏ ảnh minh hoạ không phải ảnh chụp (bản đồ, logo, hình vẽ SVG)
        if (/\.svg$/i.test(p.pageimage)) return;
        pages[p.title] = { src: p.thumbnail.source, page: p.fullurl, file: p.pageimage, title: p.title, lang: lang };
      });
      titles.forEach(function (t) { cache[lang][t] = pages[map[t]] || null; });
    }).catch(function () { /* mất mạng: không lưu, lần sau thử lại */ });
  }

  // Tên file Commons phải chứa nguyên cụm tên món, GIỮ dấu (bỏ dấu thì "chưa" sẽ khớp nhầm "chua")
  function fileMatches(fileTitle, q) {
    var f = String(fileTitle || '').replace(/^File:/i, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_\-]+/g, ' ')
      .normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
    return f.indexOf(String(q).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()) >= 0;
  }

  // Commons chặn khi gọi dồn dập ("too many requests"), nên tìm lần lượt từng món, cách nhau 400 ms
  var commonsQueue = Promise.resolve();
  function searchCommons(q) {
    commonsQueue = commonsQueue.then(function () { return searchCommonsNow(q); })
      .then(function () { return new Promise(function (r) { setTimeout(r, 400); }); });
    return commonsQueue;
  }

  function searchCommonsNow(q) {
    var url = API.commons + '?action=query&format=json&formatversion=2&origin=*' +
      '&generator=search&gsrnamespace=6&gsrlimit=20&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') +
      '&prop=imageinfo&iiprop=url&iiurlwidth=480';
    return fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      if (data.error) return; // bị giới hạn: không lưu, lần sau thử lại
      var pages = ((data.query || {}).pages || []).filter(function (p) {
        return p.imageinfo && p.imageinfo[0] && p.imageinfo[0].thumburl && fileMatches(p.title, q);
      })
        .sort(function (a, b) { return (a.index || 0) - (b.index || 0); });
      var p = pages[0];
      cache.commons[q] = p ? { src: p.imageinfo[0].thumburl, page: p.imageinfo[0].descriptionurl, file: p.title, title: q, lang: 'commons' } : null;
    }).catch(function () { /* mất mạng: thử lại lần sau */ });
  }

  // Ảnh đã tra sẵn và kiểm tra cho 500 món (js/dish-photos.js, tạo bằng scripts/build-dish-photos.js)
  var STATIC = root.DishPhotos || (typeof module !== 'undefined' && module.exports ? safeRequire('./dish-photos.js') : null) || {};
  function safeRequire(m) { try { return require(m); } catch (e) { return null; } }

  function firstHit(cands) {
    for (var i = 0; i < cands.length; i++) {
      var hit = cache[cands[i].lang][cands[i].title];
      if (hit) return Object.assign({ match: cands[i].match, ingredient: cands[i].ingredient }, hit);
    }
    return null;
  }

  function resolve(cands) {
    var byLang = { vi: [], en: [], commons: [] };
    cands.forEach(function (c) { byLang[c.lang].push(c.title); });
    return Promise.all([lookup('vi', byLang.vi), lookup('en', byLang.en), lookup('commons', byLang.commons)]).then(function () { return firstHit(cands); });
  }

  var api = {
    dishCandidates: dishCandidates,
    ingredientCandidates: ingredientCandidates,
    // Trả về ngay nếu đã có trong bộ đệm (đồng bộ), undefined nếu chưa tra
    cachedDish: function (dish, pantry, ingNames) {
      var cands = dishCandidates(dish, pantry, ingNames);
      var known = cands.every(function (c) { return c.title in cache[c.lang]; });
      return known ? firstHit(cands) : undefined;
    },
    dish: function (dish, pantry, ingNames) {
      var st = STATIC.dishes && STATIC.dishes[dish.id];
      if (st) return Promise.resolve(Object.assign({ lang: 'commons', match: 'exact', title: dish.name }, st));
      if (STATIC.dishes && dish.id in STATIC.dishes) return Promise.resolve(null); // đã tra, không có ảnh đúng món
      return resolve(dishCandidates(dish, pantry, ingNames));
    },
    fileMatches: fileMatches,
    ingredient: function (name) { return resolve(ingredientCandidates(name)); },
    cachedIngredient: function (name) {
      var cands = ingredientCandidates(name);
      var known = cands.every(function (c) { return c.title in cache[c.lang]; });
      return known ? firstHit(cands) : undefined;
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.WikiImages = api;
})(this);
