// Chạy: npm test (dùng node:test có sẵn, không cần cài thêm)
const test = require('node:test');
const assert = require('node:assert');
const L = require('../js/logic.js');
const { DISHES } = require('../js/data.js');

function seeded(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

test('dữ liệu món ăn hợp lệ', () => {
  const ids = new Set();
  for (const d of DISHES) {
    assert.ok(!ids.has(d.id), 'trùng id ' + d.id); ids.add(d.id);
    assert.ok(['sang', 'man', 'canh', 'rau', 'tinhbot'].includes(d.cat), d.id);
    assert.ok(d.kcal > 0 && d.price > 0 && d.ing.length && d.steps.length, d.id);
  }
});

test('BMR/TDEE theo Mifflin-St Jeor', () => {
  const p = { sex: 'male', age: 25, height: 170, weight: 70, activity: 'sedentary', deficit: 300 };
  assert.strictEqual(L.calcBMR(p), 1643); // 700 + 1062.5 - 125 + 5 = 1642.5
  assert.strictEqual(L.calcTDEE(p), Math.round(1643 * 1.2));
  const t = L.calcTarget(p);
  assert.strictEqual(t.target, t.tdee - 300);
});

test('không để mục tiêu calo xuống dưới ngưỡng an toàn', () => {
  const t = L.calcTarget({ sex: 'female', age: 40, height: 150, weight: 45, activity: 'sedentary', deficit: 750 });
  assert.strictEqual(t.target, 1200);
  assert.ok(t.clamped);
});

test('thực đơn giảm cân gần với mục tiêu và chỉ dùng món lành mạnh', () => {
  const plan = L.planHealthyDay(1600, seeded(7));
  assert.strictEqual(plan.meals.length, 3);
  assert.ok(Math.abs(plan.total - 1600) < 250, 'tổng ' + plan.total);
  plan.meals.forEach(m => m.dishes.forEach(d => assert.ok(d.healthy, d.id)));
  const mainIds = plan.meals.slice(1).map(m => m.dishes[0].id);
  assert.notStrictEqual(mainIds[0], mainIds[1]);
});

test('lịch mâm cơm nằm trong khoảng giá', () => {
  const plan = L.planFamily({ members: 4, minBudget: 100000, maxBudget: 200000, days: 7, meals: ['trua', 'toi'] }, seeded(3));
  assert.ok(plan.ok);
  assert.strictEqual(plan.days.length, 7);
  plan.days.forEach(d => d.meals.forEach(m => {
    assert.ok(m.cost >= 100000 && m.cost <= 200000, m.cost);
    assert.deepStrictEqual(m.dishes.map(x => x.cat), ['man', 'canh', 'rau']);
  }));
  // Hai bữa liên tiếp không trùng món mặn
  const mains = plan.days.flatMap(d => d.meals.map(m => m.dishes[0].id));
  for (let i = 1; i < mains.length; i++) assert.notStrictEqual(mains[i], mains[i - 1]);
});

test('báo lỗi khi ngân sách quá thấp', () => {
  const plan = L.planFamily({ members: 4, minBudget: 0, maxBudget: 20000, days: 3 });
  assert.strictEqual(plan.ok, false);
  assert.ok(plan.range.min > 20000);
});

test('danh sách đi chợ nhân theo số người', () => {
  const plan = L.planFamily({ members: 2, maxBudget: 1e9, days: 1, meals: ['toi'] }, seeded(1));
  const list = L.shoppingList(plan);
  const dish = plan.days[0].meals[0].dishes[0];
  const first = dish.ing[0];
  const item = list.find(x => x.name === first[0] && x.unit === first[2]);
  assert.ok(item.qty >= first[1] * 2);
});

test('gợi ý theo nguyên liệu, gõ không dấu vẫn được', () => {
  const res = L.suggestByIngredients(['trung ga', 'ca chua']);
  assert.ok(res.length > 0);
  assert.strictEqual(res[0].missing.length, 0);
  assert.ok(res.some(r => r.dish.id === 'canh-trung-ca-chua'));
});

test('chọn món ngẫu nhiên theo bộ lọc', () => {
  for (let i = 0; i < 20; i++) {
    assert.ok(L.randomDish('healthy').healthy);
    assert.strictEqual(L.randomDish('canh').cat, 'canh');
  }
});

test('định dạng tiền VND', () => {
  assert.strictEqual(L.formatVND(150000), '150.000 đ');
});
