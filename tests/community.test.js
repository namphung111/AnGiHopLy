// Kiểm thử dữ liệu 500 món và các hàm của tính năng chia sẻ công thức
const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/community.js');
const L = require('../js/logic.js');
const { DISHES } = require('../js/data.js');

test('có đúng 500 món, không trùng tên', () => {
  assert.strictEqual(DISHES.length, 500);
  const names = new Set(DISHES.map(d => C.normalize(d.name)));
  assert.strictEqual(names.size, 500);
  for (const cat of ['sang', 'man', 'canh', 'rau', 'tinhbot']) assert.ok(L.byCat(cat).length > 0, cat);
  for (const d of DISHES) {
    for (const i of d.ing) assert.ok(i[0] && i[1] > 0 && i[2], d.id + ' ' + JSON.stringify(i));
    assert.ok(d.steps.every(s => typeof s === 'string' && s.length > 5), d.id);
  }
});

test('lên lịch mâm cơm với 500 món vẫn nhanh và không lặp món mặn liền nhau', () => {
  const t = Date.now();
  const plan = L.planFamily({ members: 5, minBudget: 150000, maxBudget: 250000, days: 14, meals: ['trua', 'toi'] });
  assert.ok(Date.now() - t < 2000);
  assert.ok(plan.ok);
  const mains = plan.days.flatMap(d => d.meals.map(m => m.dishes[0].id));
  assert.strictEqual(mains.length, 28);
  assert.ok(new Set(mains).size >= 20, 'món mặn đa dạng');
  plan.days.forEach(d => d.meals.forEach(m => assert.ok(m.cost >= 150000 && m.cost <= 250000)));
});

test('đọc nguyên liệu nhiều kiểu viết', () => {
  const ing = C.parseIngredientLines('Thịt ba chỉ - 500 g\n- Trứng vịt: 6 quả\nNước dừa 500ml\n2 quả cà chua\nMuối\n\n');
  assert.deepStrictEqual(ing, [
    ['Thịt ba chỉ', 500, 'g'], ['Trứng vịt', 6, 'quả'], ['Nước dừa', 500, 'ml'], ['cà chua', 2, 'quả'], ['Muối', 0, '']
  ]);
  assert.deepStrictEqual(C.parseIngredientLines('Dầu hào - 1,5 muỗng'), [['Dầu hào', 1.5, 'muỗng']]);
});

test('đọc các bước nấu, bỏ số thứ tự', () => {
  assert.deepStrictEqual(C.parseSteps('1. Ướp thịt\nBước 2: Kho lửa nhỏ\n- Rắc tiêu\n'), ['Ướp thịt', 'Kho lửa nhỏ', 'Rắc tiêu']);
});

test('kiểm tra công thức trước khi đăng', () => {
  const bad = C.buildRecipe({ title: 'a', ingredientsText: '', stepsText: '' }, '');
  assert.strictEqual(bad.errors.length, 4);
  const ok = C.buildRecipe({ title: 'Thịt kho nước dừa', ingredientsText: 'Thịt - 500 g', stepsText: 'Kho', servings: '999', kcal: 'abc', baseDishId: 'thit-kho-trung' }, 'Nam');
  assert.deepStrictEqual(ok.errors, []);
  assert.strictEqual(ok.recipe.servings, 50);
  assert.strictEqual(ok.recipe.kcal, null);
  assert.strictEqual(ok.recipe.authorName, 'Nam');
});

test('so sánh nguyên liệu với món gốc', () => {
  const base = L.findDish('thit-kho-trung');
  const variant = base.ing.filter(i => i[0] !== 'Đường').concat([['Trứng cút', 10, 'quả']]);
  const d = C.diffIngredients(base.ing, variant);
  assert.deepStrictEqual(d.added, ['Trứng cút']);
  assert.deepStrictEqual(d.removed, ['Đường']);
});

test('lọc và tìm công thức không cần dấu', () => {
  const list = [
    { id: 1, title: 'Thịt kho nước dừa', authorName: 'Lan', ingredients: [['Thịt ba chỉ', 1, 'kg']], baseDishId: 'thit-kho-trung', likes: 1, createdAt: '2026-01-01' },
    { id: 2, title: 'Canh chua chay', authorName: 'Minh', ingredients: [['Đậu phụ', 1, 'bìa']], likes: 5, createdAt: '2026-02-01' }
  ];
  assert.deepStrictEqual(C.filterRecipes(list, { q: 'nuoc dua' }).map(r => r.id), [1]);
  assert.deepStrictEqual(C.filterRecipes(list, { q: 'dau phu' }).map(r => r.id), [2]);
  assert.deepStrictEqual(C.filterRecipes(list, { baseDishId: 'thit-kho-trung' }).map(r => r.id), [1]);
  assert.deepStrictEqual(C.filterRecipes(list, {}).map(r => r.id), [2, 1]);
  assert.deepStrictEqual(C.filterRecipes(list, { sort: 'top' }).map(r => r.id), [2, 1]);
});

test('tra cứu món theo tên không dấu', () => {
  const res = C.searchDishes(DISHES, 'bun bo');
  assert.ok(res.some(d => d.name === 'Bún bò Huế'));
  assert.strictEqual(C.searchDishes(DISHES, '').length, 0);
});

test('tỏi, hành, cà chua… tính theo gam kèm số lượng quy ước', () => {
  const U = require('../js/units.js');
  assert.deepStrictEqual(U.toGrams(['Tỏi', 3, 'tép']), ['Tỏi', 12, 'g']);
  assert.strictEqual(U.formatQty(['Tỏi', 12, 'g']), '12 g (≈ 3 tép)');
  assert.strictEqual(U.formatQty(['Tỏi', 12, 'g'], 4), '48 g (≈ 1 củ)');
  assert.strictEqual(U.formatQty(['Thịt ba chỉ', 1200, 'g']), '1,2 kg');
  // Sau khi nạp dữ liệu, nguyên liệu nào có quy đổi thì đều đã tính bằng gam
  const left = DISHES.flatMap(d => d.ing).filter(i => U.unitsFor(i[0]) && i[2] !== 'g');
  assert.deepStrictEqual(left.map(i => i[0] + ' ' + i[2]), []);
});

test('15 món có cách nấu chuẩn theo Bách Hóa Xanh, kèm link nguồn', () => {
  const { DISHES } = require('../js/data.js');
  const B = require('../js/bhx-recipes.js');
  const ids = Object.keys(B.RECIPES);
  assert.equal(ids.length, 15);
  ids.forEach(id => {
    const d = DISHES.find(x => x.id === id);
    assert.ok(d, 'thiếu món ' + id);
    assert.match(d.ref, /^https:\/\/www\.bachhoaxanh\.com\//);
    assert.ok(d.steps.length >= 4 && d.price >= 5000 && d.price <= 80000, id + ' ' + d.price);
  });
});

test('Bữa trưa và tối trong thực đơn lành mạnh luôn kèm cơm trắng', () => {
  for (let k = 0; k < 20; k++) {
    const plan = L.planHealthyDay(1800);
    plan.meals.filter(m => m.key !== 'sang').forEach(m => {
      const carbs = m.dishes.filter(d => d.cat === 'tinhbot').map(d => d.id);
      assert.deepEqual(carbs, ['com-trang-1-chen']);
    });
  }
});
