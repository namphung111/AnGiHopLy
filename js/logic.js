/*
 * Logic gợi ý món ăn: tính calo, lên thực đơn giảm cân, lên lịch mâm cơm theo ngân sách,
 * gợi ý món từ nguyên liệu sẵn có. Chạy được cả trên trình duyệt và Node (để test).
 */
(function (root) {
  var Data = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.FoodData;
  var DISHES = Data.DISHES;

  function normalize(s) {
    return String(s || '').toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }

  function byCat(cat, onlyHealthy) {
    return DISHES.filter(function (d) { return d.cat === cat && (!onlyHealthy || d.healthy); });
  }

  function findDish(id) {
    for (var i = 0; i < DISHES.length; i++) if (DISHES[i].id === id) return DISHES[i];
    return null;
  }

  function pick(arr, rng) { return arr[Math.floor((rng || Math.random)() * arr.length)]; }

  // ---------------- Calo ----------------
  var ACTIVITY = {
    sedentary: { f: 1.2, label: 'Ít vận động (ngồi văn phòng)' },
    light: { f: 1.375, label: 'Vận động nhẹ (1–3 buổi/tuần)' },
    moderate: { f: 1.55, label: 'Vận động vừa (3–5 buổi/tuần)' },
    active: { f: 1.725, label: 'Vận động nhiều (6–7 buổi/tuần)' }
  };

  // Công thức Mifflin-St Jeor
  function calcBMR(p) {
    var base = 10 * p.weight + 6.25 * p.height - 5 * p.age;
    return Math.round(p.sex === 'female' ? base - 161 : base + 5);
  }

  function calcTDEE(p) {
    var a = ACTIVITY[p.activity] || ACTIVITY.sedentary;
    return Math.round(calcBMR(p) * a.f);
  }

  // deficit: số kcal thâm hụt mỗi ngày (300/500/750). Không để xuống dưới mức an toàn.
  function calcTarget(p) {
    var tdee = calcTDEE(p);
    var minSafe = p.sex === 'female' ? 1200 : 1500;
    var target = Math.max(tdee - (p.deficit || 500), minSafe);
    var realDeficit = tdee - target;
    return {
      bmr: calcBMR(p), tdee: tdee, target: target, deficit: realDeficit,
      // 1 kg mỡ ≈ 7700 kcal
      kgPerWeek: Math.round(realDeficit * 7 / 7700 * 100) / 100,
      clamped: target === minSafe && tdee - (p.deficit || 500) < minSafe
    };
  }

  // ---------------- Thực đơn giảm cân 1 ngày ----------------
  function sum(dishes, key) { return dishes.reduce(function (s, d) { return s + d[key]; }, 0); }

  function bestCombos(combos, target, n) {
    return combos
      .map(function (c) { return { dishes: c, kcal: sum(c, 'kcal'), diff: Math.abs(sum(c, 'kcal') - target) }; })
      .sort(function (a, b) { return a.diff - b.diff; })
      .slice(0, n);
  }

  function mainMealCombos(excludeIds) {
    var mains = byCat('man', true).filter(function (d) { return excludeIds.indexOf(d.id) < 0; });
    var sides = byCat('rau', true).filter(function (d) { return d.method !== 'muoi'; }).concat(byCat('canh', true)).filter(function (d) { return excludeIds.indexOf(d.id) < 0; });
    // Bữa trưa/tối của người Việt luôn ăn kèm cơm trắng (cơm lam, xôi... chỉ là món dịp đặc biệt)
    var rice = findDish('com-trang-1-chen');
    var combos = [];
    mains.forEach(function (m) {
      sides.forEach(function (s) { combos.push(rice ? [m, s, rice] : [m, s]); });
    });
    return combos;
  }

  function planHealthyDay(target, rng) {
    rng = rng || Math.random;
    var split = [
      { key: 'sang', label: 'Bữa sáng', ratio: 0.25 },
      { key: 'trua', label: 'Bữa trưa', ratio: 0.40 },
      { key: 'toi', label: 'Bữa tối', ratio: 0.35 }
    ];
    var used = [];
    var meals = split.map(function (m) {
      var mealTarget = Math.round(target * m.ratio);
      var combos = m.key === 'sang'
        ? byCat('sang', true).map(function (d) { return [d]; })
        : mainMealCombos(used);
      var top = bestCombos(combos, mealTarget, 5);
      var chosen = pick(top, rng);
      chosen.dishes.forEach(function (d) { used.push(d.id); });
      return { key: m.key, label: m.label, target: mealTarget, dishes: chosen.dishes, kcal: chosen.kcal, protein: sum(chosen.dishes, 'protein') };
    });
    var total = meals.reduce(function (s, m) { return s + m.kcal; }, 0);
    var protein = meals.reduce(function (s, m) { return s + m.protein; }, 0);
    return { target: target, total: total, protein: protein, meals: meals };
  }

  // ---------------- Mâm cơm gia đình ----------------
  // Một mâm = 1 món mặn + 1 canh + 1 món rau, cộng tiền gạo.
  function trayCost(dishes, members) {
    return (sum(dishes, 'price') + Data.RICE_PRICE_PER_PERSON) * members;
  }

  function minMax(arr, key) {
    var lo = Infinity, hi = -Infinity;
    arr.forEach(function (d) { if (d[key] < lo) lo = d[key]; if (d[key] > hi) hi = d[key]; });
    return { min: lo, max: hi };
  }

  // Tìm vị trí đầu tiên trong mảng đã sắp xếp theo giá có price >= v
  function lowerBound(arr, v) {
    var lo = 0, hi = arr.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (arr[mid].price < v) lo = mid + 1; else hi = mid; }
    return lo;
  }

  /*
   * opts: { members, minBudget, maxBudget (VND cho cả nhà / 1 bữa), days, meals: ['trua','toi'] }
   * Trả về { ok, days: [{ day, meals: [{ key, label, dishes, cost }] }], total } hoặc { ok:false, message, range }
   *
   * Với 500 món, số mâm (mặn × canh × rau) lên tới hàng triệu nên không liệt kê hết.
   * Thay vào đó: duyệt mọi cặp (mặn, canh), rồi tìm nhanh món rau có giá nằm trong khoảng còn lại
   * bằng tìm kiếm nhị phân trên danh sách rau đã sắp theo giá.
   */
  function planFamily(opts, rng) {
    rng = rng || Math.random;
    var members = Math.max(1, opts.members | 0);
    var mans = byCat('man'), canhs = byCat('canh');
    // Dưa muối, cà muối chỉ là đồ ăn kèm, không tính là món rau chính của mâm
    var raus = byCat('rau').filter(function (d) { return d.method !== 'muoi'; }).sort(function (a, b) { return a.price - b.price; });
    var pm = minMax(mans, 'price'), pc = minMax(canhs, 'price'), pr = minMax(raus, 'price');
    var range = {
      min: (pm.min + pc.min + pr.min + Data.RICE_PRICE_PER_PERSON) * members,
      max: (pm.max + pc.max + pr.max + Data.RICE_PRICE_PER_PERSON) * members
    };
    var minB = opts.minBudget || 0;
    var maxB = opts.maxBudget || Infinity;
    if (minB > maxB) return { ok: false, message: 'Giá tối thiểu đang lớn hơn giá tối đa.', range: range };

    // Khoảng giá rau hợp lệ khi đã chọn mặn + canh (tính theo 1 người)
    function rauWindow(m, c) {
      var base = m.price + c.price + Data.RICE_PRICE_PER_PERSON;
      var from = lowerBound(raus, minB / members - base);
      var to = lowerBound(raus, (maxB === Infinity ? Infinity : maxB / members - base) + 1e-9);
      // Kiểm tra lại chính xác theo tổng tiền cả nhà (tránh sai số làm tròn)
      while (from < to && trayCost([m, c, raus[from]], members) < minB) from++;
      while (to > from && trayCost([m, c, raus[to - 1]], members) > maxB) to--;
      return [from, to];
    }

    var pairs = [];
    mans.forEach(function (m) {
      canhs.forEach(function (c) {
        var w = rauWindow(m, c);
        if (w[1] > w[0]) pairs.push({ m: m, c: c, from: w[0], to: w[1] });
      });
    });
    if (!pairs.length) {
      return { ok: false, range: range, message: 'Không có mâm cơm nào nằm trong khoảng giá này cho ' + members + ' người.' };
    }

    var mealKeys = (opts.meals && opts.meals.length) ? opts.meals : ['trua', 'toi'];
    var labels = { trua: 'Bữa trưa', toi: 'Bữa tối' };
    var days = Math.max(1, Math.min(14, opts.days | 0 || 7));
    var recent = []; // id món dùng gần đây, tránh lặp
    var result = [];
    var total = 0;

    function penalty(dish) {
      var idx = recent.lastIndexOf(dish.id);
      return idx >= 0 ? 1 + (idx / recent.length) : 0; // trùng càng gần càng phạt nặng
    }

    for (var d = 0; d < days; d++) {
      var dayMeals = [];
      mealKeys.forEach(function (key) {
        // Chọn cặp mặn + canh ít trùng với các bữa gần đây nhất
        var best = null, bestScore = Infinity;
        pairs.forEach(function (p) {
          var score = penalty(p.m) + penalty(p.c) + rng() * 0.5;
          if (score < bestScore) { bestScore = score; best = p; }
        });
        // Chọn món rau trong khoảng giá còn lại
        var rau = null, rauScore = Infinity;
        for (var i = best.from; i < best.to; i++) {
          var sc = penalty(raus[i]) + rng() * 0.5;
          if (sc < rauScore) { rauScore = sc; rau = raus[i]; }
        }
        var dishes = [best.m, best.c, rau];
        var cost = trayCost(dishes, members);
        dishes.forEach(function (dish) { recent.push(dish.id); });
        if (recent.length > 18) recent = recent.slice(-18);
        total += cost;
        dayMeals.push({ key: key, label: labels[key] || key, dishes: dishes, cost: cost });
      });
      result.push({ day: d + 1, meals: dayMeals });
    }
    return { ok: true, members: members, days: result, total: total, range: range };
  }

  // Gộp danh sách đi chợ từ lịch món
  function shoppingList(plan) {
    var map = {};
    plan.days.forEach(function (day) {
      day.meals.forEach(function (meal) {
        meal.dishes.forEach(function (dish) {
          dish.ing.forEach(function (i) {
            var key = normalize(i[0]) + '|' + i[2];
            if (!map[key]) map[key] = { name: i[0], qty: 0, unit: i[2], pantry: isPantry(i[0]) };
            map[key].qty += i[1] * plan.members;
          });
        });
      });
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return (a.pantry - b.pantry) || a.name.localeCompare(b.name, 'vi'); });
  }

  // ---------------- Gợi ý theo nguyên liệu ----------------
  function isPantry(name) {
    var n = normalize(name);
    return Data.PANTRY.indexOf(n) >= 0;
  }

  function ingredientMatches(ingName, have) {
    var n = normalize(ingName);
    for (var i = 0; i < have.length; i++) {
      var h = have[i];
      if (!h) continue;
      if (n === h || n.indexOf(h) >= 0 || (h.length >= 3 && h.indexOf(n) >= 0)) return true;
    }
    return false;
  }

  /*
   * haveList: mảng tên nguyên liệu người dùng có (có dấu hoặc không dấu đều được).
   * Trả về món có ít nhất 1 nguyên liệu chính trùng, sắp theo tỉ lệ khớp.
   */
  function suggestByIngredients(haveList, opts) {
    opts = opts || {};
    var have = (haveList || []).map(normalize).filter(Boolean);
    if (!have.length) return [];
    return DISHES
      .filter(function (d) { return !opts.cats || opts.cats.indexOf(d.cat) >= 0; })
      .map(function (d) {
        var main = d.ing.filter(function (i) { return !isPantry(i[0]); });
        var matched = main.filter(function (i) { return ingredientMatches(i[0], have); }).map(function (i) { return i[0]; });
        var missing = main.filter(function (i) { return !ingredientMatches(i[0], have); }).map(function (i) { return i[0]; });
        return { dish: d, matched: matched, missing: missing, score: main.length ? matched.length / main.length : 0 };
      })
      .filter(function (r) { return r.matched.length > 0; })
      .sort(function (a, b) { return (b.score - a.score) || (a.missing.length - b.missing.length) || (b.matched.length - a.matched.length); });
  }

  function randomDish(filter, rng) {
    var list = DISHES.filter(function (d) {
      if (d.cat === 'tinhbot') return false;
      if (filter === 'healthy') return d.healthy;
      if (filter && filter !== 'all') return d.cat === filter;
      return true;
    });
    return pick(list, rng);
  }

  function formatVND(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ';
  }

  function formatQty(q) {
    return (Math.round(q * 10) / 10).toString().replace('.', ',');
  }

  var api = {
    ACTIVITY: ACTIVITY, normalize: normalize, byCat: byCat, findDish: findDish,
    calcBMR: calcBMR, calcTDEE: calcTDEE, calcTarget: calcTarget, planHealthyDay: planHealthyDay,
    planFamily: planFamily, shoppingList: shoppingList, trayCost: trayCost,
    suggestByIngredients: suggestByIngredients, isPantry: isPantry, randomDish: randomDish,
    formatVND: formatVND, formatQty: formatQty
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FoodLogic = api;
})(this);
