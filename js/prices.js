/*
 * Giá nguyên liệu tham khảo theo Bách Hóa Xanh (bachhoaxanh.com), giá niêm yết ngày 14/12/2026,
 * không tính khuyến mãi tạm thời. Đơn vị: đồng / 1 g (hoặc 1 ml), hoặc đồng / 1 cái với hàng bán theo cái.
 * Giá món = tổng (định lượng × đơn giá) của từng nguyên liệu. Nguyên liệu chưa có giá Bách Hóa Xanh
 * thì dùng đơn giá ước tính theo nhóm (thịt, hải sản, rau...) ở DEFAULTS bên dưới.
 */
(function (root) {
  var SOURCE = { name: 'Bách Hóa Xanh', url: 'https://www.bachhoaxanh.com/', date: '14/12/2026' };

  // [đơn giá, 'g' (đồng/g hoặc đồng/ml) | 'cai' (đồng/cái), tên sản phẩm]
  var PRICES = {"hanh la":[78,"g","Hành lá"],
    "toi":[83,"g","Tỏi"],
    "ca chua":[40,"g","Cà chua"],
    "nuoc mam":[73.33,"g","Nước mắm"],
    "tom":[220,"g","Tôm"],
    "sa":[31,"g","Sả"],
    "dau an":[62,"g","Dầu ăn"],
    "ca rot":[35.33,"g","Cà rốt"],
    "hanh tim":[80,"g","Hành tím"],
    "trung ga":[2800,"cai","Trứng gà"],
    "thit nac bam":[127.5,"g","Thịt nạc băm"],
    "thit nac vai bam":[127.5,"g","Thịt nạc vai băm"],
    "hanh tay":[37.67,"g","Hành tây"],
    "thit ba chi":[153,"g","Thịt ba chỉ"],
    "gung":[35.6,"g","Gừng"],
    "bun tuoi":[19.2,"g","Bún tươi"],
    "ot":[114,"g","Ớt"],
    "thit ga":[95,"g","Thịt gà"],
    "rau ram":[82,"g","Rau răm"],
    "dau phu":[48.21,"g","Đậu phụ"],
    "thit bo":[317,"g","Thịt bò"],
    "duong":[37.5,"g","Đường"],
    "gao te":[31.8,"g","Gạo tẻ"],
    "nam huong":[760,"g","Nấm hương"],
    "dua leo":[35,"g","Dưa leo"],
    "suon non":[182,"g","Sườn non"],
    "moc nhi":[292,"g","Mộc nhĩ"],
    "gia do":[30,"g","Giá đỗ"],
    "muc ong":[363.33,"g","Mực ống"],
    "nuoc tuong":[40,"g","Nước tương"],
    "gao nep":[44,"g","Gạo nếp"],
    "rau muong":[15,"g","Rau muống"],
    "banh trang":[125,"g","Bánh tráng"],
    "nam rom":[130,"g","Nấm rơm"],
    "he":[70,"g","Hẹ"],
    "ca loc":[93,"g","Cá lóc"],
    "nghe tuoi":[44,"g","Nghệ tươi"],
    "tom kho":[1050,"g","Tôm khô"],
    "chanh":[38.67,"g","Chanh"],
    "xa lach":[59.67,"g","Xà lách"],
    "uc ga":[107,"g","Ức gà"],
    "bot nang":[34.25,"g","Bột năng"],
    "dau xanh":[106.67,"g","Đậu xanh"],
    "bot gao":[52.5,"g","Bột gạo"],
    "dau hao":[75.47,"g","Dầu hào"],
    "rau mui":[90,"g","Rau mùi"],
    "bap cai":[16,"g","Bắp cải"],
    "nuoc cot dua":[78.75,"g","Nước cốt dừa"],
    "cai ngot":[15,"g","Cải ngọt"],
    "cha lua":[156,"g","Chả lụa"],
    "tieu":[470,"g","Tiêu"],
    "giam":[47.25,"g","Giấm"],
    "bi do":[15.9,"g","Bí đỏ"],
    "muop":[19.4,"g","Mướp"],
    "ot chuong":[59.8,"g","Ớt chuông"],
    "tia to":[71,"g","Tía tô"],
    "ca tim":[23.6,"g","Cà tím"],
    "lap xuong":[270,"g","Lạp xưởng"],
    "khoai lang":[33.2,"g","Khoai lang"],
    "dui ga":[110,"g","Đùi gà"],
    "bap bo":[279,"g","Bắp bò"],
    "gio heo":[112,"g","Giò heo"],
    "ca basa":[135,"g","Cá basa"],
    "dau bap":[48.8,"g","Đậu bắp"],
    "mong toi":[15,"g","Mồng tơi"],
    "nam kim cham":[73.33,"g","Nấm kim châm"],
    "khoai tay":[31.8,"g","Khoai tây"],
    "cai thia":[20,"g","Cải thìa"],
    "ngo ngot":[32,"g","Ngô ngọt"],
    "kho qua":[36.8,"g","Khổ qua"],
    "su su":[13.2,"g","Su su"],
    "bot mi":[33.6,"g","Bột mì"],
    "muoi":[8,"g","Muối"],
    "mam tom":[133.64,"g","Mắm tôm"]};

  // Nguyên liệu cùng loại dùng chung giá
  var ALIAS = {
    'thit nac': 'thit nac bam', 'thit nac vai': 'thit nac bam', 'thit nac than': 'thit nac bam',
    'thit bo bam': 'thit bo', 'thit than bo': 'thit bo', 'rau song': 'rau ram', 'rau thom': 'rau ram',
    'rau om': 'rau ram', 'ngo gai': 'rau mui', 'hanh phi': 'hanh tim', 'com nguoi': null, 'com trang': null,
    'dau o liu': 'dau an', 'cai xanh': 'cai ngot', 'cai chip': 'cai thia', 'nam dong co': 'nam huong',
    'nam meo': 'moc nhi', 'trung vit': 'trung ga', 'ca ro phi': 'ca basa', 'ca dieu hong': 'ca basa',
    'chan gio': 'gio heo', 'mong gio': 'gio heo', 'bi xanh': 'bi do', 'bau': 'muop', 'ngo nep': 'ngo ngot',
    'bap (ngo)': 'ngo ngot', 'bun soi to': 'bun tuoi', 'bun soi nho': 'bun tuoi', 'bun la': 'bun tuoi'
  };

  // Đơn giá ước tính theo nhóm khi chưa có giá cụ thể (đồng/g, đồng/ml, đồng/cái)
  var DEFAULTS = [
    [/^(com nguoi|com trang|com gao lut)/, 14],
    [/^nam bo/, 260],                                                     // nạm bò (tránh khớp nhầm "nấm")
    [/^cua dong/, 120],                                                   // cua đồng rẻ hơn cua biển
    [/^(tiet|huyet)/, 35],
    [/^(xuong|duoi heo)/, 55],                                            // xương ống, xương bò để ninh nước dùng                          // cơm đã nấu (~2,2 g cơm / 1 g gạo)
    [/^(bo|thit bo|bap bo|de|thit de|thit trau)/, 320],
    [/^(tom|muc|cua|ghe|so|hau|ngheu|ngao|hen|oc|trai|bach tuoc|sua|chao tom|cha muc)/, 220],
    [/^(ca hoi|ca mu|ca thu|ca ngu)/, 260],
    [/^(ca|cha ca|mam ca)/, 110],
    [/^(thit|suon|gio|chan gio|long|gan|tim|cat|bi heo|mo|xuong|lap xuong|xuc xich|pate|cha|nem|gio song|ruoc)/, 150],
    [/^(ga|dui ga|canh ga|uc ga|me ga|long ga|vit|ngan|thit vit|thit ngan|ech|thit ech|chim|luon)/, 130],
    [/^(nam)/, 110],
    [/^(bun|banh pho|banh canh|hu tieu|mi|mien|banh uot|banh cuon|soi)/, 25],
    [/^(gao|bot|yen mach)/, 40],
    [/^(lac|dau phong|hat|vung|me|dau xanh|dau den|dau do)/, 90],
    [/^(mam|tuong|sa te|chao|me chua|nuoc mau|ngu vi|bot ca ri|gia vi|thuoc bac|hoa hoi|que)/, 120],
    [/^(nuoc dua|nuoc cot|sua|bia|ruou)/, 40],
    [/^(mat ong|bo)/, 250]
  ];
  var DEFAULT_PER_G = 35;   // rau củ quả khác
  var DEFAULT_PER_PIECE = { 'bánh tráng': 1200, 'bánh mì': 5000, 'quả': 3000, 'lá': 150, 'cái': 2000, 'con': 15000, 'gói': 25000 };

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }

  // Trả về { cost, known } cho 1 nguyên liệu [tên, sl, đv]; known = có giá Bách Hóa Xanh
  function ingredientCost(ing) {
    var k = norm(ing[0]), q = +ing[1] || 0, unit = ing[2];
    var key = k in ALIAS ? ALIAS[k] : k;
    var p = key && PRICES[key];
    if (p) {
      if (p[1] === 'cai') return { cost: unit === 'g' ? q / 55 * p[0] : q * p[0], known: true }; // trứng ~55 g/quả
      if (unit === 'g' || unit === 'ml') return { cost: q * p[0], known: true };
    }
    if (unit === 'g' || unit === 'ml') {
      for (var i = 0; i < DEFAULTS.length; i++) if (DEFAULTS[i][0].test(k)) return { cost: q * DEFAULTS[i][1], known: false };
      return { cost: q * DEFAULT_PER_G, known: false };
    }
    var per = DEFAULT_PER_PIECE[norm(ing[0]).indexOf('banh trang') === 0 ? 'bánh tráng' : norm(ing[0]).indexOf('banh mi') === 0 ? 'bánh mì' : unit];
    return { cost: q * (per || 3000), known: false };
  }

  // Chi phí nguyên liệu 1 khẩu phần, làm tròn 500 đ
  function dishCost(dish) {
    var total = 0, known = 0, all = 0;
    dish.ing.forEach(function (i) {
      var c = ingredientCost(i);
      total += c.cost; all += c.cost; if (c.known) known += c.cost;
    });
    return { price: Math.max(1000, Math.round(total / 500) * 500), knownShare: all ? known / all : 0 };
  }

  var api = { SOURCE: SOURCE, PRICES: PRICES, ingredientCost: ingredientCost, dishCost: dishCost, norm: norm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FoodPrices = api;
})(this);
