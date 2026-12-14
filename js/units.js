/*
 * Quy đổi đơn vị nguyên liệu: lưu theo gam (g) cho dễ tính giá và đi chợ,
 * hiển thị kèm số lượng quy ước, VD: "8 g (≈ 2 tép)", "40 g (≈ 1 củ)".
 *
 * COUNT_UNITS[tên không dấu] = [[đơn vị, số gam mỗi đơn vị], ...] xếp từ nhỏ đến lớn.
 * Số gam: cà chua, chanh, dưa leo, cà tím, su su, khổ qua, đậu bắp, khoai lang, mướp lấy theo khối lượng gói ÷ số quả
 * ghi trên Bách Hóa Xanh (14/12/2026); các loại còn lại là khối lượng trung bình thường dùng, chỉ mang tính ước lượng.
 * Những thứ thường mua theo cái/quả (trứng, bánh tráng, ổ bánh mì, lá gói bánh...) giữ nguyên đơn vị đếm.
 */
(function (root) {
  var COUNT_UNITS = {
    'toi': [['tép', 4], ['củ', 40]],
    'hanh tim': [['củ', 8]],
    'hanh la': [['nhánh', 8]],
    'hanh tay': [['củ', 150]],
    'ca chua': [['quả', 80]],
    'ca chua bi': [['quả', 12]],
    'sa': [['cây', 20]],
    'ot': [['quả', 4]],
    'ot chuong': [['quả', 180]],
    'gung': [['lát', 3], ['củ nhỏ', 25], ['củ', 50]],
    'chanh': [['quả', 75]],
    'la chanh': [['lá', 0.5]],
    'dau phu': [['bìa', 150]],
    'nam huong': [['cái', 3]],
    'nam dong co': [['cái', 3]],
    'chao': [['miếng', 15]],
    'hoa hoi': [['cái', 1]],
    'que': [['thanh', 5]],
    'la lot': [['lá', 1.5]],
    'dau bap': [['quả', 23]],
    'sau': [['quả', 15]],
    'tao do': [['quả', 4]],
    'chuoi': [['quả', 120]],
    'chuoi xanh': [['quả', 150]],
    'khe chua': [['quả', 150]],
    'kho qua': [['quả', 125]],
    'bap (ngo)': [['trái', 300]],
    'ngo nep': [['bắp', 300]],
    'bap cai': [['lá', 30]],
    'la gung': [['lá', 2]],
    'dua leo': [['quả', 130]],
    'ca rot': [['củ', 150]],
    'khoai tay': [['củ', 150]],
    'ca tim': [['quả', 130]],
    'su su': [['quả', 200]],
    'khoai lang': [['củ', 140]],
    'muop': [['quả', 250]]
  };
  // Viết tắt cách gọi khác về cùng một khoá
  var ALIAS = { 'bap': 'bap (ngo)' };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }

  function unitsFor(name) {
    var k = norm(name);
    return COUNT_UNITS[k] || COUNT_UNITS[ALIAS[k]] || null;
  }

  /*
   * Chuẩn hoá 1 nguyên liệu [tên, số lượng, đơn vị] -> [tên, gam, 'g'] nếu biết quy đổi.
   * Giữ nguyên nếu đã là g/ml hoặc không có quy đổi.
   */
  function toGrams(ing) {
    var units = unitsFor(ing[0]);
    if (!units || ing[2] === 'g' || ing[2] === 'ml') return ing;
    var u = units.filter(function (x) { return x[0] === ing[2]; })[0];
    if (!u) return ing;
    return [ing[0], Math.round(ing[1] * u[1] * 10) / 10, 'g'];
  }

  function fmt(n) {
    var r = n >= 10 ? Math.round(n) : Math.round(n * 2) / 2; // số nhỏ làm tròn 0,5
    return String(r).replace('.', ',');
  }

  // Số lượng quy ước kèm theo, VD "≈ 2 tép" hoặc "≈ 1,5 củ" (dùng đơn vị lớn nhất mà đạt ít nhất 1)
  function approxCount(name, grams) {
    var units = unitsFor(name);
    if (!units || !(grams > 0)) return '';
    var pick = units[0];
    units.forEach(function (u) { if (grams / u[1] >= 1) pick = u; });
    var c = grams / pick[1];
    if (c < 0.25) return '';
    return '≈ ' + fmt(c) + ' ' + pick[0];
  }

  // Chuỗi hiển thị số lượng, VD "8 g (≈ 2 tép)", "200 ml", "2 quả"
  function formatQty(ing, factor) {
    var q = ing[1] * (factor || 1);
    var main = fmt(q) + (ing[2] ? ' ' + ing[2] : '');
    if (ing[2] === 'g') {
      if (q >= 1000) main = String(Math.round(q / 100) / 10).replace('.', ',') + ' kg';
      var a = approxCount(ing[0], q);
      if (a) main += ' (' + a + ')';
    } else if (ing[2] === 'ml' && q >= 1000) {
      main = String(Math.round(q / 100) / 10).replace('.', ',') + ' lít';
    }
    return main;
  }

  var api = { COUNT_UNITS: COUNT_UNITS, unitsFor: unitsFor, toGrams: toGrams, approxCount: approxCount, formatQty: formatQty };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FoodUnits = api;
})(this);
