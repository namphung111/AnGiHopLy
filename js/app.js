(function () {
  var L = window.FoodLogic;
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  var CAT_LABEL = { sang: 'Bữa sáng', man: 'Món mặn', canh: 'Canh', rau: 'Rau / Xào', tinhbot: 'Tinh bột' };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // ---------------- Điều hướng ----------------
  function go(page) {
    var user = Auth.current();
    if (!user) page = 'auth';
    else if (page === 'auth') page = 'home';
    $$('.page').forEach(function (p) { p.classList.add('hidden'); });
    $('#page-' + page).classList.remove('hidden');
    $('#nav').classList.toggle('hidden', !user);
    $$('#nav [data-go]').forEach(function (b) { b.classList.toggle('active', b.dataset.go === page); });
    if (user) {
      $('#who').textContent = '👤 ' + user.display;
      $('#hello').textContent = 'Xin chào, ' + user.display + '! Hôm nay ăn gì nhỉ?';
    }
    if (page === 'healthy') restoreHealthy();
    if (location.hash !== '#' + page) history.replaceState(null, '', '#' + page);
    window.scrollTo(0, 0);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-go]');
    if (t) { e.preventDefault(); go(t.dataset.go); }
    var d = e.target.closest('[data-dish]');
    if (d) { e.preventDefault(); openRecipe(d.dataset.dish, +(d.dataset.servings || 1)); }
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
    p.then(function () { location.hash = '#home'; location.reload(); })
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
      '<span class="dish-emoji">' + d.emoji + '</span>' +
      '<span class="dish-info"><strong>' + esc(d.name) + '</strong>' +
      '<span class="tiny muted">' + CAT_LABEL[d.cat] + ' · ' + d.kcal + ' kcal · ' + d.time + ' phút</span>' +
      (extra || '') + '</span></button>';
  }

  function openRecipe(id, servings) {
    var d = L.findDish(id); if (!d) return;
    servings = servings || 1;
    var ing = d.ing.map(function (i) {
      return '<li><span>' + esc(i[0]) + (L.isPantry(i[0]) ? ' <em class="tiny muted">(gia vị)</em>' : '') + '</span><span>' + L.formatQty(i[1] * servings) + ' ' + esc(i[2]) + '</span></li>';
    }).join('');
    var steps = d.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('#modal-body').innerHTML =
      '<div class="recipe-head"><span class="big-emoji">' + d.emoji + '</span><div><h2>' + esc(d.name) + '</h2>' +
      '<div class="badges"><span class="badge">' + CAT_LABEL[d.cat] + '</span>' +
      '<span class="badge">🔥 ' + d.kcal + ' kcal/người</span><span class="badge">💪 ' + d.protein + 'g đạm</span>' +
      '<span class="badge">⏱ ' + d.time + ' phút</span><span class="badge">💰 ~' + L.formatVND(d.price * servings) + '</span>' +
      (d.healthy ? '<span class="badge green">Lành mạnh</span>' : '') + '</div></div></div>' +
      '<h3>Nguyên liệu (' + servings + ' người)</h3><ul class="ing">' + ing + '</ul>' +
      '<h3>Cách nấu</h3><ol class="steps">' + steps + '</ol>';
    $('#modal').classList.remove('hidden');
  }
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
        return '<li class="' + (x.pantry ? 'muted' : '') + '"><span>' + esc(x.name) + (x.pantry ? ' <em class="tiny">(gia vị)</em>' : '') + '</span><span>' + L.formatQty(x.qty) + ' ' + esc(x.unit) + '</span></li>';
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
})();
