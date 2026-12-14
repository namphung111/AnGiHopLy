/*
 * Hàm thuần cho tính năng "Cộng đồng": chia sẻ công thức biến tấu.
 * Không đụng tới giao diện hay lưu trữ nên chạy được cả trên trình duyệt và Node (để test).
 */
(function (root) {
  var LIMITS = { title: 120, description: 2000, author: 60, ingredients: 40, steps: 30, line: 300 };

  function normalize(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }

  function cleanLine(s) {
    return String(s || '').replace(/\s+/g, ' ').trim().slice(0, LIMITS.line);
  }

  /*
   * Mỗi dòng một nguyên liệu. Chấp nhận các kiểu:
   *   "Thịt ba chỉ - 200 g", "Thịt ba chỉ: 200g", "Thịt ba chỉ 200 g", "2 quả trứng gà" (số đứng trước), "Muối" (không định lượng)
   * Trả về [[tên, số lượng, đơn vị]] (số lượng 0 nghĩa là "vừa đủ").
   */
  function parseIngredientLines(text) {
    return String(text || '').split(/\r?\n/)
      .map(function (l) { return cleanLine(l.replace(/^\s*(?:[-*•+]|\d+[.)])\s+/, '')); })
      .filter(Boolean)
      .slice(0, LIMITS.ingredients)
      .map(function (line) {
        var m = line.match(/^(.+?)\s*[-:–]\s*(\d+(?:[.,]\d+)?)\s*(.*)$/) ||
          line.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*([^\d\s][^\d]*)?$/);
        if (m) return [m[1].trim(), parseFloat(m[2].replace(',', '.')), (m[3] || '').trim()];
        var pre = line.match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|l|quả|củ|tép|nhánh|lát|miếng|con|cái|bó|chén|muỗng|thìa|cây|lá|bìa)\s+(.+)$/i);
        if (pre) return [pre[3].trim(), parseFloat(pre[1].replace(',', '.')), pre[2]];
        return [line, 0, ''];
      });
  }

  function parseSteps(text) {
    return String(text || '').split(/\r?\n/)
      .map(function (l) { return cleanLine(l.replace(/^\s*(?:bước\s*\d+\s*[:.)-]?|\d+\s*[.):-]|[-*•+])\s*/i, '')); })
      .filter(Boolean)
      .slice(0, LIMITS.steps);
  }

  function ingredientsToText(ing) {
    return (ing || []).map(function (i) {
      return i[1] ? i[0] + ' - ' + String(i[1]).replace('.', ',') + (i[2] ? ' ' + i[2] : '') : i[0];
    }).join('\n');
  }

  function stepsToText(steps) { return (steps || []).join('\n'); }

  /*
   * Gom dữ liệu form thành 1 công thức chuẩn hoá. Trả về { recipe, errors }.
   * input: { title, description, baseDishId, ingredientsText, stepsText, servings, time, kcal }
   */
  function buildRecipe(input, author) {
    input = input || {};
    var recipe = {
      title: cleanLine(input.title).slice(0, LIMITS.title),
      description: String(input.description || '').trim().slice(0, LIMITS.description),
      baseDishId: input.baseDishId || null,
      ingredients: parseIngredientLines(input.ingredientsText),
      steps: parseSteps(input.stepsText),
      servings: clampInt(input.servings, 1, 50, 2),
      time: clampInt(input.time, 0, 1440, null),
      kcal: clampInt(input.kcal, 0, 5000, null),
      authorName: cleanLine(author || '').slice(0, LIMITS.author)
    };
    var errors = [];
    if (recipe.title.length < 3) errors.push('Tên món cần ít nhất 3 ký tự.');
    if (!recipe.ingredients.length) errors.push('Hãy nhập ít nhất 1 nguyên liệu (mỗi dòng một nguyên liệu).');
    if (!recipe.steps.length) errors.push('Hãy nhập các bước nấu (mỗi dòng một bước).');
    if (!recipe.authorName) errors.push('Bạn cần đăng nhập để chia sẻ.');
    return { recipe: recipe, errors: errors };
  }

  function clampInt(v, min, max, fallback) {
    var n = parseInt(v, 10);
    if (isNaN(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  /*
   * So sánh công thức biến tấu với món gốc: nguyên liệu thêm mới / bỏ bớt.
   * base, variant: mảng [tên, sl, đv]
   */
  function diffIngredients(base, variant) {
    var b = (base || []).map(function (i) { return normalize(i[0]); });
    var v = (variant || []).map(function (i) { return normalize(i[0]); });
    return {
      added: (variant || []).filter(function (i) { return b.indexOf(normalize(i[0])) < 0; }).map(function (i) { return i[0]; }),
      removed: (base || []).filter(function (i) { return v.indexOf(normalize(i[0])) < 0; }).map(function (i) { return i[0]; })
    };
  }

  /*
   * Lọc danh sách công thức: q (tìm theo tên, mô tả, nguyên liệu, tác giả, không cần dấu),
   * baseDishId (chỉ biến tấu của 1 món), sort: 'new' | 'top'.
   */
  function filterRecipes(list, opts) {
    opts = opts || {};
    var q = normalize(opts.q);
    var out = (list || []).filter(function (r) {
      if (opts.baseDishId && r.baseDishId !== opts.baseDishId) return false;
      if (!q) return true;
      var hay = normalize([r.title, r.description, r.authorName, r.baseDishName || '']
        .concat((r.ingredients || []).map(function (i) { return i[0]; })).join(' '));
      return q.split(' ').every(function (w) { return hay.indexOf(w) >= 0; });
    });
    out.sort(function (a, b) {
      if (opts.sort === 'top' && (b.likes || 0) !== (a.likes || 0)) return (b.likes || 0) - (a.likes || 0);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });
    return out;
  }

  // Tìm món trong danh sách theo tên (không dấu), dùng cho ô "Biến tấu từ món"
  function searchDishes(dishes, q, limit) {
    var n = normalize(q);
    if (!n) return [];
    var words = n.split(' ');
    return dishes
      .map(function (d) {
        var name = normalize(d.name);
        if (!words.every(function (w) { return name.indexOf(w) >= 0; })) return null;
        return { d: d, score: (name.indexOf(n) === 0 ? 0 : 1) + name.length / 100 };
      })
      .filter(Boolean)
      .sort(function (a, b) { return a.score - b.score; })
      .slice(0, limit || 20)
      .map(function (x) { return x.d; });
  }

  function timeAgo(iso, now) {
    var t = new Date(iso).getTime();
    if (isNaN(t)) return '';
    var s = Math.max(0, Math.round(((now || Date.now()) - t) / 1000));
    if (s < 60) return 'vừa xong';
    if (s < 3600) return Math.floor(s / 60) + ' phút trước';
    if (s < 86400) return Math.floor(s / 3600) + ' giờ trước';
    if (s < 86400 * 30) return Math.floor(s / 86400) + ' ngày trước';
    var d = new Date(t);
    return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear();
  }

  var api = {
    LIMITS: LIMITS, normalize: normalize, parseIngredientLines: parseIngredientLines, parseSteps: parseSteps,
    ingredientsToText: ingredientsToText, stepsToText: stepsToText, buildRecipe: buildRecipe,
    diffIngredients: diffIngredients, filterRecipes: filterRecipes, searchDishes: searchDishes, timeAgo: timeAgo
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Community = api;
})(this);
