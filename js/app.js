(function () {
  var L = window.FoodLogic;
  var C = window.Community;
  var U = window.FoodUnits;
  var DISHES = window.FoodData.DISHES;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  var CAT_LABEL = { sang: 'Bữa sáng / Món một tô', man: 'Món mặn', canh: 'Canh', rau: 'Rau / Xào / Gỏi', tinhbot: 'Tinh bột' };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Thông báo ngắn: câu bắt đầu bằng "Đã" là thành công (màu xanh), còn lại là lỗi / đang xử lý
  function msg(sel, text) {
    var el = $(sel); if (!el) return;
    el.textContent = text;
    el.classList.toggle('ok', /^Đã /.test(text));
  }

  // Chỉ cho phép ảnh dạng data:image (lưu trên máy) hoặc https (Supabase Storage)
  function safeUrl(u) {
    u = String(u || '');
    return /^data:image\/(jpeg|png|webp);base64,/.test(u) || /^https:\/\//.test(u) ? esc(u) : '';
  }

  // ---------------- Điều hướng ----------------
  // target: 'home' | 'healthy' | 'family' | 'community' | 'community/r/<id>' | 'community/share/<dishId>' ...
  function go(target) {
    target = String(target || 'home');
    var parts = target.split('/');
    var page = parts[0];
    if (!document.getElementById('page-' + page)) { page = 'home'; parts = ['home']; target = 'home'; }
    $('#modal').classList.add('hidden');
    var user = Auth.current();
    if (!user) {
      if (page !== 'auth' && page !== 'home') sessionStorage.setItem('aghl_after_login', target);
      page = 'auth';
    } else if (page === 'auth') page = 'home';
    $$('.page').forEach(function (p) { p.classList.add('hidden'); });
    $('#page-' + page).classList.remove('hidden');
    $('#nav').classList.toggle('hidden', !user);
    $$('#nav [data-go]').forEach(function (b) { b.classList.toggle('active', b.dataset.go === page); });
    if (user) {
      $('#who').textContent = '👤 ' + user.display;
      $('#hello').textContent = 'Xin chào, ' + user.display + '! Hôm nay ăn gì nhỉ?';
    }
    if (page === 'healthy') restoreHealthy();
    if (page === 'community') openCommunity(parts.slice(1));
    var h = '#' + (page === 'community' ? target : page);
    if (location.hash !== h) history.replaceState(null, '', h);
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', function () {
    var t = location.hash.slice(1);
    if (t) go(t);
  });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (t) { e.preventDefault(); go(t.dataset.go); }
    var d = e.target.closest('[data-dish]');
    if (d) { e.preventDefault(); openRecipe(d.dataset.dish, +(d.dataset.servings || 1)); }
    var r = e.target.closest('[data-recipe]');
    if (r) { e.preventDefault(); openShared(r.dataset.recipe); }
  });

  // ---------------- Đăng nhập ----------------
  $$('[data-auth-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('[data-auth-tab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      $('#form-login').classList.toggle('hidden', btn.dataset.authTab !== 'login');
      $('#form-register').classList.toggle('hidden', btn.dataset.authTab !== 'register');
      $('#auth-msg').textContent = '';
    });
  });

  function authDone(p) {
    p.then(function () {
      var next = sessionStorage.getItem('aghl_after_login');
      sessionStorage.removeItem('aghl_after_login');
      location.hash = '#' + (next || 'home'); location.reload();
    })
      .catch(function (err) { $('#auth-msg').textContent = err.message; });
  }

  $('#form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    authDone(Auth.login(this.username.value, this.password.value));
  });
  $('#form-register').addEventListener('submit', function (e) {
    e.preventDefault();
    authDone(Auth.register(this.display.value, this.username.value, this.password.value));
  });
  $('#logout').addEventListener('click', function () { Auth.logout(); location.hash = '#auth'; location.reload(); });

  // ---------------- Thẻ món & công thức ----------------
  function dishCard(d, servings, extra) {
    return '<button class="dish" data-dish="' + d.id + '" data-servings="' + (servings || 1) + '">' +
      dishIcon(d) +
      '<span class="dish-info"><strong>' + esc(d.name) + '</strong>' +
      '<span class="tiny muted">' + CAT_LABEL[d.cat] + ' · ' + d.kcal + ' kcal · ' + d.time + ' phút</span>' +
      (extra || '') + '</span></button>';
  }

  // ---------------- Ảnh món ăn & gia vị (kho ảnh chung) ----------------
  var IMG = { dish: {}, ingredient: {} };
  function loadImages() {
    return Store.listImages().then(function (list) {
      IMG = { dish: {}, ingredient: {} };
      list.forEach(function (x) { // danh sách mới nhất trước => giữ ảnh mới nhất cho mỗi món
        if (IMG[x.kind] && !IMG[x.kind][x.key]) IMG[x.kind][x.key] = x.url;
      });
      return list;
    }).catch(function (err) { console.warn('Không tải được kho ảnh:', err.message); return []; });
  }
  function dishImage(d) { return IMG.dish[d.id] || null; }
  function ingImage(name) { return IMG.ingredient[C.normalize(name)] || null; }
  function dishIcon(d) {
    var u = safeUrl(dishImage(d));
    if (u) return '<img class="dish-thumb" src="' + u + '" alt="" loading="lazy">';
    // Chưa có ảnh người dùng chụp: tìm ảnh thật trên Wikipedia (điền sau khi tải xong)
    return '<span class="dish-emoji" data-wiki-dish="' + esc(d.id) + '">' + d.emoji + '</span>';
  }

  // ---------------- Ảnh thật từ Wikipedia (Wikimedia Commons) ----------------
  // Tạm tắt tự lấy ảnh Wikipedia theo yêu cầu: chỉ dùng ảnh người dùng tự chụp
  var W = window.APP_CONFIG && window.APP_CONFIG.wikiImages ? window.WikiImages : null;
  var PANTRY = window.FoodData.PANTRY;
  var ING_NAMES = {};
  DISHES.forEach(function (d) { d.ing.forEach(function (i) { ING_NAMES[C.normalize(i[0])] = 1; }); });
  function wikiCaption(hit) {
    var what = hit.match === 'similar' ? 'Ảnh món cùng loại: ' + hit.title : 'Ảnh món ' + hit.title;
    return esc(what) + ' · nguồn <a href="' + esc(hit.page || '') + '" target="_blank" rel="noopener">' +
      (hit.lang === 'commons' ? 'Wikimedia Commons' : 'Wikipedia (Wikimedia Commons)') + '</a>';
  }
  function fillWiki(el) {
    if (el.dataset.wikiDone) return;
    el.dataset.wikiDone = '1';
    var d;
    if (el.dataset.wikiDish) {
      d = L.findDish(el.dataset.wikiDish); if (!d) return;
      W.dish(d, PANTRY, ING_NAMES).then(function (hit) {
        // Thẻ món nhỏ chỉ dùng ảnh đúng món / món tương tự, không dùng ảnh nguyên liệu
        if (!hit || !/^https:\/\//.test(hit.src)) return;
        el.outerHTML = '<img class="dish-thumb" src="' + esc(hit.src) + '" alt="' + esc(hit.title) + '" loading="lazy" title="' + esc(hit.title) + ' (Wikipedia)">';
      });
    } else if (el.dataset.wikiHero) {
      d = L.findDish(el.dataset.wikiHero); if (!d) return;
      W.dish(d, PANTRY, ING_NAMES).then(function (hit) {
        if (!hit || !/^https:\/\//.test(hit.src)) {
          el.innerHTML = '<div class="no-photo tiny muted">📷 Chưa có ảnh thật của món này. Bạn nấu xong hãy chụp và bấm "Góp ảnh cho món này" bên dưới nhé!</div>';
          return;
        }
        el.innerHTML = '<img class="recipe-photo" src="' + esc(hit.src) + '" alt="' + esc(hit.title) + '"><figcaption class="tiny muted">' + wikiCaption(hit) + '</figcaption>';
      });
    } else if (el.dataset.wikiIng) {
      W.ingredient(el.dataset.wikiIng).then(function (hit) {
        if (!hit || !/^https:\/\//.test(hit.src)) return;
        el.innerHTML = '<a href="' + esc(hit.page || '') + '" target="_blank" rel="noopener" title="' + esc(hit.title) + ' (Wikipedia)"><img class="ing-thumb" src="' + esc(hit.src) + '" alt="' + esc(hit.title) + '"></a>';
      });
    }
  }
  function scanWiki(root) {
    if (!W || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-wiki-dish],[data-wiki-hero],[data-wiki-ing]'), fillWiki);
  }
  if (W && window.MutationObserver) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) { scanWiki(n); if (n.matches && n.matches('[data-wiki-dish],[data-wiki-hero],[data-wiki-ing]')) fillWiki(n); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  function openRecipe(id, servings) {
    var d = L.findDish(id); if (!d) return;
    servings = servings || 1;
    var ing = d.ing.map(function (i) {
      var u = safeUrl(ingImage(i[0]));
      return '<li><span class="ing-name">' + (u ? '<img class="ing-thumb" src="' + u + '" alt="">' : (W ? '<span class="ing-slot" data-wiki-ing="' + esc(i[0]) + '"></span>' : '')) + esc(i[0]) +
        (L.isPantry(i[0]) ? ' <em class="tiny muted">(gia vị)</em>' : '') + '</span><span>' + esc(U.formatQty(i, servings)) + '</span></li>';
    }).join('');
    var steps = d.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    var photo = safeUrl(dishImage(d));
    $('#modal-body').innerHTML =
      (photo ? '<figure class="hero"><img class="recipe-photo" src="' + photo + '" alt="' + esc(d.name) + '"><figcaption class="tiny muted">Ảnh do người dùng chụp</figcaption></figure>'
        : (W ? '<figure class="hero" data-wiki-hero="' + esc(d.id) + '"></figure>' : '')) +
      '<div class="recipe-head"><span class="big-emoji">' + d.emoji + '</span><div><h2>' + esc(d.name) + '</h2>' +
      '<div class="badges"><span class="badge">' + CAT_LABEL[d.cat] + '</span>' +
      '<span class="badge">🔥 ' + d.kcal + ' kcal/người</span><span class="badge">💪 ' + d.protein + 'g đạm</span>' +
      '<span class="badge">⏱ ' + d.time + ' phút</span><span class="badge">💰 ~' + L.formatVND(d.price * servings) + '</span>' +
      (d.healthy ? '<span class="badge green">Lành mạnh</span>' : '') + '</div></div></div>' +
      '<h3>Nguyên liệu (' + servings + ' người)</h3><ul class="ing">' + ing + '</ul>' +
      '<p class="tiny muted">Giá ước tính theo giá nguyên liệu Bách Hóa Xanh (' + esc(window.FoodPrices ? window.FoodPrices.SOURCE.date : '') + '), có thể chênh theo khu vực.</p>' +
      '<h3>Cách nấu</h3><ol class="steps">' + steps + '</ol>' +
      (d.ref ? '<p class="tiny muted">Tham khảo cách nấu: <a href="' + esc(d.ref) + '" target="_blank" rel="noopener">Bách Hóa Xanh</a>' + (d.refNote ? ' · ' + esc(d.refNote) : '') + '</p>' : '') +
      '<div class="recipe-actions">' +
      '<label class="btn small file-btn">📷 ' + (photo ? 'Góp ảnh khác cho món này' : 'Góp ảnh cho món này') +
      '<input type="file" accept="image/*" data-upload-dish="' + esc(d.id) + '" hidden></label>' +
      '<button class="btn small primary" data-share-base="' + esc(d.id) + '">✍️ Chia sẻ cách nấu biến tấu của bạn</button>' +
      '<span class="tiny msg" id="modal-msg"></span></div>' +
      '<div id="variants"><p class="tiny muted">Đang tải biến tấu từ cộng đồng…</p></div>';
    $('#modal').classList.remove('hidden');
    renderVariants(d);
  }

  function renderVariants(d) {
    Store.listRecipes().then(function (list) {
      var vs = C.filterRecipes(list, { baseDishId: d.id, sort: 'top' });
      var box = $('#variants'); if (!box) return;
      box.innerHTML = '<h3>👩‍🍳 Biến tấu từ cộng đồng (' + vs.length + ')</h3>' + (vs.length
        ? '<div class="variant-list">' + vs.slice(0, 6).map(recipeCard).join('') + '</div>' +
          (vs.length > 6 ? '<button class="btn small" data-go="community/base/' + esc(d.id) + '">Xem tất cả ' + vs.length + ' biến tấu</button>' : '')
        : '<p class="tiny muted">Chưa có ai chia sẻ biến tấu cho món này. Hãy là người đầu tiên!</p>');
    }).catch(function (err) {
      var box = $('#variants'); if (box) box.innerHTML = '<p class="tiny warn">Không tải được biến tấu: ' + esc(err.message) + '</p>';
    });
  }

  document.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-upload-dish]');
    if (!inp || !inp.files[0]) return;
    var id = inp.dataset.uploadDish;
    msg('#modal-msg', 'Đang tải ảnh lên…');
    Store.addImage('dish', id, inp.files[0]).then(function (x) {
      IMG.dish[id] = x.url;
      openRecipe(id, 1);
      msg('#modal-msg', 'Đã thêm ảnh, cảm ơn bạn!');
    }).catch(function (err) { msg('#modal-msg', err.message); });
  });
  function closeModal() { $('#modal').classList.add('hidden'); }
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  // ---------------- Chọn món ngẫu nhiên ----------------
  $('#btn-random').addEventListener('click', function () {
    var d = L.randomDish($('#random-filter').value);
    var box = $('#random-result');
    box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
    box.innerHTML = '<div class="big-emoji">' + d.emoji + '</div><h3>' + esc(d.name) + '</h3>' +
      '<p class="tiny muted">' + d.kcal + ' kcal · ~' + L.formatVND(d.price) + '/người · ' + d.time + ' phút</p>' +
      '<button class="btn small" data-dish="' + d.id + '">Xem cách nấu</button>';
  });

  // ---------------- Chế độ lành mạnh ----------------
  var actSel = $('#activity-select');
  Object.keys(L.ACTIVITY).forEach(function (k) {
    var o = document.createElement('option'); o.value = k; o.textContent = L.ACTIVITY[k].label; actSel.appendChild(o);
  });

  function readHealthy(f) {
    return {
      sex: f.sex.value, age: +f.age.value, height: +f.height.value, weight: +f.weight.value,
      activity: f.activity.value, deficit: +f.deficit.value
    };
  }

  function restoreHealthy() {
    var p = Auth.getData('healthProfile'); if (!p) return;
    var f = $('#form-healthy');
    ['sex', 'age', 'height', 'weight', 'activity', 'deficit'].forEach(function (k) { if (p[k] !== undefined) f[k].value = p[k]; });
  }

  function renderHealthy(profile) {
    var t = L.calcTarget(profile);
    var bmi = profile.weight / Math.pow(profile.height / 100, 2);
    var bmiText = bmi < 18.5 ? 'Thiếu cân' : bmi < 23 ? 'Bình thường' : bmi < 25 ? 'Thừa cân' : 'Béo phì';
    $('#healthy-stats').classList.remove('hidden');
    $('#healthy-stats').innerHTML =
      '<h3>Chỉ số của bạn</h3>' +
      '<div class="stat-grid">' +
      stat('BMI', bmi.toFixed(1), bmiText + ' (chuẩn châu Á)') +
      stat('BMR', t.bmr + ' kcal', 'Năng lượng cơ bản') +
      stat('TDEE', t.tdee + ' kcal', 'Tiêu hao mỗi ngày') +
      stat('Mục tiêu', t.target + ' kcal', 'Thâm hụt ' + t.deficit + ' kcal/ngày') +
      '</div>' +
      (t.deficit > 0 ? '<p>Dự kiến giảm khoảng <strong>' + t.kgPerWeek.toString().replace('.', ',') + ' kg/tuần</strong> nếu ăn đúng mục tiêu.</p>' : '<p>Bạn đang ở chế độ giữ cân.</p>') +
      (t.clamped ? '<p class="warn">Mức thâm hụt đã được giới hạn để không ăn dưới ' + t.target + ' kcal/ngày (ngưỡng an toàn).</p>' : '') +
      (bmi < 18.5 && profile.deficit > 0 ? '<p class="warn">BMI của bạn đang thấp, không nên giảm cân thêm. Hãy chọn "Giữ cân".</p>' : '');
    renderHealthyPlan(t.target);
  }

  function stat(label, value, note) {
    return '<div class="stat"><span class="tiny muted">' + label + '</span><strong>' + value + '</strong><span class="tiny muted">' + note + '</span></div>';
  }

  function renderHealthyPlan(target) {
    var plan = L.planHealthyDay(target);
    var html = '<div class="plan-head"><h2>Thực đơn gợi ý hôm nay</h2>' +
      '<button class="btn" id="btn-reroll">🔄 Đổi thực đơn khác</button></div>' +
      '<p class="muted">Tổng: <strong>' + plan.total + ' kcal</strong> (mục tiêu ' + target + ' kcal) · ' + plan.protein + 'g đạm. Bấm vào món để xem nguyên liệu và cách nấu.</p>' +
      '<div class="meals">';
    plan.meals.forEach(function (m) {
      html += '<div class="panel meal"><div class="meal-head"><h3>' + m.label + '</h3><span class="badge">' + m.kcal + ' / ' + m.target + ' kcal</span></div>' +
        m.dishes.map(function (d) { return dishCard(d, 1); }).join('') + '</div>';
    });
    html += '</div><p class="tiny muted">Có thể ăn thêm 1 bữa phụ nhỏ (1 quả táo, 1 hộp sữa chua không đường ~100 kcal) nếu đói, miễn tổng ngày không vượt mục tiêu.</p>';
    $('#healthy-plan').innerHTML = html;
    $('#btn-reroll').addEventListener('click', function () { renderHealthyPlan(target); });
  }

  $('#form-healthy').addEventListener('submit', function (e) {
    e.preventDefault();
    var p = readHealthy(this);
    Auth.setData('healthProfile', p);
    renderHealthy(p);
    $('#healthy-stats').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---------------- Mâm cơm gia đình ----------------
  $$('[data-family-tab]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      $$('[data-family-tab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      $('#family-schedule').classList.toggle('hidden', btn.dataset.familyTab !== 'schedule');
      $('#family-pantry').classList.toggle('hidden', btn.dataset.familyTab !== 'pantry');
    });
  });

  var WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

  function dayLabel(offset) {
    var d = new Date(); d.setDate(d.getDate() + offset);
    return WEEKDAYS[d.getDay()] + ', ' + d.getDate() + '/' + (d.getMonth() + 1);
  }

  $('#form-family').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this;
    var opts = {
      members: +f.members.value, days: +f.days.value,
      minBudget: +f.minBudget.value || 0, maxBudget: +f.maxBudget.value || Infinity,
      meals: $$('input[name=meal]:checked', f).map(function (c) { return c.value; })
    };
    if (!opts.meals.length) { $('#family-plan').innerHTML = '<p class="warn">Hãy chọn ít nhất 1 bữa.</p>'; return; }
    Auth.setData('familyOpts', opts);
    renderFamily(opts);
  });

  function renderFamily(opts) {
    var plan = L.planFamily(opts);
    var box = $('#family-plan');
    if (!plan.ok) {
      box.innerHTML = '<div class="panel warn-box"><p><strong>' + esc(plan.message) + '</strong></p>' +
        '<p>Với ' + opts.members + ' người, một mâm (mặn + canh + rau + cơm) có giá từ khoảng <strong>' + L.formatVND(plan.range.min) +
        '</strong> đến <strong>' + L.formatVND(plan.range.max) + '</strong>. Hãy điều chỉnh khoảng giá.</p></div>';
      return;
    }
    var html = '<div class="plan-head"><h2>Lịch món ' + plan.days.length + ' ngày cho ' + plan.members + ' người</h2>' +
      '<button class="btn" id="btn-family-reroll">🔄 Lên lịch khác</button></div>' +
      '<p class="muted">Tổng chi phí ước tính: <strong>' + L.formatVND(plan.total) + '</strong> · trung bình ' +
      L.formatVND(plan.total / plan.days.length) + '/ngày.</p><div class="days">';
    plan.days.forEach(function (day, i) {
      html += '<div class="panel day"><h3>' + dayLabel(i) + '</h3>';
      day.meals.forEach(function (m) {
        html += '<div class="tray"><div class="meal-head"><strong>' + m.label + '</strong><span class="badge">' + L.formatVND(m.cost) + '</span></div>' +
          m.dishes.map(function (d) { return dishCard(d, plan.members); }).join('') + '</div>';
      });
      html += '</div>';
    });
    html += '</div>';
    var list = L.shoppingList(plan);
    html += '<details class="panel shop"><summary><strong>🛒 Danh sách đi chợ (' + list.filter(function (x) { return !x.pantry; }).length + ' nguyên liệu)</strong></summary><ul class="ing">' +
      list.map(function (x) {
        return '<li class="' + (x.pantry ? 'muted' : '') + '"><span>' + esc(x.name) + (x.pantry ? ' <em class="tiny">(gia vị)</em>' : '') + '</span><span>' + esc(U.formatQty([x.name, x.qty, x.unit])) + '</span></li>';
      }).join('') + '</ul><p class="tiny muted">Chưa tính gạo: khoảng ' + L.formatQty(plan.members * 0.1 * countMeals(plan)) + ' kg gạo cho cả lịch.</p></details>';
    box.innerHTML = html;
    $('#btn-family-reroll').addEventListener('click', function () { renderFamily(opts); });
  }

  function countMeals(plan) { return plan.days.reduce(function (s, d) { return s + d.meals.length; }, 0); }

  // ---------------- Nguyên liệu sẵn có ----------------
  var pantry = [];
  var QUICK = ['Trứng gà', 'Cà chua', 'Thịt nạc băm', 'Thịt ba chỉ', 'Ức gà', 'Thịt gà', 'Tôm', 'Đậu phụ', 'Cá', 'Thịt bò', 'Rau muống', 'Cải xanh', 'Bí đỏ', 'Mướp', 'Bắp cải', 'Khoai lang'];

  function renderChips() {
    $('#pantry-chips').innerHTML = pantry.length
      ? pantry.map(function (p, i) { return '<span class="chip">' + esc(p) + ' <button data-remove="' + i + '" aria-label="Xóa">×</button></span>'; }).join('')
      : '<span class="tiny muted">Chưa có nguyên liệu nào.</span>';
    $('#pantry-quick').innerHTML = QUICK.filter(function (q) { return pantry.indexOf(q) < 0; })
      .map(function (q) { return '<button class="chip add" data-add="' + esc(q) + '">+ ' + esc(q) + '</button>'; }).join('');
    Auth.setData('pantry', pantry);
    renderPantryResult();
  }

  function addPantry(text) {
    text.split(/[,;\n]/).map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (s) {
      var exists = pantry.some(function (p) { return L.normalize(p) === L.normalize(s); });
      if (!exists) pantry.push(s);
    });
    renderChips();
  }

  $('#form-pantry').addEventListener('submit', function (e) {
    e.preventDefault();
    addPantry($('#pantry-input').value);
    $('#pantry-input').value = '';
  });
  $('#pantry-chips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-remove]'); if (!b) return;
    pantry.splice(+b.dataset.remove, 1); renderChips();
  });
  $('#pantry-quick').addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (b) addPantry(b.dataset.add);
  });

  function renderPantryResult() {
    var box = $('#pantry-result');
    if (!pantry.length) { box.innerHTML = ''; return; }
    var res = L.suggestByIngredients(pantry, { cats: ['man', 'canh', 'rau', 'sang'] }).slice(0, 12);
    if (!res.length) { box.innerHTML = '<p class="muted">Chưa tìm được món phù hợp. Thử thêm nguyên liệu khác nhé.</p>'; return; }
    var ready = res.filter(function (r) { return !r.missing.length; });
    var html = '<h2>Gợi ý món nên nấu</h2>' + (ready.length ? '<p class="green-text">✅ Có ' + ready.length + ' món nấu được ngay với đồ sẵn có!</p>' : '') + '<div class="suggest">';
    res.forEach(function (r) {
      var extra = '<span class="tiny">✅ Có: ' + r.matched.map(esc).join(', ') + '</span>' +
        (r.missing.length ? '<span class="tiny warn-text">🛒 Cần mua thêm: ' + r.missing.map(esc).join(', ') + '</span>' : '<span class="tiny green-text">Đủ nguyên liệu</span>');
      html += dishCard(r.dish, 1, extra);
    });
    box.innerHTML = html + '</div>';
  }

  // ---------------- Tra cứu 500 món ----------------
  $('#dish-count').textContent = DISHES.length;
  $('#dish-search').addEventListener('input', function () {
    var q = this.value;
    var res = C.searchDishes(DISHES, q, 12);
    if (!res.length && q.trim()) {
      // không thấy theo tên thì tìm theo nguyên liệu
      res = L.suggestByIngredients([q]).slice(0, 12).map(function (r) { return r.dish; });
    }
    $('#dish-search-result').innerHTML = q.trim()
      ? (res.length ? res.map(function (d) { return dishCard(d, 1); }).join('') : '<p class="tiny muted">Không tìm thấy món phù hợp.</p>')
      : '';
  });

  // ---------------- Cộng đồng: chia sẻ công thức biến tấu ----------------
  var communityTab = 'feed';
  var feedBase = null; // lọc theo món gốc

  $('#store-mode').innerHTML = Store.cloud
    ? '☁️ Dữ liệu được lưu trên máy chủ chung: mọi người đều xem được công thức và ảnh bạn chia sẻ.'
    : '💾 Chế độ thử nghiệm: công thức và ảnh đang lưu trên trình duyệt này. Cấu hình Supabase trong <code>js/config.js</code> để chia sẻ cho mọi người.';

  $('#dish-names').innerHTML = DISHES.map(function (d) { return '<option value="' + esc(d.name) + '">'; }).join('');
  (function () {
    var seen = {}, names = [];
    DISHES.forEach(function (d) { d.ing.forEach(function (i) { var k = C.normalize(i[0]); if (!seen[k]) { seen[k] = 1; names.push(i[0]); } }); });
    names.sort(function (a, b) { return a.localeCompare(b, 'vi'); });
    $('#ingredient-names').innerHTML = names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('');
  })();

  function dishByName(name) {
    var n = C.normalize(name);
    for (var i = 0; i < DISHES.length; i++) if (C.normalize(DISHES[i].name) === n) return DISHES[i];
    return null;
  }

  function setCommunityTab(tab) {
    communityTab = tab;
    $$('[data-community-tab]').forEach(function (b) { b.classList.toggle('active', b.dataset.communityTab === tab); });
    ['feed', 'share', 'photos'].forEach(function (t) { $('#community-' + t).classList.toggle('hidden', t !== tab); });
    if (tab === 'feed') renderFeed();
    if (tab === 'photos') renderPhotos();
  }
  $$('[data-community-tab]').forEach(function (b) {
    b.addEventListener('click', function () { go(b.dataset.communityTab === 'feed' ? 'community' : 'community/' + b.dataset.communityTab); });
  });

  // parts: [] | ['r', id] | ['share', dishId?] | ['photos'] | ['base', dishId]
  function openCommunity(parts) {
    var kind = parts[0];
    feedBase = kind === 'base' ? (parts[1] || null) : null;
    if (kind === 'share') {
      setCommunityTab('share');
      if (parts[1]) { var d = L.findDish(parts[1]); if (d) { $('#share-base').value = d.name; copyBase(); } }
    } else if (kind === 'photos') setCommunityTab('photos');
    else {
      setCommunityTab('feed');
      if (kind === 'r' && parts[1]) openShared(parts[1]);
    }
  }

  function recipeCard(r) {
    var base = r.baseDishId && L.findDish(r.baseDishId);
    var img = safeUrl(r.imageUrl);
    return '<button class="recipe-card" data-recipe="' + esc(r.id) + '">' +
      (img ? '<img src="' + img + '" alt="" loading="lazy">' : '<span class="recipe-ph">' + (base ? base.emoji : '🍽️') + '</span>') +
      '<span class="recipe-info"><strong>' + esc(r.title) + '</strong>' +
      (base ? '<span class="tiny muted">Biến tấu từ: ' + esc(base.name) + '</span>' : '') +
      '<span class="tiny muted">👤 ' + esc(r.authorName) + ' · ' + C.timeAgo(r.createdAt) + ' · ❤️ ' + (r.likes || 0) + '</span></span></button>';
  }

  var feedCache = [];
  function renderFeed() {
    var list = $('#feed-list');
    var baseBox = $('#feed-base');
    var bd = feedBase && L.findDish(feedBase);
    baseBox.classList.toggle('hidden', !bd);
    if (bd) baseBox.innerHTML = 'Đang xem biến tấu của <strong>' + esc(bd.name) + '</strong> · <button class="link" data-go="community">Xem tất cả</button> · <button class="link" data-dish="' + esc(bd.id) + '">Công thức gốc</button>';
    list.innerHTML = '<p class="muted">Đang tải…</p>';
    Store.listRecipes().then(function (all) {
      feedCache = all;
      drawFeed();
    }).catch(function (err) { list.innerHTML = '<p class="warn">Không tải được công thức: ' + esc(err.message) + '</p>'; });
  }
  function drawFeed() {
    var rs = C.filterRecipes(feedCache.map(function (r) {
      var b = r.baseDishId && L.findDish(r.baseDishId);
      return Object.assign({}, r, { baseDishName: b ? b.name : '' });
    }), { q: $('#feed-q').value, baseDishId: feedBase, sort: $('#feed-sort').value });
    $('#feed-list').innerHTML = rs.length ? rs.map(recipeCard).join('')
      : '<div class="panel empty"><p>Chưa có công thức nào' + ($('#feed-q').value ? ' khớp với tìm kiếm' : '') + '.</p>' +
        '<button class="btn primary" data-go="community/share">✍️ Chia sẻ công thức đầu tiên</button></div>';
  }
  $('#feed-q').addEventListener('input', drawFeed);
  $('#feed-sort').addEventListener('change', drawFeed);

  function openShared(id) {
    $('#modal-body').innerHTML = '<p class="muted">Đang tải…</p>';
    $('#modal').classList.remove('hidden');
    Store.getRecipe(id).then(function (r) {
      if (!r) { $('#modal-body').innerHTML = '<p>Công thức không tồn tại hoặc đã bị xoá.</p>'; return; }
      var base = r.baseDishId && L.findDish(r.baseDishId);
      var diff = base ? C.diffIngredients(base.ing, r.ingredients) : null;
      var img = safeUrl(r.imageUrl);
      $('#modal-body').innerHTML =
        (img ? '<img class="recipe-photo" src="' + img + '" alt="' + esc(r.title) + '">' : '') +
        '<div class="recipe-head"><span class="big-emoji">' + (base ? base.emoji : '🍽️') + '</span><div><h2>' + esc(r.title) + '</h2>' +
        '<div class="badges"><span class="badge">👤 ' + esc(r.authorName) + '</span><span class="badge">' + C.timeAgo(r.createdAt) + '</span>' +
        (r.servings ? '<span class="badge">🍽 ' + r.servings + ' người</span>' : '') +
        (r.time ? '<span class="badge">⏱ ' + r.time + ' phút</span>' : '') +
        (r.kcal ? '<span class="badge">🔥 ' + r.kcal + ' kcal/người</span>' : '') + '</div></div></div>' +
        (base ? '<p class="tiny">Biến tấu từ món <button class="link" data-dish="' + esc(base.id) + '">' + esc(base.name) + '</button>' +
          (diff.added.length ? ' · <span class="green-text">Thêm: ' + diff.added.map(esc).join(', ') + '</span>' : '') +
          (diff.removed.length ? ' · <span class="warn-text">Bỏ: ' + diff.removed.map(esc).join(', ') + '</span>' : '') + '</p>' : '') +
        (r.description ? '<p class="desc">' + esc(r.description).replace(/\n/g, '<br>') + '</p>' : '') +
        '<h3>Nguyên liệu</h3><ul class="ing">' + r.ingredients.map(function (i) {
          var u = safeUrl(ingImage(i[0]));
          return '<li><span class="ing-name">' + (u ? '<img class="ing-thumb" src="' + u + '" alt="">' : '') + esc(i[0]) + '</span><span>' +
            (i[1] ? esc(U.formatQty(i)) : 'vừa đủ') + '</span></li>';
        }).join('') + '</ul>' +
        '<h3>Cách nấu</h3><ol class="steps">' + r.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
        '<div class="recipe-actions">' +
        '<button class="btn small' + (r.likedByMe ? ' liked' : '') + '" data-like="' + esc(r.id) + '">' + (r.likedByMe ? '❤️ Đã thích' : '🤍 Thích') + ' (' + r.likes + ')</button>' +
        '<button class="btn small" data-copy-link="' + esc(r.id) + '">🔗 Sao chép link chia sẻ</button>' +
        (r.mine ? '<button class="btn small danger-btn" data-delete-recipe="' + esc(r.id) + '">🗑 Xoá bài của tôi</button>' : '') +
        '<span class="tiny msg" id="modal-msg"></span></div>';
    }).catch(function (err) { $('#modal-body').innerHTML = '<p class="warn">' + esc(err.message) + '</p>'; });
  }

  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-share-base]'))) {
      $('#modal').classList.add('hidden');
      go('community/share/' + b.dataset.shareBase);
    } else if ((b = e.target.closest('[data-like]'))) {
      Store.toggleLike(b.dataset.like).then(function () { openShared(b.dataset.like); if (communityTab === 'feed') renderFeed(); })
        .catch(function (err) { msg('#modal-msg', err.message); });
    } else if ((b = e.target.closest('[data-copy-link]'))) {
      var link = location.origin + location.pathname + '#community/r/' + b.dataset.copyLink;
      (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject())
        .then(function () { msg('#modal-msg', 'Đã sao chép link!'); })
        .catch(function () { msg('#modal-msg', link); });
      if (!Store.cloud) $('#modal-msg').textContent += ' (Lưu ý: đang ở chế độ lưu trên trình duyệt, người khác chưa mở được link này.)';
    } else if ((b = e.target.closest('[data-delete-recipe]'))) {
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Bấm lần nữa để xoá'; return; }
      Store.deleteRecipe(b.dataset.deleteRecipe).then(function () {
        $('#modal').classList.add('hidden'); renderFeed();
      }).catch(function (err) { msg('#modal-msg', err.message); });
    } else if ((b = e.target.closest('[data-delete-image]'))) {
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Xoá?'; return; }
      Store.deleteImage(b.dataset.deleteImage).then(loadImages).then(renderPhotos)
        .catch(function (err) { msg('#photo-msg', err.message); });
    }
  });

  // ----- Form chia sẻ -----
  function copyBase() {
    var d = dishByName($('#share-base').value);
    var f = $('#form-share');
    if (!d) { $('#share-base-msg').textContent = 'Chọn một món trong danh sách gợi ý trước nhé.'; return; }
    f.ingredients.value = C.ingredientsToText(d.ing.map(function (i) { return [i[0], i[1] * (+f.servings.value || 1), i[2]]; }));
    f.steps.value = C.stepsToText(d.steps);
    if (!f.title.value) f.title.value = d.name + ' (biến tấu)';
    if (!f.time.value) f.time.value = d.time;
    $('#share-base-msg').textContent = 'Đã chép công thức gốc của "' + d.name + '". Hãy sửa theo cách nấu của bạn.';
  }
  $('#share-copy-base').addEventListener('click', copyBase);
  $('#share-base').addEventListener('change', function () {
    var d = dishByName(this.value);
    $('#share-base-msg').textContent = d ? 'Món gốc: ' + d.name : (this.value ? 'Không có món này trong danh sách, công thức sẽ được đăng như món mới.' : '');
  });
  $('#form-share').photo.addEventListener('change', function () {
    var file = this.files[0], img = $('#share-preview');
    if (!file) { img.classList.add('hidden'); return; }
    img.src = URL.createObjectURL(file); img.classList.remove('hidden');
  });
  $('#form-share').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this, user = Auth.current();
    var base = dishByName($('#share-base').value);
    var built = C.buildRecipe({
      title: f.title.value, description: f.description.value, baseDishId: base ? base.id : null,
      ingredientsText: f.ingredients.value, stepsText: f.steps.value,
      servings: f.servings.value, time: f.time.value, kcal: f.kcal.value
    }, user && user.display);
    if (built.errors.length) { msg('#share-msg', built.errors.join(' ')); return; }
    $('#share-submit').disabled = true;
    msg('#share-msg', 'Đang đăng…');
    Store.addRecipe(built.recipe, f.photo.files[0]).then(function (r) {
      f.reset(); $('#share-base').value = ''; $('#share-preview').classList.add('hidden');
      msg('#share-msg', ''); $('#share-base-msg').textContent = '';
      go('community/r/' + r.id);
    }).catch(function (err) { msg('#share-msg', err.message); })
      .then(function () { $('#share-submit').disabled = false; });
  });

  // ----- Kho ảnh món & gia vị -----
  $('#photo-kind').addEventListener('change', function () {
    var dish = this.value === 'dish';
    $('#photo-key-label').textContent = dish ? 'Món ăn' : 'Nguyên liệu / gia vị';
    $('#photo-key').setAttribute('list', dish ? 'dish-names' : 'ingredient-names');
    $('#photo-key').placeholder = dish ? 'Gõ tên món' : 'VD: Nước mắm, Hoa hồi, Sả';
    $('#photo-key').value = '';
  });
  $('#form-photo').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = this, kind = f.kind.value, name = f.key.value.trim(), key;
    if (kind === 'dish') {
      var d = dishByName(name);
      if (!d) { msg('#photo-msg', 'Hãy chọn đúng tên món trong danh sách gợi ý.'); return; }
      key = d.id;
    } else {
      key = C.normalize(name);
      if (key.length < 2) { msg('#photo-msg', 'Nhập tên nguyên liệu / gia vị.'); return; }
    }
    msg('#photo-msg', 'Đang tải ảnh lên…');
    Store.addImage(kind, key, f.photo.files[0]).then(function () {
      f.photo.value = ''; f.key.value = '';
      msg('#photo-msg', 'Đã thêm ảnh, cảm ơn bạn!');
      return loadImages();
    }).then(renderPhotos).catch(function (err) { msg('#photo-msg', err.message); });
  });
  $('#photo-filter').addEventListener('change', function () { renderPhotos(); });

  var ingNameByKey = null;
  function ingName(key) {
    if (!ingNameByKey) {
      ingNameByKey = {};
      DISHES.forEach(function (d) { d.ing.forEach(function (i) { ingNameByKey[C.normalize(i[0])] = i[0]; }); });
    }
    return ingNameByKey[key] || key;
  }
  function renderPhotos() {
    var grid = $('#photo-grid');
    grid.innerHTML = '<p class="muted">Đang tải…</p>';
    Store.listImages($('#photo-filter').value || undefined).then(function (list) {
      if (!list.length) { grid.innerHTML = '<p class="muted">Chưa có ảnh nào. Hãy góp ảnh đầu tiên!</p>'; return; }
      grid.innerHTML = list.map(function (x) {
        var d = x.kind === 'dish' ? L.findDish(x.key) : null;
        var title = d ? d.name : ingName(x.key);
        return '<figure class="photo"><img src="' + safeUrl(x.url) + '" alt="' + esc(title) + '" loading="lazy">' +
          '<figcaption>' + (d ? '<button class="link" data-dish="' + esc(d.id) + '">' + esc(title) + '</button>' : '🧂 ' + esc(title)) +
          '<span class="tiny muted">👤 ' + esc(x.authorName || '') + '</span>' +
          (x.mine ? '<button class="link danger" data-delete-image="' + esc(x.id) + '">Xoá</button>' : '') + '</figcaption></figure>';
      }).join('');
    }).catch(function (err) { grid.innerHTML = '<p class="warn">Không tải được ảnh: ' + esc(err.message) + '</p>'; });
  }

  // ---------------- Khởi động ----------------
  pantry = (function () { try { return Auth.current() ? (Auth.getData('pantry') || []) : []; } catch (e) { return []; } })();
  renderChips();
  var lastFamily = Auth.current() && Auth.getData('familyOpts');
  if (lastFamily) {
    var f = $('#form-family');
    f.members.value = lastFamily.members; f.days.value = lastFamily.days;
    f.minBudget.value = lastFamily.minBudget; if (isFinite(lastFamily.maxBudget)) f.maxBudget.value = lastFamily.maxBudget;
  }
  go((location.hash || '#home').slice(1) || 'home');
  loadImages();
})();
