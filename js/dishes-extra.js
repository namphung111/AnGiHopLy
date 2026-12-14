/*
 * Bổ sung ~455 món Việt (gộp với js/data.js thành 500 món).
 * Mỗi món viết gọn một dòng:
 *   [tên, emoji, cách nấu, kcal, đạm (g), giá/người (VND), thời gian (phút), lành mạnh (1/0), 'nguyên liệu', 'mẹo riêng (tuỳ chọn)']
 * Nguyên liệu: 'Tên số_lượng đơn_vị|Tên số_lượng đơn_vị' (định lượng cho 1 người).
 * Các bước nấu được sinh từ mẫu theo "cách nấu" (kho, xào, canh...) + mẹo riêng của từng món.
 * Mẹo bắt đầu bằng '!' thì thay hẳn các bước mẫu, các bước ngăn nhau bởi '|'.
 */
(function (root) {
  var PANTRY_WORDS = ['muoi', 'nuoc mam', 'duong', 'tieu', 'dau an', 'hanh tim', 'toi', 'ot', 'nuoc tuong', 'dau hao', 'giam', 'hanh la', 'gung', 'rau thom', 'rau mui', 'chanh', 'dau o liu'];

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

  function parseIng(str) {
    return str.split('|').map(function (part) {
      var m = part.trim().match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(.+)$/);
      if (!m) return [part.trim(), 1, 'phần'];
      return [m[1].trim(), parseFloat(m[2].replace(',', '.')), m[3].trim()];
    });
  }

  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function list(arr) {
    if (!arr.length) return '';
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(', ') + ' và ' + arr[arr.length - 1];
  }

  // Mẫu các bước nấu theo cách chế biến. a = nguyên liệu chính, o = nguyên liệu phụ, t = thời gian.
  var T = {
    kho: function (a, o, t) {
      return ['Sơ chế ' + a + ', cắt miếng vừa ăn, ướp với nước mắm, chút đường, tiêu, hành tím và tỏi băm khoảng 20 phút.',
        'Thắng chút nước màu (hoặc phi thơm hành tỏi), cho ' + a + ' vào đảo cho săn' + (o ? ', thêm ' + o : '') + '.',
        'Đổ nước xấp mặt, kho lửa nhỏ khoảng ' + Math.max(10, t - 10) + ' phút đến khi chín mềm và nước sánh lại, nêm lại cho vừa ăn.'];
    },
    rim: function (a, o) {
      return ['Sơ chế ' + a + ', để ráo, ướp chút nước mắm, đường, tiêu 15 phút.',
        'Phi thơm hành tỏi, cho ' + a + ' vào đảo đến khi se mặt' + (o ? ', thêm ' + o : '') + '.',
        'Rim lửa nhỏ, đảo thường xuyên đến khi nước sốt keo lại bám đều, rắc tiêu, hành lá.'];
    },
    xao: function (a, o) {
      return ['Sơ chế ' + a + ', thái miếng mỏng vừa ăn, ướp chút nước mắm, tiêu, tỏi băm 10 phút.' + (o ? ' Chuẩn bị ' + o + '.' : ''),
        'Phi thơm tỏi, xào ' + a + ' lửa lớn đến khi vừa chín tới thì trút ra đĩa.',
        (o ? 'Cho ' + o + ' vào xào chín tới, đổ ' + a + ' vào đảo đều' : 'Cho lại vào chảo đảo nhanh') + ', nêm nước mắm hoặc dầu hào vừa ăn rồi tắt bếp.'];
    },
    xaorau: function (a, o) {
      return ['Nhặt, rửa sạch ' + a + ', cắt khúc vừa ăn, để ráo' + (o ? '; chuẩn bị ' + o : '') + '.',
        'Phi thơm tỏi với chút dầu, cho ' + a + (o ? ' và ' + o : '') + ' vào xào lửa lớn, đảo nhanh tay 2–3 phút.',
        'Nêm chút muối hoặc dầu hào vừa ăn, tắt bếp khi rau còn xanh giòn.'];
    },
    chien: function (a, o) {
      return ['Sơ chế ' + a + ', thấm thật khô, ướp chút muối, tiêu khoảng 15 phút' + (o ? '; chuẩn bị ' + o : '') + '.',
        'Đun nóng dầu, chiên ' + a + ' lửa vừa đến khi vàng giòn đều hai mặt (có thể dùng nồi chiên không dầu cho ít béo).',
        'Vớt ra giấy thấm dầu, dọn ra đĩa kèm rau sống và nước chấm.'];
    },
    nuong: function (a, o) {
      return ['Sơ chế ' + a + ', ướp với ' + (o ? o + ', ' : '') + 'nước mắm, chút đường, tỏi, tiêu ít nhất 30 phút cho thấm.',
        'Nướng trên than hoa hoặc nồi chiên không dầu/lò nướng ở 180–200°C, trở mặt giữa chừng, quét thêm nước ướp.',
        'Nướng đến khi chín vàng, xém cạnh thơm; ăn kèm rau sống, dưa leo và nước chấm.'];
    },
    hap: function (a, o) {
      return ['Sơ chế ' + a + ', rửa sạch, để ráo, ướp chút muối, tiêu.',
        'Xếp ' + a + ' vào đĩa' + (o ? ' cùng ' + o : '') + ', đặt vào xửng hấp khi nước đã sôi.',
        'Hấp đến khi chín, rắc hành lá, tiêu; ăn nóng kèm nước chấm.'];
    },
    luoc: function (a, o) {
      return ['Rửa sạch ' + a + (o ? ', chuẩn bị ' + o : '') + '.',
        'Cho ' + a + ' vào nồi nước sôi có chút muối, luộc vừa chín tới.',
        'Vớt ra, để ráo (với rau có thể thả vào nước lạnh cho giữ màu), dọn kèm nước chấm.'];
    },
    rang: function (a, o) {
      return ['Sơ chế ' + a + ', cắt miếng vừa ăn, để thật ráo.',
        'Cho ' + a + ' vào chảo nóng (ít dầu), đảo lửa vừa đến khi săn và xém cạnh' + (o ? ', thêm ' + o : '') + '.',
        'Nêm nước mắm, chút đường, đảo đến khi khô ráo, thơm, rắc hành lá và tiêu.'];
    },
    sot: function (a, o) {
      return ['Sơ chế ' + a + ', cắt miếng vừa ăn, ướp chút muối, tiêu; chiên hoặc áp chảo sơ cho se mặt.',
        'Làm sốt: phi thơm hành tỏi, cho ' + (o || 'cà chua') + ' vào đảo nhuyễn, thêm chút nước, nêm nước mắm, đường cho vừa.',
        'Cho ' + a + ' vào rim trong sốt lửa nhỏ 5–10 phút cho thấm, rắc hành lá.'];
    },
    om: function (a, o, t) {
      return ['Sơ chế ' + a + ', cắt miếng, ướp gia vị 20 phút.',
        'Phi thơm hành tỏi, xào săn ' + a + ', thêm ' + (o || 'gia vị') + ' rồi đổ nước xâm xấp.',
        'Om lửa nhỏ khoảng ' + Math.max(15, t - 15) + ' phút đến khi mềm, nước sệt lại, nêm vừa ăn.'];
    },
    canh: function (a, o) {
      return ['Sơ chế ' + a + ' (thịt, tôm thì băm hoặc ướp chút muối, hạt nêm).' + (o ? ' Rửa sạch, cắt ' + o + '.' : ''),
        'Phi thơm hành, cho ' + a + ' vào xào sơ, đổ khoảng 300 ml nước mỗi người, đun sôi và hớt bọt.',
        (o ? 'Cho ' + o + ' vào nấu đến khi vừa chín' : 'Nấu thêm vài phút') + ', nêm nước mắm, muối vừa ăn, rắc hành lá, tiêu.'];
    },
    canhchua: function (a, o) {
      return ['Sơ chế ' + a + ', ướp chút nước mắm, tiêu. Rửa sạch, cắt ' + (o || 'rau') + '.',
        'Đun sôi nước, cho phần tạo vị chua (me, sấu, dứa, cà chua…) vào nấu, lọc bỏ bã nếu cần.',
        'Cho ' + a + ' vào nấu chín, thêm rau, nêm nước mắm, chút đường cho chua ngọt hài hoà; rắc rau thơm, ớt.'];
    },
    ham: function (a, o, t) {
      return ['Chần ' + a + ' qua nước sôi cho sạch, rửa lại.',
        'Hầm ' + a + ' với nước lửa nhỏ khoảng ' + Math.max(20, t - 15) + ' phút (nồi áp suất nhanh hơn), hớt bọt thường xuyên.',
        (o ? 'Cho ' + o + ' vào hầm đến khi mềm' : 'Hầm đến khi mềm') + ', nêm muối, nước mắm vừa ăn, rắc hành ngò.'];
    },
    nom: function (a, o) {
      return ['Sơ chế, thái sợi hoặc thái mỏng ' + a + (o ? ', chuẩn bị ' + o : '') + '.',
        'Pha nước trộn: nước mắm, nước cốt chanh hoặc giấm, chút đường, tỏi ớt băm theo tỉ lệ chua ngọt vừa miệng.',
        'Trộn đều nguyên liệu với nước trộn, để 5–10 phút cho thấm, rắc rau thơm, lạc rang (nếu có).'];
    },
    muoi: function (a, o) {
      return ['Rửa sạch ' + a + (o ? ', ' + o : '') + ', cắt miếng, phơi hoặc để thật ráo nước.',
        'Pha nước muối (hoặc nước mắm, giấm, đường) nấu sôi để nguội.',
        'Xếp vào hũ sạch, đổ ngập nước, đậy kín để 1–3 ngày đến khi chua vừa ăn; bảo quản ngăn mát.'];
    },
    nuocdung: function (a, o, t) {
      return ['Nấu nước dùng: hầm xương hoặc ' + a + ' với hành tím, gừng nướng khoảng ' + Math.max(30, t - 15) + ' phút, hớt bọt, nêm muối, nước mắm.',
        'Chuẩn bị ' + (o || 'rau, hành, gia vị') + '.',
        'Trụng sợi (bún/phở/mì) cho nóng, xếp vào tô cùng phần thịt, chan nước dùng sôi, ăn kèm rau sống, chanh, ớt.'];
    },
    tron: function (a, o) {
      return ['Chuẩn bị ' + a + (o ? ', ' + o : '') + '; phần đạm xào hoặc nướng chín, thái vừa ăn.',
        'Pha nước sốt trộn: nước mắm, chanh, chút đường, tỏi ớt (hoặc xì dầu, dầu hào).',
        'Trụng sợi cho mềm, xếp rau, thịt lên trên, rưới sốt, rắc lạc rang và hành phi, trộn đều khi ăn.'];
    },
    cuon: function (a, o) {
      return ['Chuẩn bị ' + a + (o ? ', ' + o : '') + ': nấu chín phần đạm, rửa sạch rau sống, để ráo.',
        'Làm ẩm bánh tráng (hoặc dùng bánh phở), xếp rau, bún và nhân lên, cuộn chặt tay.',
        'Pha nước chấm (mắm nêm, tương hoặc nước mắm chua ngọt), dọn ăn ngay.'];
    },
    chao: function (a, o, t) {
      return ['Vo gạo, rang sơ cho thơm rồi nấu với nhiều nước (khoảng 1 gạo : 10 nước) lửa nhỏ ' + Math.max(20, t - 10) + ' phút đến khi nhừ.',
        'Sơ chế ' + a + ', nấu chín hoặc xào sơ với hành, nêm vừa ăn.',
        'Cho ' + a + (o ? ' và ' + o : '') + ' vào nồi cháo, nấu thêm vài phút, múc ra tô, rắc hành lá, tiêu, gừng.'];
    },
    xoi: function (a, o) {
      return ['Vo sạch ' + a + ', ngâm 4–6 tiếng (hoặc qua đêm), để ráo, trộn chút muối.',
        'Đồ xôi bằng xửng hấp khoảng 30–40 phút, giữa chừng xới đều và vẩy chút nước' + (o ? '; chuẩn bị ' + o : '') + '.',
        'Khi xôi chín dẻo, trộn hoặc rắc phần ăn kèm lên trên, dọn nóng.'];
    },
    banh: function (a, o) {
      return ['Chuẩn bị bột/vỏ bánh từ ' + a + ' theo tỉ lệ, để bột nghỉ 15–30 phút.',
        'Làm nhân: xào chín ' + (o || 'nhân') + ', nêm vừa ăn.',
        'Tạo hình, hấp hoặc đổ/chiên bánh đến khi chín, dọn kèm nước chấm.'];
    },
    com: function (a, o) {
      return ['Dùng cơm nguội (hạt khô, tơi), chuẩn bị ' + a + (o ? ', ' + o : '') + '.',
        'Xào chín phần đạm và rau củ, trút ra.',
        'Phi thơm tỏi, cho cơm vào đảo lửa lớn đến khi hạt săn, thêm nguyên liệu đã xào, nêm nước mắm hoặc xì dầu, đảo đều.'];
    },
    lau: function (a, o, t) {
      return ['Nấu nước lẩu từ xương/' + a + ' với gia vị đặc trưng khoảng ' + Math.max(20, t - 20) + ' phút, nêm chua cay mặn ngọt vừa miệng.',
        'Chuẩn bị ' + (o || 'rau, nấm, thịt') + ' cùng rau ăn kèm, xếp ra đĩa.',
        'Đặt nồi lẩu lên bếp, nhúng thịt, hải sản và rau vào ăn dần cùng bún hoặc mì.'];
    },
    banhmi: function (a, o) {
      return ['Nướng lại ổ bánh mì cho giòn vỏ.',
        'Chuẩn bị nhân: ' + a + (o ? ', ' + o : '') + '.',
        'Rạch bánh, phết pate/bơ (nếu có), kẹp nhân cùng dưa góp, rau thơm, rưới chút xì dầu, ớt.'];
    },
    don: function (a, o) {
      return ['Rửa sạch ' + a + (o ? ', chuẩn bị ' + o : '') + '.',
        'Nấu chín theo cách đơn giản nhất (hấp, luộc hoặc nấu nồi cơm điện).',
        'Dùng nóng, ăn kèm các món mặn trong bữa.'];
    }
  };

  var STARCH = /^(bun|banh pho|banh canh|banh da|hu tieu|mi |mi$|mien|gao|com|banh mi|banh trang|soi |xoi trang|bot gao|yen mach)/;
  var SKIP_STARCH = ['nuocdung', 'tron', 'chao', 'com', 'lau', 'banhmi', 'cuon'];

  function makeSteps(method, ing, time, tip) {
    if (tip && tip.charAt(0) === '!') return tip.slice(1).split('|');
    var main = ing.filter(function (i) { return PANTRY_WORDS.indexOf(norm(i[0])) < 0; }).map(function (i) { return lower(i[0]); });
    // Với món nước, cháo, cơm, lẩu, bánh mì: nguyên liệu chính để mô tả là phần đạm/rau, không phải sợi/gạo/bánh
    if (SKIP_STARCH.indexOf(method) >= 0) {
      var rest = main.filter(function (n) { return !STARCH.test(norm(n)); });
      if (rest.length) main = rest;
    }
    var a = main[0] || lower(ing[0][0]);
    var o = list(main.slice(1, 4));
    var steps = (T[method] || T.don)(a, o, time);
    if (tip) steps.push(tip);
    return steps;
  }

  var OUT = [];
  function G(cat, rows) {
    rows.forEach(function (r) {
      var ing = parseIng(r[8]);
      OUT.push({
        id: slug(r[0]), name: r[0], emoji: r[1], cat: cat, method: r[2],
        kcal: r[3], protein: r[4], price: r[5], time: r[6], healthy: !!r[7],
        ing: ing, steps: makeSteps(r[2], ing, r[6], r[9])
      });
    });
  }

  // ======================= MÓN MẶN =======================
  G('man', [
    // --- Thịt lợn ---
    ['Thịt rang cháy cạnh', '🥓', 'rang', 390, 18, 22000, 25, 0, 'Thịt ba chỉ 120 g|Hành tím 2 củ|Nước mắm 10 ml|Đường 5 g', 'Thái thịt mỏng, rang cho mỡ tiết ra và cạnh xém vàng rồi mới nêm, cuối cùng cho hành tím vào đảo thơm.'],
    ['Thịt kho tiêu', '🥘', 'kho', 360, 20, 22000, 40, 0, 'Thịt nạc vai 120 g|Tiêu 2 g|Hành tím 2 củ|Nước mắm 15 ml', 'Kho đến khi nước sệt bám vào thịt, rắc nhiều tiêu xay trước khi tắt bếp.'],
    ['Thịt kho dưa cải', '🥘', 'kho', 380, 18, 22000, 50, 0, 'Thịt ba chỉ 110 g|Dưa cải chua 100 g|Hành tím 1 củ|Nước mắm 10 ml', 'Vắt bớt nước chua của dưa, kho chung với thịt lửa liu riu để dưa ngấm vị béo.'],
    ['Thịt kho củ cải', '🥘', 'kho', 330, 18, 20000, 45, 0, 'Thịt ba chỉ 100 g|Củ cải trắng 120 g|Hành tím 1 củ|Nước mắm 10 ml', 'Cho củ cải vào sau khi thịt đã kho 15 phút để củ cải mềm mà không nát.'],
    ['Thịt kho măng', '🥘', 'kho', 340, 18, 24000, 60, 0, 'Thịt ba chỉ 100 g|Măng tươi 120 g|Hành tím 1 củ|Nước mắm 10 ml', 'Luộc măng 2–3 nước cho hết đắng, xả lạnh rồi mới kho cùng thịt.'],
    ['Thịt kho đậu phụ', '🥘', 'kho', 350, 22, 18000, 35, 0, 'Thịt ba chỉ 80 g|Đậu phụ 1 bìa|Hành lá 1 nhánh|Nước mắm 10 ml', 'Rán sơ đậu cho vàng mặt trước khi kho để đậu không bị vỡ.'],
    ['Mắm ruốc xào thịt', '🥓', 'xao', 400, 18, 20000, 20, 0, 'Thịt ba chỉ 100 g|Mắm ruốc 15 g|Sả 2 cây|Ớt 1 quả|Đường 5 g', 'Pha mắm ruốc với chút nước và đường, xào cùng sả ớt băm đến khi khô sệt, ăn kèm dưa leo, rau luộc.'],
    ['Thịt nướng sả', '🍢', 'nuong', 330, 22, 24000, 45, 0, 'Thịt nạc vai 130 g|Sả 2 cây|Mật ong 5 ml|Nước mắm 10 ml'],
    ['Chả lá lốt', '🌿', 'chien', 330, 17, 22000, 35, 0, 'Thịt nạc vai băm 100 g|Lá lốt 15 lá|Hành tím 1 củ|Nước mắm 5 ml', 'Trộn thịt băm với hành tím, tiêu; cuộn vào lá lốt (mặt bóng ra ngoài), áp chảo ít dầu đến khi chín vàng.'],
    ['Chả trứng hấp', '🥚', 'hap', 290, 20, 16000, 35, 1, 'Thịt nạc băm 70 g|Trứng gà 2 quả|Miến 10 g|Mộc nhĩ 3 g|Nấm hương 2 cái', 'Ngâm mềm miến, mộc nhĩ, nấm, băm nhỏ; trộn với thịt và trứng (giữ 1 lòng đỏ để quét mặt), hấp 25 phút.'],
    ['Thịt băm sốt cà chua', '🍅', 'sot', 280, 18, 16000, 20, 1, 'Thịt nạc băm 100 g|Cà chua 2 quả|Hành lá 1 nhánh'],
    ['Sườn non ram mặn', '🍖', 'rim', 420, 22, 32000, 40, 0, 'Sườn non 150 g|Hành tím 2 củ|Tỏi 3 tép|Nước mắm 15 ml|Đường 10 g', 'Chần sườn, chiên sơ cho vàng rồi mới ram với nước mắm đường đến khi sệt bóng.'],
    ['Sườn cốt lết nướng', '🍖', 'nuong', 420, 28, 30000, 50, 0, 'Sườn cốt lết 150 g|Sả 1 cây|Mật ong 10 ml|Hành tím 1 củ|Nước mắm 15 ml', 'Đập mỏng miếng sườn, ướp sả, mật ong, nước mắm, dầu hào qua đêm cho thấm như sườn cơm tấm.'],
    ['Sườn xào sả ớt', '🌶️', 'xao', 410, 22, 30000, 35, 0, 'Sườn non 150 g|Sả 2 cây|Ớt 1 quả|Tỏi 2 tép'],
    ['Sườn kho thơm', '🍍', 'kho', 400, 22, 32000, 45, 0, 'Sườn non 150 g|Dứa 80 g|Hành tím 1 củ|Nước mắm 10 ml', 'Dứa (thơm) cho vào giữa chừng để sườn mềm và có vị chua ngọt tự nhiên.'],
    ['Sườn hấp tàu xì', '🍖', 'hap', 380, 22, 32000, 40, 0, 'Sườn non 150 g|Tàu xì (đậu đen lên men) 10 g|Tỏi 3 tép|Dầu hào 10 ml', 'Ướp sườn chặt nhỏ với tàu xì, tỏi phi, dầu hào, chút bột năng 30 phút rồi hấp 25 phút.'],
    ['Thịt xào dưa chua', '🥬', 'xao', 330, 16, 18000, 20, 0, 'Thịt ba chỉ 100 g|Dưa cải chua 120 g|Cà chua 1 quả'],
    ['Thịt heo quay giòn bì', '🥩', 'nuong', 480, 20, 30000, 90, 0, 'Thịt ba chỉ 150 g|Ngũ vị hương 2 g|Muối hột 10 g|Giấm 10 ml', '!Luộc sơ miếng thịt 10 phút, dùng dao/xiên châm thật nhiều lỗ lên bì.|Ướp phần thịt (không ướp bì) với ngũ vị hương, muối, tiêu; lau giấm lên bì, để tủ lạnh không đậy qua đêm cho khô bì.|Phủ muối lên bì, nướng 160°C 40 phút, bỏ lớp muối rồi nướng 200–220°C thêm 20 phút đến khi bì nổ giòn.'],
    ['Chả giò', '🌯', 'chien', 420, 16, 22000, 50, 0, 'Thịt nạc băm 80 g|Bánh tráng 4 cái|Miến 15 g|Mộc nhĩ 3 g|Cà rốt 30 g|Trứng gà 0.5 quả', '!Ngâm mềm miến, mộc nhĩ; băm nhỏ, trộn với thịt, cà rốt bào, trứng, tiêu, nước mắm.|Cuộn nhân vào bánh tráng (nhúng qua nước có chút giấm đường) thật chặt tay.|Chiên lửa vừa đến khi vàng giòn, ăn kèm bún, rau sống và nước mắm chua ngọt.'],
    ['Giò heo kho nấm đông cô', '🍄', 'kho', 450, 26, 35000, 70, 0, 'Giò heo 180 g|Nấm đông cô 5 cái|Hành tím 1 củ|Nước mắm 15 ml', 'Chần giò heo với gừng cho sạch, kho lửa nhỏ đến khi da trong và mềm, thêm nấm đã ngâm vào 15 phút cuối.'],
    ['Thịt nấu đông', '🧊', 'kho', 350, 22, 28000, 90, 0, 'Chân giò 150 g|Mộc nhĩ 5 g|Nấm hương 3 cái|Hạt tiêu 2 g|Nước mắm 10 ml', '!Chần chân giò, thái miếng, ướp nước mắm, tiêu, hành tím 30 phút.|Đảo săn rồi ninh với nước lửa nhỏ 60 phút, thêm mộc nhĩ, nấm thái sợi, hớt sạch váng mỡ.|Múc ra bát, để nguội rồi để tủ lạnh qua đêm cho đông lại, ăn kèm dưa hành.'],
    ['Lòng lợn xào dưa chua', '🥬', 'xao', 330, 20, 25000, 30, 0, 'Lòng lợn 120 g|Dưa cải chua 100 g|Cà chua 1 quả|Gừng 1 lát', 'Bóp lòng với muối, giấm, gừng cho sạch mùi, chần sơ rồi mới xào.'],
    ['Gan lợn xào hành tây', '🧅', 'xao', 230, 22, 15000, 15, 0, 'Gan lợn 100 g|Hành tây 1 củ|Tỏi 2 tép', 'Ngâm gan với sữa hoặc nước muối loãng 15 phút cho bớt tanh; xào lửa thật lớn và nhanh để gan không bị bở.'],
    ['Xíu mại sốt cà', '🍅', 'sot', 380, 20, 22000, 40, 0, 'Thịt nạc vai băm 110 g|Củ đậu 40 g|Cà chua 2 quả|Hành tím 1 củ', 'Trộn thịt băm với củ đậu băm, vo viên, hấp chín 15 phút rồi mới rim trong sốt cà; ăn kèm bánh mì.'],
    ['Thịt heo xào sả ớt', '🌶️', 'xao', 320, 22, 20000, 20, 0, 'Thịt nạc vai 120 g|Sả 2 cây|Ớt 1 quả|Hành tím 1 củ'],
    ['Thịt heo xào nấm', '🍄', 'xao', 270, 22, 22000, 20, 1, 'Thịt nạc thăn 110 g|Nấm rơm 80 g|Hành lá 1 nhánh'],
    ['Ba chỉ chiên nước mắm', '🥓', 'chien', 450, 18, 22000, 25, 0, 'Thịt ba chỉ 120 g|Tỏi 3 tép|Nước mắm 15 ml|Đường 8 g', 'Chiên thịt vàng giòn, đổ bớt dầu, cho nước mắm đường tỏi vào đảo đến khi sốt keo bám đều miếng thịt.'],
    ['Thịt nạc xào mộc nhĩ cà rốt', '🥕', 'xao', 250, 22, 18000, 20, 1, 'Thịt nạc thăn 110 g|Mộc nhĩ 5 g|Cà rốt 50 g|Hành tây 0.5 củ'],
    ['Thịt băm hấp trứng muối', '🥚', 'hap', 330, 22, 20000, 35, 0, 'Thịt nạc băm 100 g|Trứng vịt muối 1 quả|Nấm hương 2 cái', 'Trộn thịt băm với nấm, lòng trắng trứng muối, ép dẹt ra đĩa, đặt lòng đỏ lên trên rồi hấp 25 phút.'],
    ['Thịt nạc rim nước mắm', '🥩', 'rim', 280, 24, 20000, 30, 0, 'Thịt nạc vai 120 g|Hành tím 2 củ|Nước mắm 15 ml|Đường 5 g'],
    ['Ba chỉ nướng muối ớt', '🔥', 'nuong', 470, 18, 24000, 40, 0, 'Thịt ba chỉ 130 g|Ớt 2 quả|Muối hột 5 g|Sả 1 cây'],
    ['Thịt chưng mắm tép', '🦐', 'rang', 380, 18, 20000, 30, 0, 'Thịt ba chỉ 100 g|Mắm tép 15 g|Sả 1 cây|Ớt 1 quả', 'Thịt thái hạt lựu rang cho ra mỡ, cho sả, ớt, mắm tép (pha cùng đường, chanh) vào chưng lửa nhỏ đến khi sánh.'],
    ['Thịt xào ớt chuông', '🫑', 'xao', 260, 21, 22000, 20, 1, 'Thịt nạc thăn 110 g|Ớt chuông 1 quả|Hành tây 0.5 củ'],
    ['Thịt viên chiên', '🧆', 'chien', 380, 20, 20000, 30, 0, 'Thịt nạc vai băm 110 g|Hành tím 1 củ|Trứng gà 0.5 quả|Bột năng 10 g', 'Quết thịt với trứng, bột năng, hành, tiêu cho dẻo, vo viên nhỏ rồi chiên vàng đều.'],
    ['Thịt lợn xào ngô non', '🌽', 'xao', 260, 20, 20000, 20, 1, 'Thịt nạc thăn 100 g|Ngô non 80 g|Cà rốt 30 g'],
    ['Thịt heo kho nghệ', '🟡', 'kho', 360, 20, 22000, 45, 0, 'Thịt ba chỉ 110 g|Nghệ tươi 10 g|Hành tím 1 củ|Nước mắm 15 ml', 'Món Huế: ướp thịt với nghệ giã nhỏ, kho đến khi thịt vàng óng, nước kho sệt.'],
    ['Thịt heo nướng mật ong', '🍯', 'nuong', 350, 24, 24000, 50, 0, 'Thịt nạc vai 130 g|Mật ong 15 ml|Tỏi 3 tép|Nước tương 10 ml'],
    ['Thịt heo chiên xù', '🍤', 'chien', 430, 24, 22000, 30, 0, 'Thịt nạc thăn 120 g|Bột chiên xù 30 g|Trứng gà 1 quả|Bột mì 15 g', 'Đập mỏng thịt, lăn lần lượt qua bột mì, trứng, bột chiên xù rồi chiên ngập dầu đến khi vàng.'],
    ['Thịt xá xíu', '🍖', 'nuong', 380, 24, 26000, 60, 0, 'Thịt nạc vai 130 g|Gia vị xá xíu 10 g|Mật ong 10 ml|Tỏi 2 tép', 'Ướp thịt nguyên khối qua đêm; nướng 200°C khoảng 35 phút, phết nước ướp 2–3 lần cho bóng đỏ, thái mỏng.'],
    ['Giả cầy', '🍲', 'om', 480, 26, 38000, 90, 0, 'Chân giò 180 g|Riềng 30 g|Mẻ 20 g|Mắm tôm 5 g|Nghệ tươi 10 g|Sả 1 cây', 'Thui vàng bì chân giò, ướp riềng, mẻ, mắm tôm, nghệ ít nhất 1 tiếng trước khi om; ăn kèm bún, lá mơ.'],
    // --- Gà ---
    ['Gà xào sả ớt', '🐔', 'xao', 320, 28, 26000, 30, 0, 'Thịt gà 150 g|Sả 2 cây|Ớt 1 quả|Hành tím 1 củ|Nước mắm 10 ml'],
    ['Cánh gà chiên nước mắm', '🍗', 'chien', 430, 26, 28000, 30, 0, 'Cánh gà 180 g|Tỏi 3 tép|Nước mắm 15 ml|Đường 8 g', 'Chiên cánh gà vàng giòn, sau đó đảo nhanh với nước mắm, đường, tỏi phi đến khi sốt bám đều.'],
    ['Gà nướng mật ong', '🍯', 'nuong', 380, 30, 30000, 60, 0, 'Đùi gà 200 g|Mật ong 15 ml|Tỏi 3 tép|Nước tương 10 ml'],
    ['Đùi gà nướng lá chanh', '🍋', 'nuong', 340, 30, 30000, 50, 1, 'Đùi gà 200 g|Lá chanh 5 lá|Sả 1 cây|Nước mắm 10 ml', 'Bỏ bớt da gà để giảm béo; nướng nồi chiên không dầu 180°C 25 phút, lật mặt giữa chừng.'],
    ['Gà hấp hành', '🐔', 'hap', 300, 32, 28000, 40, 1, 'Thịt gà 180 g|Hành lá 3 nhánh|Gừng 3 lát', 'Hấp gà 25–30 phút; phi hành lá với chút dầu nóng rưới lên khi gà vừa chín.'],
    ['Gà om nấm', '🍄', 'om', 330, 30, 30000, 45, 1, 'Thịt gà 150 g|Nấm hương 5 cái|Nấm rơm 50 g|Hành tím 1 củ'],
    ['Gà rô ti', '🍗', 'om', 420, 30, 30000, 50, 0, 'Đùi gà 200 g|Nước dừa 100 ml|Tỏi 3 tép|Nước tương 10 ml', 'Chiên vàng da gà rồi rô ti với nước dừa, xì dầu đến khi nước sốt sệt bóng, màu cánh gián.'],
    ['Gà xé phay', '🥗', 'nom', 280, 30, 28000, 40, 1, 'Thịt gà 150 g|Hành tây 0.5 củ|Rau răm 15 g|Chanh 0.5 quả', 'Luộc gà, xé sợi; ngâm hành tây thái mỏng vào nước đá cho giòn, trộn với muối tiêu chanh và rau răm.'],
    ['Gà kho nghệ', '🟡', 'kho', 340, 28, 26000, 40, 0, 'Thịt gà 150 g|Nghệ tươi 10 g|Hành tím 1 củ|Nước mắm 10 ml'],
    ['Gà nướng muối ớt', '🌶️', 'nuong', 360, 30, 30000, 50, 0, 'Đùi gà 200 g|Muối hột 5 g|Ớt 2 quả|Sả 1 cây'],
    ['Mề gà xào hành tỏi', '🧅', 'xao', 220, 26, 18000, 20, 1, 'Mề gà 130 g|Hành tây 0.5 củ|Tỏi 3 tép|Gừng 1 lát', 'Thái mề mỏng, khía hoa, bóp gừng muối cho sạch rồi xào nhanh lửa lớn để giòn.'],
    ['Gà chiên giòn', '🍗', 'chien', 480, 28, 28000, 40, 0, 'Đùi gà 200 g|Bột chiên giòn 30 g|Tỏi 2 tép', 'Ướp gà rồi lăn bột chiên giòn hai lần (ướt – khô), chiên lửa vừa 12–15 phút đến khi vàng.'],
    ['Ức gà xào rau củ', '🥦', 'xao', 230, 30, 24000, 20, 1, 'Ức gà 120 g|Bông cải xanh 60 g|Cà rốt 40 g|Ớt chuông 0.5 quả'],
    ['Cà ri gà', '🍛', 'om', 480, 28, 32000, 50, 0, 'Thịt gà 150 g|Khoai lang 80 g|Nước cốt dừa 80 ml|Bột cà ri 10 g|Sả 1 cây', 'Xào gà với sả, bột cà ri cho thơm, thêm nước và khoai, om mềm rồi đổ nước cốt dừa; ăn với bánh mì hoặc bún.'],
    ['Gà sốt chua ngọt', '🍗', 'sot', 400, 26, 26000, 30, 0, 'Thịt gà 150 g|Cà chua 1 quả|Dứa 50 g|Ớt chuông 0.5 quả'],
    ['Gà xào nấm hương', '🍄', 'xao', 280, 28, 26000, 25, 1, 'Thịt gà 140 g|Nấm hương 6 cái|Hành tây 0.5 củ'],
    ['Gà kho sả', '🐔', 'kho', 340, 28, 26000, 40, 0, 'Thịt gà 150 g|Sả 3 cây|Ớt 1 quả|Nước mắm 10 ml'],
    ['Gà hấp muối hột', '🧂', 'hap', 330, 32, 30000, 60, 1, 'Thịt gà 200 g|Muối hột 100 g|Lá chanh 5 lá|Sả 2 cây', '!Lau khô gà, ướp chút muối tiêu, nhét sả đập dập và lá chanh vào bụng gà.|Rang nóng muối hột, trải một lớp dưới nồi, bọc gà bằng giấy bạc đặt lên rồi phủ muối kín.|Đậy nắp, để lửa nhỏ 40–50 phút đến khi gà chín; xé gà chấm muối tiêu chanh.'],
    ['Gà xào hạt điều', '🥜', 'xao', 380, 28, 30000, 25, 0, 'Ức gà 130 g|Hạt điều 20 g|Ớt chuông 0.5 quả|Hành tây 0.5 củ'],
    // --- Vịt, ngan, ếch, lươn... ---
    ['Vịt kho gừng', '🦆', 'kho', 420, 24, 32000, 50, 0, 'Thịt vịt 160 g|Gừng 20 g|Hành tím 1 củ|Nước mắm 15 ml'],
    ['Vịt om sấu', '🦆', 'om', 430, 24, 34000, 60, 0, 'Thịt vịt 160 g|Sấu 3 quả|Khoai sọ 80 g|Rau muống 50 g', 'Xào săn vịt, đổ nước om cùng sấu đến khi mềm, thêm khoai sọ; dầm sấu ra cho chua nhẹ, ăn kèm rau muống chẻ.'],
    ['Vịt luộc chấm mắm gừng', '🦆', 'luoc', 400, 26, 32000, 50, 0, 'Thịt vịt 180 g|Gừng 20 g|Nước mắm 15 ml|Rau răm 10 g', 'Luộc vịt với gừng, sả lửa nhỏ 40 phút; giã gừng ớt pha nước mắm chanh đường làm nước chấm.'],
    ['Vịt nấu chao', '🦆', 'om', 470, 26, 38000, 60, 0, 'Thịt vịt 160 g|Chao 2 miếng|Khoai môn 80 g|Sả 1 cây|Nước dừa 100 ml', 'Ướp vịt với chao, sả; xào săn rồi nấu với nước dừa, cho khoai môn chiên sơ vào; ăn kèm bún và rau muống.'],
    ['Ngan xào sả ớt', '🌶️', 'xao', 380, 26, 32000, 30, 0, 'Thịt ngan 150 g|Sả 2 cây|Ớt 1 quả|Hành tây 0.5 củ'],
    ['Vịt xáo măng', '🦆', 'om', 400, 26, 34000, 60, 0, 'Thịt vịt 150 g|Măng tươi 100 g|Hành lá 1 nhánh|Nước mắm 10 ml', 'Măng luộc kỹ, vịt xào săn rồi nấu lửa nhỏ với măng đến khi măng ngấm mỡ vịt.'],
    ['Chim cút chiên bơ', '🐦', 'chien', 380, 26, 30000, 30, 0, 'Chim cút 2 con|Bơ 10 g|Tỏi 3 tép|Nước tương 10 ml'],
    ['Ếch xào sả ớt', '🐸', 'xao', 260, 26, 32000, 25, 1, 'Thịt ếch 150 g|Sả 2 cây|Ớt 1 quả|Hành tây 0.5 củ'],
    ['Ếch om chuối đậu', '🐸', 'om', 380, 24, 34000, 50, 0, 'Thịt ếch 130 g|Chuối xanh 1 quả|Đậu phụ 0.5 bìa|Mẻ 15 g|Nghệ tươi 5 g|Tía tô 10 g', 'Chuối xanh gọt vỏ ngâm nước muối, đậu rán vàng; om cùng ếch đã ướp nghệ, mẻ, mắm tôm; rắc tía tô, lá lốt.'],
    ['Lươn xào sả ớt', '🐍', 'xao', 300, 24, 40000, 30, 0, 'Lươn 150 g|Sả 2 cây|Ớt 1 quả|Rau răm 10 g', 'Làm sạch nhớt lươn bằng tro bếp hoặc muối giấm, cắt khúc rồi xào lửa lớn.'],
    ['Dê xào lăn', '🐐', 'xao', 380, 28, 55000, 30, 0, 'Thịt dê 150 g|Sả 2 cây|Bột cà ri 5 g|Nước cốt dừa 30 ml|Lá lốt 5 lá'],
    // --- Bò ---
    ['Bò lúc lắc', '🥩', 'xao', 380, 30, 45000, 20, 0, 'Thịt thăn bò 150 g|Ớt chuông 1 quả|Hành tây 0.5 củ|Bơ 10 g', 'Cắt bò hạt lựu to, áp chảo thật nóng với bơ cho xém ngoài, tái hồng bên trong, lắc chảo đều tay.'],
    ['Bò xào hành tây', '🧅', 'xao', 300, 28, 38000, 15, 1, 'Thịt bò 120 g|Hành tây 1 củ|Tỏi 2 tép'],
    ['Bò lá lốt', '🌿', 'nuong', 380, 24, 38000, 40, 0, 'Thịt bò băm 100 g|Thịt ba chỉ băm 30 g|Lá lốt 15 lá|Sả 1 cây', 'Trộn bò băm với mỡ/ba chỉ, sả băm, hành; cuộn lá lốt, xiên que nướng than hoặc áp chảo; chấm mắm nêm.'],
    ['Bò xào giá', '🌱', 'xao', 260, 26, 35000, 15, 1, 'Thịt bò 110 g|Giá đỗ 120 g|Hẹ 20 g'],
    ['Bò xào khổ qua', '🥒', 'xao', 260, 26, 36000, 20, 1, 'Thịt bò 110 g|Khổ qua 120 g|Tỏi 2 tép'],
    ['Bò sốt vang', '🍷', 'om', 450, 30, 45000, 90, 0, 'Bắp bò 150 g|Cà rốt 60 g|Rượu vang đỏ 50 ml|Cà chua 1 quả|Hoa hồi 1 cái|Quế 1 thanh', 'Ướp bò với rượu vang, hoa hồi, quế; xào săn, om lửa nhỏ cùng cà chua 60 phút, thêm cà rốt; ăn kèm bánh mì.'],
    ['Bò tái chanh', '🍋', 'nom', 260, 30, 45000, 25, 1, 'Thịt thăn bò 130 g|Chanh 2 quả|Hành tây 0.5 củ|Rau răm 10 g|Lạc rang 10 g', 'Thái bò thật mỏng, bóp với nước cốt chanh đến khi bò tái trắng, vắt bớt nước rồi trộn hành tây, rau thơm, lạc.'],
    ['Bò xào rau muống', '🥬', 'xao', 280, 26, 35000, 15, 1, 'Thịt bò 100 g|Rau muống 150 g|Tỏi 3 tép'],
    ['Bò xào dứa', '🍍', 'xao', 300, 26, 36000, 20, 1, 'Thịt bò 110 g|Dứa 80 g|Cà chua 1 quả|Hành tây 0.5 củ'],
    ['Bò cuộn nấm kim châm', '🍄', 'nuong', 330, 26, 40000, 30, 0, 'Thịt bò thái mỏng 120 g|Nấm kim châm 80 g|Hành lá 2 nhánh', 'Cuộn nấm kim châm bằng lát bò mỏng, áp chảo hoặc nướng 8–10 phút, rưới sốt dầu hào.'],
    ['Bò xào đậu cô ve', '🫛', 'xao', 280, 26, 35000, 20, 1, 'Thịt bò 110 g|Đậu cô ve 100 g|Tỏi 2 tép'],
    ['Bò nhúng giấm', '🍲', 'lau', 420, 34, 60000, 40, 0, 'Thịt thăn bò 150 g|Giấm gạo 30 ml|Nước dừa 200 ml|Sả 2 cây|Bánh tráng 4 cái|Rau sống 80 g', 'Nước nhúng: nước dừa, giấm, sả, hành tây đun sôi; nhúng bò thái mỏng chín tái, cuốn bánh tráng với rau, chấm mắm nêm.'],
    ['Bò xào thiên lý', '🌼', 'xao', 270, 26, 38000, 15, 1, 'Thịt bò 110 g|Hoa thiên lý 100 g|Tỏi 2 tép'],
    ['Bò xào nấm', '🍄', 'xao', 280, 28, 38000, 20, 1, 'Thịt bò 110 g|Nấm đùi gà 80 g|Hành tây 0.5 củ'],
    ['Bò xào măng tươi', '🎋', 'xao', 280, 26, 36000, 30, 1, 'Thịt bò 110 g|Măng tươi 100 g|Tỏi 2 tép|Rau răm 5 g'],
    ['Bò nướng mỡ chài', '🔥', 'nuong', 430, 26, 45000, 45, 0, 'Thịt bò băm 110 g|Mỡ chài 40 g|Hành tím 1 củ|Sả 1 cây'],
    ['Bò xào cải chua', '🥬', 'xao', 290, 26, 34000, 20, 0, 'Thịt bò 110 g|Dưa cải chua 100 g|Cà chua 1 quả'],
    // --- Cá ---
    ['Cá trắm kho riềng', '🐟', 'kho', 330, 28, 32000, 90, 0, 'Cá trắm 170 g|Riềng 30 g|Thịt ba chỉ 30 g|Nước mắm 15 ml', 'Lót riềng thái lát dưới nồi, xếp cá và thịt ba chỉ, kho lửa liu riu thật lâu để xương cá mềm.'],
    ['Cá nục kho cà chua', '🐟', 'kho', 300, 28, 22000, 40, 1, 'Cá nục 170 g|Cà chua 2 quả|Hành lá 1 nhánh|Nước mắm 10 ml'],
    ['Cá chép om dưa', '🐟', 'om', 340, 28, 34000, 45, 0, 'Cá chép 170 g|Dưa cải chua 100 g|Cà chua 1 quả|Thì là 10 g', 'Rán sơ cá cho chắc thịt, xào dưa với cà chua rồi đặt cá lên om lửa nhỏ, rắc thì là.'],
    ['Cá lóc nướng trui', '🔥', 'nuong', 300, 34, 38000, 50, 1, 'Cá lóc 200 g|Bánh tráng 4 cái|Rau sống 80 g|Mắm me 20 ml', 'Xiên cá nguyên con từ miệng đến đuôi, nướng than (hoặc lò) đến khi vảy cháy đen, bóc lớp vảy, cuốn bánh tráng rau sống chấm mắm me.'],
    ['Cá basa chiên sả ớt', '🐟', 'chien', 360, 26, 22000, 30, 0, 'Cá basa 160 g|Sả 2 cây|Ớt 1 quả|Bột năng 10 g'],
    ['Cá kèo kho rau răm', '🐟', 'kho', 300, 26, 30000, 35, 1, 'Cá kèo 160 g|Rau răm 15 g|Ớt 1 quả|Nước mắm 15 ml'],
    ['Cá bống kho tiêu', '🐟', 'kho', 290, 26, 32000, 40, 1, 'Cá bống 150 g|Tiêu 2 g|Hành tím 1 củ|Nước mắm 15 ml'],
    ['Cá ngừ kho thơm', '🐟', 'kho', 320, 32, 30000, 40, 1, 'Cá ngừ 170 g|Dứa 80 g|Cà chua 1 quả|Nước mắm 10 ml'],
    ['Cá hồi áp chảo', '🍣', 'chien', 380, 32, 60000, 20, 1, 'Cá hồi phi lê 150 g|Chanh 0.5 quả|Tỏi 2 tép|Dầu ô liu 5 ml', 'Áp chảo phần da xuống trước, lửa vừa 4 phút cho da giòn, lật mặt 2–3 phút, vắt chanh.'],
    ['Cá diêu hồng sốt chua ngọt', '🐟', 'sot', 380, 30, 32000, 35, 0, 'Cá diêu hồng 200 g|Cà chua 1 quả|Dứa 50 g|Hành tây 0.5 củ'],
    ['Cá cơm rim mặn ngọt', '🐟', 'rim', 280, 26, 22000, 25, 0, 'Cá cơm 120 g|Tỏi 3 tép|Ớt 1 quả|Nước mắm 10 ml|Đường 8 g'],
    ['Chả cá thác lác chiên', '🐟', 'chien', 320, 24, 35000, 30, 0, 'Chả cá thác lác 130 g|Thì là 10 g|Hành lá 1 nhánh', 'Trộn chả cá với hành, thì là, tiêu; nặn miếng dẹt, chiên vàng hai mặt.'],
    ['Chả cá nướng thì là', '🐟', 'nuong', 340, 30, 45000, 50, 0, 'Cá lăng 170 g|Thì là 20 g|Hành lá 2 nhánh|Nghệ tươi 10 g|Mẻ 10 g', 'Ướp cá với nghệ, riềng, mẻ, mắm tôm, nướng sơ rồi rán lại trong chảo cùng nhiều thì là, hành lá; ăn kèm bún, lạc rang, mắm tôm.'],
    ['Cá trê chiên chấm mắm gừng', '🐟', 'chien', 380, 26, 28000, 35, 0, 'Cá trê 180 g|Gừng 15 g|Nước mắm 15 ml', 'Làm sạch nhớt cá bằng nước nóng, khía mình, chiên giòn; chấm nước mắm gừng.'],
    ['Cá chép hấp bia', '🍺', 'hap', 320, 30, 38000, 40, 1, 'Cá chép 200 g|Bia 100 ml|Sả 2 cây|Gừng 3 lát|Thì là 10 g'],
    ['Cá rô phi nướng muối ớt', '🔥', 'nuong', 300, 32, 28000, 45, 1, 'Cá rô phi 220 g|Muối hột 5 g|Ớt 2 quả|Sả 1 cây'],
    ['Cá thu một nắng chiên', '🐟', 'chien', 380, 30, 40000, 20, 0, 'Cá thu một nắng 150 g|Tỏi 2 tép|Ớt 1 quả'],
    ['Mắm kho', '🍲', 'kho', 420, 28, 40000, 60, 0, 'Mắm cá linh 40 g|Thịt ba chỉ 60 g|Cá lóc 80 g|Tôm 50 g|Cà tím 60 g|Sả 2 cây', 'Nấu mắm với nước dừa, lọc lấy nước; phi sả, cho thịt, cá, tôm, cà tím vào nấu; ăn kèm bún và thật nhiều rau sống.'],
    ['Cá hú kho', '🐟', 'kho', 360, 26, 30000, 40, 0, 'Cá hú 170 g|Nước dừa 100 ml|Hành tím 1 củ|Nước mắm 15 ml'],
    ['Cá lăng nướng nghệ', '🔥', 'nuong', 330, 32, 45000, 45, 1, 'Cá lăng 170 g|Nghệ tươi 15 g|Riềng 15 g|Sả 1 cây'],
    ['Cá kho khế', '⭐', 'kho', 300, 28, 26000, 40, 1, 'Cá basa 160 g|Khế chua 1 quả|Hành tím 1 củ|Nước mắm 15 ml'],
    ['Cá nục hấp cuốn bánh tráng', '🐟', 'hap', 380, 32, 30000, 35, 1, 'Cá nục 170 g|Bánh tráng 4 cái|Rau sống 80 g|Bún tươi 60 g|Gừng 3 lát', 'Hấp cá với gừng, sả; gỡ cá cuốn với bánh tráng, bún, rau sống, chấm nước mắm tỏi ớt.'],
    ['Cá mú hấp xì dầu', '🐟', 'hap', 280, 34, 70000, 30, 1, 'Cá mú 200 g|Gừng 10 g|Hành lá 3 nhánh|Nước tương 20 ml', 'Hấp cá 12–15 phút, rắc gừng hành thái chỉ, rưới dầu nóng rồi xì dầu đun với chút đường.'],
    // --- Tôm, mực, hải sản ---
    ['Tôm rim mặn ngọt', '🦐', 'rim', 240, 26, 38000, 20, 0, 'Tôm 150 g|Tỏi 3 tép|Nước mắm 10 ml|Đường 8 g'],
    ['Tôm chiên xù', '🍤', 'chien', 380, 24, 42000, 30, 0, 'Tôm 150 g|Bột chiên xù 30 g|Trứng gà 1 quả|Bột mì 15 g'],
    ['Tôm nướng muối ớt', '🔥', 'nuong', 220, 28, 45000, 25, 1, 'Tôm 170 g|Muối hột 5 g|Ớt 2 quả|Sả 1 cây'],
    ['Tôm hấp bia', '🍺', 'hap', 200, 30, 45000, 20, 1, 'Tôm 180 g|Bia 100 ml|Sả 2 cây|Gừng 2 lát'],
    ['Tôm rang muối', '🦐', 'rang', 260, 28, 42000, 20, 0, 'Tôm 170 g|Muối 3 g|Tỏi 3 tép|Ớt 1 quả|Bột năng 10 g'],
    ['Tôm sốt me', '🦐', 'sot', 290, 26, 42000, 25, 0, 'Tôm 160 g|Me chua 20 g|Tỏi 3 tép|Đường 10 g', 'Dầm me với nước nóng, lọc lấy nước cốt, đun với đường, nước mắm thành sốt sệt rồi đảo tôm.'],
    ['Tôm xào rau củ', '🥦', 'xao', 220, 26, 38000, 20, 1, 'Tôm 140 g|Bông cải xanh 60 g|Cà rốt 40 g|Ngô non 40 g'],
    ['Tôm sốt cà chua', '🍅', 'sot', 250, 26, 38000, 25, 1, 'Tôm 150 g|Cà chua 2 quả|Hành lá 1 nhánh'],
    ['Tôm hấp nước dừa', '🥥', 'hap', 230, 28, 45000, 20, 1, 'Tôm 170 g|Nước dừa 150 ml|Sả 1 cây'],
    ['Mực chiên giòn', '🦑', 'chien', 360, 24, 40000, 25, 0, 'Mực ống 150 g|Bột chiên giòn 30 g|Tỏi 2 tép'],
    ['Mực hấp gừng', '🦑', 'hap', 180, 28, 40000, 20, 1, 'Mực ống 170 g|Gừng 15 g|Hành lá 2 nhánh'],
    ['Mực xào sa tế', '🌶️', 'xao', 260, 26, 40000, 20, 0, 'Mực ống 150 g|Sa tế 10 g|Hành tây 0.5 củ|Cần tây 30 g'],
    ['Mực nhồi thịt sốt cà', '🦑', 'sot', 340, 30, 42000, 40, 0, 'Mực ống 140 g|Thịt nạc băm 60 g|Mộc nhĩ 3 g|Cà chua 2 quả', 'Nhồi thịt băm trộn mộc nhĩ vào thân mực (chỉ 2/3), găm tăm, hấp chín rồi rim trong sốt cà.'],
    ['Mực một nắng nướng', '🦑', 'nuong', 220, 30, 60000, 20, 1, 'Mực một nắng 150 g|Tương ớt 15 g', 'Nướng than hoặc lò 200°C 8–10 phút đến khi mực vàng mặt, xé sợi chấm tương ớt.'],
    ['Mực xào dứa', '🍍', 'xao', 240, 26, 40000, 20, 1, 'Mực ống 150 g|Dứa 70 g|Cà chua 1 quả|Hành tây 0.5 củ'],
    ['Mực xào cần tỏi', '🦑', 'xao', 230, 26, 40000, 20, 1, 'Mực ống 150 g|Cần tây 60 g|Tỏi 4 tép'],
    ['Tép rang khế', '🦐', 'rang', 220, 22, 25000, 20, 0, 'Tép 120 g|Khế chua 1 quả|Hành lá 1 nhánh'],
    ['Cua rang me', '🦀', 'sot', 340, 26, 80000, 35, 0, 'Cua biển 250 g|Me chua 20 g|Tỏi 3 tép|Đường 10 g'],
    ['Ghẹ hấp sả', '🦀', 'hap', 220, 28, 70000, 25, 1, 'Ghẹ 300 g|Sả 3 cây|Gừng 3 lát|Chanh 0.5 quả'],
    ['Nghêu hấp sả', '🐚', 'hap', 150, 20, 25000, 20, 1, 'Nghêu 300 g|Sả 3 cây|Ớt 1 quả|Lá chanh 3 lá'],
    ['Sò điệp nướng mỡ hành', '🐚', 'nuong', 260, 22, 50000, 20, 0, 'Sò điệp 250 g|Hành lá 3 nhánh|Lạc rang 10 g', 'Phi hành lá trong mỡ nóng; nướng sò đến khi miệng sò sôi, rưới mỡ hành, rắc lạc rang.'],
    ['Hàu nướng mỡ hành', '🦪', 'nuong', 250, 20, 45000, 20, 0, 'Hàu 6 con|Hành lá 3 nhánh|Lạc rang 10 g'],
    ['Sò huyết rang me', '🐚', 'sot', 280, 22, 50000, 25, 0, 'Sò huyết 250 g|Me chua 20 g|Tỏi 3 tép|Đường 10 g'],
    ['Bạch tuộc xào sả ớt', '🐙', 'xao', 220, 26, 42000, 20, 1, 'Bạch tuộc 160 g|Sả 2 cây|Ớt 1 quả|Hành tây 0.5 củ'],
    ['Chạo tôm', '🍢', 'nuong', 300, 24, 45000, 50, 0, 'Tôm 150 g|Mía 2 khúc|Mỡ heo 20 g|Bột năng 5 g', 'Giã nhuyễn tôm với mỡ, tỏi, tiêu, bột năng; quấn quanh khúc mía, hấp sơ rồi nướng vàng.'],
    ['Ốc bươu hấp lá gừng', '🐌', 'hap', 220, 26, 35000, 45, 1, 'Ốc bươu 300 g|Thịt nạc băm 40 g|Lá gừng 10 lá|Sả 2 cây', 'Lấy thịt ốc thái nhỏ trộn thịt băm, sả, nhồi lại vào vỏ, lót lá gừng rồi hấp 15 phút.'],
    ['Hến xào xúc bánh đa', '🐚', 'xao', 330, 22, 25000, 30, 0, 'Hến 300 g|Bánh đa nướng 1 cái|Rau răm 15 g|Hành tây 0.5 củ', 'Luộc hến, đãi lấy ruột; xào với hành tây, rau răm, ớt; xúc ăn bằng bánh đa nướng.'],
    ['Ốc xào sả ớt', '🐌', 'xao', 240, 24, 30000, 30, 0, 'Ốc hương 250 g|Sả 2 cây|Ớt 1 quả|Rau răm 10 g'],
    ['Chả mực chiên', '🦑', 'chien', 330, 26, 60000, 30, 0, 'Mực ống 150 g|Thì là 10 g|Mỡ heo 10 g', 'Giã (không xay) mực với mỡ, tiêu, thì là để chả dai giòn; nặn miếng, chiên vàng.'],
    ['Cua lột chiên giòn', '🦀', 'chien', 360, 24, 70000, 25, 0, 'Cua lột 2 con|Bột chiên giòn 30 g|Tỏi 2 tép'],
    ['Ốc len xào dừa', '🥥', 'xao', 320, 20, 35000, 35, 0, 'Ốc len 300 g|Nước cốt dừa 80 ml|Sả 1 cây|Rau răm 10 g'],
    ['Hàu chiên trứng', '🦪', 'chien', 320, 22, 40000, 20, 0, 'Hàu 120 g|Trứng gà 2 quả|Hành lá 1 nhánh'],
    // --- Trứng, đậu phụ, món chay ---
    ['Trứng chiên thịt băm', '🍳', 'chien', 330, 22, 14000, 15, 0, 'Trứng gà 2 quả|Thịt nạc băm 50 g|Hành lá 1 nhánh|Nước mắm 5 ml', 'Xào sơ thịt băm rồi trộn vào trứng đánh tan, đổ chảo dày, chiên lửa nhỏ, lật mặt khi đã se.'],
    ['Trứng rán lá ngải', '🌿', 'chien', 250, 13, 9000, 10, 1, 'Trứng gà 2 quả|Lá ngải cứu 30 g|Dầu ăn 5 ml'],
    ['Trứng cút kho nước mắm', '🥚', 'kho', 280, 16, 14000, 30, 0, 'Trứng cút 10 quả|Hành tím 1 củ|Nước mắm 10 ml|Đường 5 g'],
    ['Trứng chiên lá hẹ', '🍳', 'chien', 240, 13, 9000, 10, 1, 'Trứng gà 2 quả|Hẹ 40 g|Nước mắm 5 ml'],
    ['Trứng chiên rau củ', '🍳', 'chien', 240, 14, 12000, 15, 1, 'Trứng gà 2 quả|Cà rốt 30 g|Ớt chuông 30 g|Hành lá 1 nhánh'],
    ['Đậu rán chấm mắm tôm', '🧈', 'chien', 300, 16, 10000, 15, 0, 'Đậu phụ 1.5 bìa|Mắm tôm 10 g|Chanh 0.5 quả|Tía tô 10 g'],
    ['Đậu phụ tẩm hành', '🧈', 'chien', 260, 15, 9000, 15, 1, 'Đậu phụ 1.5 bìa|Hành lá 3 nhánh|Nước mắm 5 ml', 'Rán đậu vàng mặt, phi hành lá với chút nước mắm rồi rưới lên, đậy nắp 2 phút cho đậu ngấm.'],
    ['Đậu phụ kho nấm', '🍄', 'kho', 240, 15, 14000, 25, 1, 'Đậu phụ 1.5 bìa|Nấm hương 5 cái|Nước tương 15 ml|Hành lá 1 nhánh'],
    ['Đậu phụ chiên sả ớt', '🌶️', 'chien', 280, 15, 10000, 20, 0, 'Đậu phụ 1.5 bìa|Sả 2 cây|Ớt 1 quả'],
    ['Đậu phụ kho tương', '🧈', 'kho', 230, 15, 10000, 25, 1, 'Đậu phụ 1.5 bìa|Tương bần 20 ml|Hành lá 1 nhánh'],
    ['Nấm kho tiêu', '🍄', 'kho', 160, 8, 18000, 25, 1, 'Nấm rơm 150 g|Nấm đùi gà 80 g|Tiêu 2 g|Nước tương 15 ml'],
    ['Mì căn xào sả ớt', '🌶️', 'xao', 300, 24, 15000, 20, 1, 'Mì căn 120 g|Sả 2 cây|Ớt 1 quả|Nước tương 10 ml'],
    ['Đậu phụ hấp thịt băm', '🧈', 'hap', 280, 22, 15000, 25, 1, 'Đậu phụ non 200 g|Thịt nạc băm 60 g|Hành lá 1 nhánh|Nấm hương 2 cái'],
    ['Đậu phụ sốt nấm', '🍄', 'sot', 230, 15, 15000, 20, 1, 'Đậu phụ 1.5 bìa|Nấm hương 4 cái|Nấm rơm 60 g'],
    ['Chả giò chay', '🌯', 'chien', 320, 9, 14000, 45, 0, 'Bánh tráng 4 cái|Khoai môn 80 g|Cà rốt 40 g|Miến 15 g|Nấm mèo 5 g|Đậu phụ 0.5 bìa'],
    ['Vịt nướng chao', '🦆', 'nuong', 450, 26, 38000, 60, 0, 'Thịt vịt 170 g|Chao 2 miếng|Sả 1 cây|Mật ong 10 ml'],
    ['Vịt quay mắc mật', '🦆', 'nuong', 480, 26, 45000, 90, 0, 'Thịt vịt 180 g|Lá mắc mật 15 g|Mật ong 10 ml|Ngũ vị hương 2 g', 'Nhồi lá mắc mật cùng gia vị vào bụng vịt, khâu kín; quét mật ong lên da rồi quay/nướng đến khi da giòn bóng.'],
    ['Cá rô đồng kho tộ', '🐟', 'kho', 320, 24, 28000, 45, 1, 'Cá rô đồng 170 g|Hành tím 1 củ|Ớt 1 quả|Nước mắm 15 ml'],
    ['Tôm càng rim nước dừa', '🦐', 'rim', 300, 26, 60000, 25, 0, 'Tôm càng 180 g|Nước dừa 120 ml|Tỏi 3 tép|Nước mắm 10 ml'],
    ['Ghẹ rang muối', '🦀', 'rang', 300, 26, 70000, 30, 0, 'Ghẹ 300 g|Muối 3 g|Tỏi 3 tép|Bột năng 10 g|Ớt 1 quả'],
    ['Mực chiên nước mắm', '🦑', 'chien', 320, 26, 40000, 20, 0, 'Mực ống 160 g|Tỏi 3 tép|Nước mắm 15 ml|Đường 8 g'],
    ['Lạp xưởng chiên', '🌭', 'chien', 380, 14, 20000, 10, 0, 'Lạp xưởng 70 g|Dưa leo 50 g', 'Cho lạp xưởng vào chảo với chút nước, đun đến khi cạn nước rồi chiên trong chính mỡ tiết ra cho đều màu.'],
    ['Chả lụa kho tiêu', '🥘', 'kho', 300, 16, 20000, 25, 0, 'Chả lụa 100 g|Tiêu 2 g|Hành tím 1 củ|Nước mắm 10 ml']
  ]);

  // ======================= CANH =======================
  G('canh', [
    ['Canh chua tôm', '🍲', 'canhchua', 150, 18, 25000, 25, 1, 'Tôm 100 g|Dứa 50 g|Cà chua 1 quả|Đậu bắp 2 quả|Giá đỗ 40 g|Me chua 10 g|Ngò om 5 g'],
    ['Canh ngao nấu chua', '🐚', 'canhchua', 120, 14, 18000, 25, 1, 'Ngao 250 g|Cà chua 1 quả|Thì là 10 g|Dọc mùng 50 g', 'Luộc ngao vừa há miệng, gỡ ruột; lọc nước luộc để lắng cát làm nước canh, nêm giấm bỗng hoặc me.'],
    ['Canh cua rau đay', '🦀', 'canh', 120, 10, 18000, 40, 1, 'Cua đồng 120 g|Rau đay 80 g|Mồng tơi 50 g|Mướp 60 g', '!Giã cua với chút muối, lọc lấy nước cua (lọc 2–3 lần, bỏ bã).|Đun nhỏ lửa, khuấy nhẹ đến khi gạch cua nổi thành mảng thì không khuấy nữa.|Cho rau đay, mồng tơi, mướp vào nấu chín, nêm muối nước mắm; ăn với cà pháo.'],
    ['Canh cua mướp', '🦀', 'canh', 110, 10, 16000, 35, 1, 'Cua đồng 120 g|Mướp 150 g|Hành lá 1 nhánh', 'Lọc nước cua như canh cua rau đay, để gạch nổi rồi mới cho mướp cắt miếng vào.'],
    ['Canh riêu cua', '🦀', 'canh', 160, 12, 22000, 40, 1, 'Cua đồng 120 g|Cà chua 2 quả|Đậu phụ 0.5 bìa|Hành lá 1 nhánh', 'Xào cà chua với hành tím làm màu, cho vào nồi nước cua khi riêu đã nổi, thêm đậu phụ rán.'],
    ['Canh bí xanh nấu tôm khô', '🥒', 'canh', 90, 9, 14000, 20, 1, 'Bí xanh 180 g|Tôm khô 10 g|Hành lá 1 nhánh'],
    ['Canh bí đỏ hầm xương', '🎃', 'ham', 170, 12, 18000, 60, 1, 'Xương ống 150 g|Bí đỏ 150 g|Hành lá 1 nhánh'],
    ['Canh cải cúc thịt băm', '🌼', 'canh', 110, 10, 12000, 15, 1, 'Thịt nạc băm 50 g|Cải cúc 120 g|Gừng 1 lát'],
    ['Canh cải ngọt nấu tôm', '🥬', 'canh', 100, 12, 18000, 15, 1, 'Tôm 70 g|Cải ngọt 150 g|Hành lá 1 nhánh'],
    ['Canh mướp mồng tơi', '🥒', 'canh', 70, 4, 9000, 15, 1, 'Mướp 120 g|Mồng tơi 80 g|Tôm khô 5 g'],
    ['Canh rau dền thịt băm', '🥬', 'canh', 110, 10, 11000, 15, 1, 'Thịt nạc băm 50 g|Rau dền 150 g'],
    ['Canh rau muống nấu sấu', '🥬', 'canh', 50, 3, 8000, 15, 1, 'Nước luộc rau muống 300 ml|Sấu 3 quả|Rau muống 80 g', 'Dùng nước luộc rau muống, dầm sấu chín cho chua, nêm chút muối; ăn kèm rau muống luộc.'],
    ['Canh cá rô nấu rau cải', '🐟', 'canh', 140, 16, 20000, 35, 1, 'Cá rô đồng 120 g|Cải xanh 120 g|Gừng 2 lát', 'Luộc cá rô, gỡ lấy thịt; giã xương lọc lấy nước ngọt làm nước canh, cho cải và thịt cá vào.'],
    ['Canh cá nấu chua dọc mùng', '🐟', 'canhchua', 160, 18, 25000, 35, 1, 'Cá lóc 120 g|Dọc mùng 80 g|Cà chua 1 quả|Dứa 40 g|Me chua 10 g|Rau ngổ 5 g', 'Dọc mùng tước vỏ, thái vát, bóp muối rồi rửa sạch để không ngứa.'],
    ['Canh cá nấu thì là', '🐟', 'canh', 150, 20, 25000, 30, 1, 'Cá diêu hồng 130 g|Cà chua 1 quả|Thì là 15 g|Hành lá 1 nhánh', 'Rán sơ cá cho thơm và chắc thịt trước khi thả vào nồi nước cà chua.'],
    ['Canh cá nấu ngót', '🐟', 'canh', 140, 20, 25000, 25, 1, 'Cá lóc 130 g|Cà chua 1 quả|Hành lá 1 nhánh|Ngò gai 5 g'],
    ['Canh khoai mỡ nấu tôm', '🍠', 'canh', 180, 12, 18000, 30, 1, 'Tôm 70 g|Khoai mỡ 120 g|Ngò gai 5 g', 'Cạo vỏ, nạo nhuyễn khoai mỡ; nấu đến khi canh sánh sệt, khoai trong.'],
    ['Canh khoai sọ nấu sườn', '🥔', 'ham', 220, 14, 22000, 50, 0, 'Sườn non 100 g|Khoai sọ 120 g|Rau răm 5 g'],
    ['Canh củ cải hầm sườn', '🥕', 'ham', 200, 14, 22000, 50, 1, 'Sườn non 100 g|Củ cải trắng 120 g|Cà rốt 50 g'],
    ['Canh su hào thịt băm', '🥬', 'canh', 110, 10, 12000, 20, 1, 'Thịt nạc băm 50 g|Su hào 120 g|Cà rốt 30 g'],
    ['Canh bắp cải cuộn thịt', '🥬', 'canh', 160, 14, 16000, 35, 1, 'Thịt nạc băm 70 g|Bắp cải 4 lá|Hành lá 3 nhánh', 'Chần lá bắp cải và hành lá cho mềm, cuộn thịt băm đã nêm, buộc bằng hành lá rồi thả vào nồi nước sôi nấu 15 phút.'],
    ['Canh đu đủ hầm sườn', '🍈', 'ham', 200, 14, 20000, 50, 1, 'Sườn non 100 g|Đu đủ xanh 150 g|Hành lá 1 nhánh'],
    ['Canh rong biển thịt băm', '🌊', 'canh', 100, 10, 14000, 15, 1, 'Thịt nạc băm 50 g|Rong biển khô 5 g|Đậu phụ non 50 g'],
    ['Canh hẹ đậu hũ thịt băm', '🌿', 'canh', 140, 13, 12000, 15, 1, 'Thịt nạc băm 50 g|Đậu phụ 0.5 bìa|Hẹ 40 g'],
    ['Canh đậu phụ cà chua', '🍅', 'canh', 120, 9, 9000, 15, 1, 'Đậu phụ 0.5 bìa|Cà chua 2 quả|Hành lá 1 nhánh'],
    ['Canh nấm kim châm thịt băm', '🍄', 'canh', 110, 11, 14000, 15, 1, 'Thịt nạc băm 50 g|Nấm kim châm 80 g|Hành lá 1 nhánh'],
    ['Canh gà nấm hương', '🍄', 'canh', 170, 20, 24000, 40, 1, 'Thịt gà 100 g|Nấm hương 5 cái|Cà rốt 40 g|Gừng 2 lát'],
    ['Gà nấu lá giang', '🌿', 'canhchua', 220, 24, 28000, 40, 1, 'Thịt gà 130 g|Lá giang 40 g|Sả 2 cây|Ớt 1 quả', 'Vò nát lá giang cho vào khi gà đã chín mềm để giữ vị chua thanh, không nấu quá lâu.'],
    ['Gà hầm hạt sen', '🪷', 'ham', 260, 24, 35000, 60, 1, 'Thịt gà 130 g|Hạt sen 30 g|Nấm hương 3 cái|Táo đỏ 3 quả'],
    ['Gà tần thuốc bắc', '🐔', 'ham', 280, 26, 45000, 90, 0, 'Gà ác 1 con|Gói thuốc bắc 1 gói|Hạt sen 20 g|Táo đỏ 3 quả', 'Cho gà và vị thuốc vào thố, đổ nước xâm xấp, chưng cách thuỷ 1,5–2 tiếng.'],
    ['Canh măng tươi nấu sườn', '🎋', 'ham', 210, 14, 24000, 60, 1, 'Sườn non 100 g|Măng tươi 120 g|Hành lá 1 nhánh'],
    ['Móng giò hầm măng', '🎋', 'ham', 380, 24, 35000, 120, 0, 'Móng giò 180 g|Măng khô 40 g|Hành lá 1 nhánh', 'Ngâm măng khô qua đêm, luộc nhiều nước cho hết mùi hăng; hầm cùng móng giò đến khi mềm nhừ.'],
    ['Canh bóng thập cẩm', '🍲', 'canh', 230, 16, 30000, 60, 0, 'Bóng bì 30 g|Thịt nạc băm 50 g|Su hào 50 g|Cà rốt 40 g|Súp lơ 50 g|Nấm hương 3 cái|Đậu Hà Lan 30 g', 'Ngâm bóng bì cho nở, bóp gừng rượu cho hết mùi; nấu nước dùng tôm khô hoặc xương, cho rau củ, mọc và bóng vào sau.'],
    ['Canh mọc nấm hương', '🍄', 'canh', 160, 14, 16000, 25, 1, 'Giò sống 70 g|Nấm hương 4 cái|Cải ngọt 60 g'],
    ['Canh bầu nấu hến', '🐚', 'canh', 100, 10, 14000, 25, 1, 'Hến 200 g|Bầu 150 g|Rau răm 5 g'],
    ['Canh khổ qua chả cá', '🥒', 'canh', 150, 16, 22000, 25, 1, 'Chả cá thác lác 80 g|Khổ qua 120 g|Hành lá 1 nhánh', 'Nhồi chả cá vào khổ qua cắt khoanh hoặc vo viên chả cá thả vào nồi.'],
    ['Canh mướp nấu tôm', '🥒', 'canh', 100, 12, 18000, 15, 1, 'Tôm 70 g|Mướp 150 g|Hành lá 1 nhánh'],
    ['Canh cá nấu dưa chua', '🐟', 'canhchua', 170, 18, 22000, 30, 1, 'Cá trắm 120 g|Dưa cải chua 100 g|Cà chua 1 quả'],
    ['Canh xương hầm củ quả', '🥕', 'ham', 200, 12, 20000, 70, 1, 'Xương ống 150 g|Khoai tây 60 g|Cà rốt 50 g|Su hào 50 g|Hành tây 0.5 củ'],
    ['Canh sườn nấu sấu', '🍖', 'canhchua', 230, 14, 24000, 60, 0, 'Sườn non 110 g|Sấu 4 quả|Rau muống 50 g|Hành lá 1 nhánh'],
    ['Canh rau má thịt băm', '🌿', 'canh', 100, 10, 12000, 15, 1, 'Thịt nạc băm 50 g|Rau má 120 g'],
    ['Ốc nấu chuối đậu', '🐌', 'om', 320, 20, 30000, 50, 0, 'Ốc nhồi 250 g|Chuối xanh 1 quả|Đậu phụ 0.5 bìa|Thịt ba chỉ 40 g|Mẻ 15 g|Tía tô 10 g'],
    ['Canh chua đầu cá hồi', '🐟', 'canhchua', 220, 20, 30000, 30, 1, 'Đầu cá hồi 200 g|Dứa 50 g|Cà chua 1 quả|Bạc hà 50 g|Đậu bắp 2 quả|Me chua 10 g'],
    ['Canh cải thìa nấm hương', '🥬', 'canh', 60, 4, 12000, 15, 1, 'Cải thìa 150 g|Nấm hương 4 cái|Gừng 1 lát'],
    ['Canh nấm chay thập cẩm', '🍄', 'canh', 90, 6, 20000, 25, 1, 'Nấm rơm 60 g|Nấm kim châm 50 g|Nấm hương 3 cái|Cà rốt 40 g|Đậu phụ non 50 g'],
    ['Canh bí đỏ đậu phộng', '🎃', 'canh', 200, 8, 12000, 40, 1, 'Bí đỏ 150 g|Đậu phộng 30 g|Rau om 5 g', 'Hầm mềm đậu phộng trước 20 phút rồi mới cho bí đỏ vào.'],
    ['Canh su su nấu tôm', '🥒', 'canh', 100, 12, 17000, 20, 1, 'Tôm 70 g|Su su 150 g|Cà rốt 30 g'],
    ['Canh bắp nấu sườn', '🌽', 'ham', 240, 14, 22000, 50, 0, 'Sườn non 100 g|Bắp (ngô) 1 trái|Cà rốt 40 g'],
    ['Canh hoa thiên lý thịt băm', '🌼', 'canh', 110, 11, 14000, 15, 1, 'Thịt nạc băm 50 g|Hoa thiên lý 100 g'],
    ['Canh bắp cải thịt băm', '🥬', 'canh', 110, 10, 10000, 15, 1, 'Thịt nạc băm 50 g|Bắp cải 150 g|Cà chua 1 quả'],
    ['Canh ngó sen hầm sườn', '🪷', 'ham', 230, 14, 30000, 60, 1, 'Sườn non 100 g|Củ sen 120 g|Cà rốt 40 g'],
    ['Canh atiso hầm giò heo', '🌸', 'ham', 330, 22, 45000, 90, 0, 'Giò heo 160 g|Atiso tươi 1 bông|Cà rốt 40 g'],
    ['Canh khoai tây thịt băm', '🥔', 'canh', 170, 11, 12000, 25, 1, 'Thịt nạc băm 50 g|Khoai tây 120 g|Cà rốt 40 g'],
    ['Canh mồng tơi tôm khô', '🥬', 'canh', 70, 7, 9000, 15, 1, 'Mồng tơi 150 g|Tôm khô 8 g'],
    ['Canh chua cá ngừ', '🐟', 'canhchua', 170, 22, 24000, 30, 1, 'Cá ngừ 120 g|Cà chua 1 quả|Dứa 50 g|Me chua 10 g|Thì là 5 g'],
    ['Canh nấm rơm nấu tôm', '🍄', 'canh', 100, 13, 20000, 15, 1, 'Tôm 70 g|Nấm rơm 80 g|Cà chua 1 quả'],
    ['Canh khoai từ nấu tôm', '🍠', 'canh', 170, 12, 18000, 30, 1, 'Tôm 70 g|Khoai từ 120 g|Rau mùi 5 g'],
    ['Canh trai nấu chua', '🐚', 'canhchua', 130, 14, 20000, 30, 1, 'Thịt trai 100 g|Cà chua 1 quả|Dứa 40 g|Rau răm 5 g|Thì là 5 g']
  ]);

  // ======================= RAU / XÀO / GỎI =======================
  G('rau', [
    ['Rau lang xào tỏi', '🥬', 'xaorau', 90, 4, 7000, 10, 1, 'Rau lang 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Cải ngọt xào tỏi', '🥬', 'xaorau', 80, 3, 8000, 10, 1, 'Cải ngọt 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Cải thìa xào dầu hào', '🥬', 'xaorau', 90, 3, 9000, 10, 1, 'Cải thìa 150 g|Dầu hào 10 ml|Tỏi 2 tép|Dầu ăn 5 ml'],
    ['Bông cải xanh xào tỏi', '🥦', 'xaorau', 100, 5, 14000, 10, 1, 'Bông cải xanh 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Súp lơ trắng xào tôm', '🥦', 'xaorau', 150, 14, 22000, 15, 1, 'Súp lơ trắng 130 g|Tôm 60 g|Cà rốt 30 g|Tỏi 2 tép'],
    ['Su su xào tỏi', '🥒', 'xaorau', 80, 2, 7000, 10, 1, 'Su su 150 g|Tỏi 2 tép|Dầu ăn 5 ml'],
    ['Su hào xào cà rốt', '🥕', 'xaorau', 90, 3, 8000, 15, 1, 'Su hào 130 g|Cà rốt 50 g|Tỏi 2 tép|Dầu ăn 5 ml'],
    ['Bắp cải xào cà chua', '🥬', 'xaorau', 90, 3, 7000, 10, 1, 'Bắp cải 150 g|Cà chua 1 quả|Dầu ăn 5 ml'],
    ['Giá đỗ xào hẹ', '🌱', 'xaorau', 80, 5, 6000, 10, 1, 'Giá đỗ 150 g|Hẹ 40 g|Dầu ăn 5 ml', 'Xào thật nhanh lửa lớn khoảng 1 phút để giá còn giòn, không ra nước.'],
    ['Đậu đũa xào tỏi', '🫛', 'xaorau', 90, 4, 8000, 10, 1, 'Đậu đũa 130 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Đậu bắp xào tỏi', '🫑', 'xaorau', 80, 3, 8000, 10, 1, 'Đậu bắp 130 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Mồng tơi xào tỏi', '🥬', 'xaorau', 70, 3, 7000, 10, 1, 'Mồng tơi 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Rau dền xào tỏi', '🥬', 'xaorau', 70, 4, 7000, 10, 1, 'Rau dền 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Cải xoăn xào tỏi', '🥬', 'xaorau', 100, 5, 15000, 10, 1, 'Cải xoăn 120 g|Tỏi 3 tép|Dầu ô liu 5 ml'],
    ['Cải làn xào tỏi', '🥬', 'xaorau', 80, 3, 9000, 10, 1, 'Cải làn 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Ngọn su su xào tỏi', '🌿', 'xaorau', 70, 3, 9000, 10, 1, 'Ngọn su su 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Hoa thiên lý xào tỏi', '🌼', 'xaorau', 70, 4, 12000, 10, 1, 'Hoa thiên lý 130 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Hoa bí xào tỏi', '🌼', 'xaorau', 70, 3, 12000, 10, 1, 'Hoa bí 130 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Ngọn bí xào tỏi', '🌿', 'xaorau', 70, 3, 9000, 10, 1, 'Ngọn bí 150 g|Tỏi 3 tép|Dầu ăn 5 ml', 'Tước bỏ lớp xơ ở thân ngọn bí trước khi xào để rau mềm.'],
    ['Bí đỏ xào tỏi', '🎃', 'xaorau', 120, 2, 7000, 15, 1, 'Bí đỏ 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Bí ngòi xào tỏi', '🥒', 'xaorau', 70, 2, 10000, 10, 1, 'Bí ngòi 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Măng tây xào tỏi', '🌱', 'xaorau', 80, 4, 20000, 10, 1, 'Măng tây 130 g|Tỏi 3 tép|Dầu ô liu 5 ml'],
    ['Nấm đùi gà xào bơ tỏi', '🍄', 'xaorau', 120, 4, 15000, 15, 1, 'Nấm đùi gà 150 g|Bơ 8 g|Tỏi 3 tép'],
    ['Khổ qua xào trứng', '🥒', 'xaorau', 150, 8, 9000, 15, 1, 'Khổ qua 130 g|Trứng gà 1 quả|Dầu ăn 5 ml', 'Thái khổ qua mỏng, ướp chút muối 10 phút rồi vắt bớt nước cho đỡ đắng; xào chín rồi đổ trứng vào đảo.'],
    ['Trứng xào cà chua', '🍅', 'xaorau', 180, 10, 9000, 10, 1, 'Cà chua 2 quả|Trứng gà 1.5 quả|Hành lá 1 nhánh|Dầu ăn 5 ml'],
    ['Cà tím nướng mỡ hành', '🍆', 'nuong', 130, 2, 9000, 25, 1, 'Cà tím 150 g|Hành lá 2 nhánh|Dầu ăn 5 ml|Nước mắm 10 ml', 'Nướng cả quả cà đến khi vỏ cháy xém, bóc vỏ, xé dọc; rưới mỡ hành và nước mắm tỏi ớt.'],
    ['Cà tím om đậu phụ', '🍆', 'om', 200, 9, 12000, 30, 1, 'Cà tím 150 g|Đậu phụ 0.5 bìa|Cà chua 1 quả|Tía tô 5 g|Mắm tôm 5 g'],
    ['Cà tím xào thịt băm', '🍆', 'xaorau', 200, 10, 14000, 20, 0, 'Cà tím 150 g|Thịt nạc băm 50 g|Tỏi 2 tép|Tía tô 5 g'],
    ['Đậu Hà Lan xào ngô cà rốt', '🌽', 'xaorau', 140, 5, 12000, 15, 1, 'Đậu Hà Lan 60 g|Ngô ngọt 60 g|Cà rốt 50 g|Bơ 5 g'],
    ['Cải bó xôi xào tỏi', '🥬', 'xaorau', 80, 4, 12000, 10, 1, 'Cải bó xôi 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Rau càng cua trộn dầu giấm', '🌿', 'nom', 90, 3, 12000, 10, 1, 'Rau càng cua 100 g|Cà chua 1 quả|Hành tây 0.3 củ|Giấm 10 ml|Dầu ăn 5 ml'],
    ['Gỏi đu đủ tôm thịt', '🥗', 'nom', 180, 12, 20000, 25, 1, 'Đu đủ xanh 150 g|Tôm 40 g|Thịt ba chỉ 30 g|Rau răm 10 g|Lạc rang 10 g'],
    ['Nộm hoa chuối', '🍌', 'nom', 150, 8, 14000, 25, 1, 'Hoa chuối 150 g|Thịt gà 40 g|Rau răm 10 g|Lạc rang 10 g', 'Thái hoa chuối mỏng, ngâm ngay vào nước có chanh để không bị thâm.'],
    ['Gỏi ngó sen tôm thịt', '🪷', 'nom', 190, 13, 30000, 30, 1, 'Ngó sen 120 g|Tôm 50 g|Thịt ba chỉ 30 g|Cà rốt 30 g|Rau thơm 10 g|Lạc rang 10 g'],
    ['Gỏi gà bắp cải', '🥗', 'nom', 200, 20, 22000, 30, 1, 'Thịt gà 80 g|Bắp cải 100 g|Cà rốt 30 g|Rau răm 10 g|Hành tây 0.3 củ'],
    ['Nộm tai heo', '🥗', 'nom', 230, 16, 22000, 35, 0, 'Tai heo 80 g|Dưa leo 80 g|Cà rốt 30 g|Thính 5 g|Rau thơm 10 g'],
    ['Nộm sứa', '🪼', 'nom', 120, 10, 25000, 20, 1, 'Sứa 100 g|Dưa leo 80 g|Cà rốt 30 g|Rau thơm 10 g|Lạc rang 10 g'],
    ['Gỏi xoài tôm khô', '🥭', 'nom', 160, 9, 18000, 15, 1, 'Xoài xanh 150 g|Tôm khô 15 g|Rau răm 10 g|Lạc rang 10 g'],
    ['Nộm bắp cải', '🥬', 'nom', 110, 4, 9000, 15, 1, 'Bắp cải 150 g|Cà rốt 40 g|Rau thơm 10 g|Lạc rang 10 g'],
    ['Nộm su hào cà rốt', '🥕', 'nom', 110, 4, 10000, 15, 1, 'Su hào 130 g|Cà rốt 50 g|Rau thơm 10 g|Lạc rang 10 g'],
    ['Gỏi bưởi tôm', '🍊', 'nom', 170, 14, 30000, 20, 1, 'Bưởi 120 g|Tôm 60 g|Hành phi 5 g|Rau thơm 10 g'],
    ['Xà lách trộn dầu giấm', '🥗', 'nom', 80, 2, 9000, 10, 1, 'Xà lách 100 g|Cà chua 1 quả|Hành tây 0.3 củ|Giấm 10 ml|Dầu ăn 5 ml'],
    ['Salad cá ngừ rau củ', '🥗', 'nom', 220, 22, 30000, 15, 1, 'Cá ngừ hộp 80 g|Xà lách 80 g|Dưa leo 60 g|Cà chua bi 50 g|Ngô ngọt 30 g'],
    ['Bò bóp thấu', '🥗', 'nom', 230, 20, 35000, 25, 1, 'Thịt bò 90 g|Hành tây 0.5 củ|Dưa leo 60 g|Rau răm 10 g|Lạc rang 10 g', 'Trụng bò thái mỏng qua nước sôi pha giấm đến khi vừa chín tái, vắt ráo rồi trộn chua ngọt.'],
    ['Salad Nga', '🥔', 'nom', 260, 8, 15000, 30, 0, 'Khoai tây 100 g|Cà rốt 40 g|Đậu Hà Lan 30 g|Trứng gà 1 quả|Sốt mayonnaise 20 g|Dưa leo 40 g', 'Luộc khoai, cà rốt, đậu, trứng; cắt hạt lựu, để nguội rồi trộn với mayonnaise, chút muối tiêu.'],
    ['Dưa góp su hào cà rốt', '🥕', 'muoi', 60, 1, 6000, 20, 1, 'Su hào 100 g|Cà rốt 50 g|Giấm 20 ml|Đường 10 g'],
    ['Cà pháo muối', '🍆', 'muoi', 40, 1, 5000, 20, 1, 'Cà pháo 120 g|Muối 10 g|Tỏi 2 tép|Ớt 1 quả'],
    ['Dưa cải muối chua', '🥬', 'muoi', 40, 1, 5000, 20, 1, 'Cải bẹ 150 g|Hành tím 2 củ|Muối 8 g|Đường 5 g'],
    ['Rau muống luộc', '🥬', 'luoc', 50, 4, 6000, 10, 1, 'Rau muống 180 g|Nước mắm 10 ml|Chanh 0.5 quả'],
    ['Đậu bắp luộc chấm chao', '🫑', 'luoc', 70, 3, 8000, 10, 1, 'Đậu bắp 150 g|Chao 1 miếng'],
    ['Bông cải xanh hấp', '🥦', 'hap', 60, 5, 12000, 10, 1, 'Bông cải xanh 180 g|Muối 1 g'],
    ['Rau lang luộc chấm kho quẹt', '🥬', 'luoc', 130, 6, 12000, 30, 1, 'Rau lang 150 g|Tôm khô 10 g|Thịt ba chỉ 20 g|Nước mắm 15 ml', 'Kho quẹt: phi tóp mỡ, cho tôm khô, nước mắm, đường, tiêu kho lửa nhỏ đến khi sệt.'],
    ['Su su luộc', '🥒', 'luoc', 50, 2, 6000, 10, 1, 'Su su 180 g|Vừng rang 5 g|Muối 1 g'],
    ['Xà lách xoong xào tỏi', '🌿', 'xaorau', 70, 3, 10000, 10, 1, 'Xà lách xoong 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Cải chíp xào nấm hương', '🍄', 'xaorau', 90, 4, 12000, 10, 1, 'Cải chíp 150 g|Nấm hương 4 cái|Dầu hào 5 ml'],
    ['Rau củ xào thập cẩm', '🥕', 'xaorau', 120, 5, 14000, 15, 1, 'Súp lơ xanh 60 g|Cà rốt 40 g|Ngô non 40 g|Đậu Hà Lan 30 g|Nấm rơm 40 g|Dầu hào 5 ml'],
    ['Giá xào đậu phụ', '🌱', 'xaorau', 160, 11, 9000, 15, 1, 'Giá đỗ 120 g|Đậu phụ 0.5 bìa|Hẹ 20 g'],
    ['Bầu xào tỏi', '🥒', 'xaorau', 70, 2, 7000, 10, 1, 'Bầu 160 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Măng tươi xào tỏi', '🎋', 'xaorau', 80, 3, 10000, 30, 1, 'Măng tươi 150 g|Tỏi 3 tép|Dầu ăn 5 ml', 'Luộc măng 2–3 lần nước cho hết đắng trước khi xào.'],
    ['Khoai tây xào cà rốt', '🥔', 'xaorau', 170, 3, 9000, 15, 1, 'Khoai tây 130 g|Cà rốt 50 g|Hành tây 0.3 củ|Dầu ăn 5 ml'],
    ['Rau cần xào tỏi', '🌿', 'xaorau', 70, 3, 10000, 10, 1, 'Rau cần 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Cải ngồng xào tỏi', '🥬', 'xaorau', 80, 4, 12000, 10, 1, 'Cải ngồng 150 g|Tỏi 3 tép|Dầu ăn 5 ml'],
    ['Hành củ muối', '🧅', 'muoi', 40, 1, 6000, 30, 1, 'Hành củ 80 g|Giấm 20 ml|Đường 10 g|Muối 5 g'],
    ['Dưa chuột muối', '🥒', 'muoi', 30, 1, 6000, 15, 1, 'Dưa leo 150 g|Tỏi 2 tép|Thì là 5 g|Muối 5 g'],
    ['Dưa món', '🥕', 'muoi', 60, 1, 10000, 40, 1, 'Đu đủ xanh 60 g|Cà rốt 40 g|Củ cải trắng 40 g|Su hào 40 g|Nước mắm 20 ml|Đường 10 g'],
    ['Dưa giá', '🌱', 'muoi', 40, 3, 5000, 15, 1, 'Giá đỗ 150 g|Hẹ 20 g|Muối 5 g'],
    ['Gỏi cá trích', '🐟', 'nom', 220, 22, 40000, 30, 1, 'Cá trích tươi 120 g|Dừa nạo 20 g|Hành tây 0.3 củ|Rau sống 60 g|Bánh tráng 3 cái', 'Phi lê cá thật tươi, bóp với nước cốt chanh đến khi thịt trắng, trộn dừa nạo, hành tây; cuốn bánh tráng chấm nước mắm đậu phộng.'],
    ['Gỏi mít non', '🥗', 'nom', 180, 10, 18000, 40, 1, 'Mít non 150 g|Thịt ba chỉ 30 g|Tôm 30 g|Rau răm 10 g|Lạc rang 10 g']
  ]);

  // ============ BỮA SÁNG & MÓN MỘT TÔ / MÓN ĐƠN ============
  G('sang', [
    // --- Phở ---
    ['Phở bò tái chín', '🍜', 'nuocdung', 480, 28, 40000, 180, 0, 'Bánh phở 200 g|Thịt bò 80 g|Xương bò 200 g|Hành tây 0.5 củ|Gừng 20 g|Hoa hồi 2 cái|Quế 1 thanh|Hành lá 2 nhánh', '!Nướng thơm hành tây, gừng; rang hoa hồi, quế, thảo quả.|Chần xương bò, hầm cùng hành gừng nướng và túi gia vị 3 tiếng lửa nhỏ, hớt bọt, nêm muối, nước mắm, chút đường phèn.|Trụng bánh phở, xếp thịt chín thái mỏng và thịt tái lên, chan nước dùng thật sôi, thêm hành lá, ngò gai, chanh, ớt.'],
    ['Phở gà', '🍜', 'nuocdung', 420, 30, 35000, 90, 1, 'Bánh phở 180 g|Thịt gà 100 g|Hành tây 0.5 củ|Gừng 15 g|Hoa hồi 1 cái|Lá chanh 3 lá|Hành lá 2 nhánh', 'Luộc gà trong nồi nước dùng rồi vớt ra xé; ăn kèm lá chanh thái chỉ.'],
    ['Phở cuốn', '🌯', 'cuon', 380, 22, 35000, 30, 1, 'Bánh phở lá 150 g|Thịt bò 80 g|Xà lách 40 g|Rau thơm 20 g|Tỏi 2 tép', 'Xào bò với tỏi cho chín tới; trải lá bánh phở, cuốn bò với rau thơm, chấm nước mắm chua ngọt.'],
    ['Phở trộn', '🍜', 'tron', 450, 24, 35000, 25, 0, 'Bánh phở 180 g|Thịt bò 70 g|Rau thơm 20 g|Giá đỗ 40 g|Lạc rang 15 g|Hành phi 5 g'],
    ['Phở xào bò', '🍝', 'xao', 520, 26, 38000, 20, 0, 'Bánh phở 200 g|Thịt bò 80 g|Cải ngọt 80 g|Hành tây 0.5 củ', 'Xào bò tái rồi trút ra; áp chảo bánh phở cho hơi xém cạnh, cho rau và bò vào đảo đều, nêm xì dầu.'],
    ['Phở chua', '🍜', 'tron', 480, 20, 40000, 40, 0, 'Bánh phở 180 g|Thịt xá xíu 60 g|Gan lợn 30 g|Khoai lang 30 g|Lạc rang 15 g|Dưa chuột 40 g', 'Nước sốt chua ngọt từ giấm, đường, nước mắm, ngũ vị; rưới lên bánh phở với thịt, khoai lang chiên giòn, lạc.'],
    ['Phở sốt vang', '🍷', 'nuocdung', 560, 30, 45000, 120, 0, 'Bánh phở 180 g|Bắp bò 100 g|Cà chua 1 quả|Rượu vang đỏ 30 ml|Cà rốt 40 g'],
    ['Phở khô Gia Lai', '🍜', 'tron', 480, 26, 40000, 60, 0, 'Bánh phở sợi nhỏ 150 g|Thịt bò băm 50 g|Thịt bò tái 40 g|Hành phi 5 g|Nước tương 10 ml', 'Phở hai tô: tô phở trộn sốt xì dầu, thịt băm, hành phi; tô nước dùng bò ăn kèm riêng.'],
    // --- Bún ---
    ['Bún chả', '🍢', 'nuong', 560, 28, 40000, 60, 0, 'Bún tươi 200 g|Thịt nạc vai 80 g|Thịt ba chỉ 60 g|Đu đủ xanh 40 g|Rau sống 60 g|Nước mắm 20 ml', '!Ướp thịt thái miếng và thịt băm (viên dẹt) với nước mắm, đường, hành tím, tiêu, chút nước màu ít nhất 1 tiếng.|Nướng than hoa (hoặc nồi chiên không dầu 200°C) đến khi xém cạnh.|Pha nước chấm loãng chua ngọt, thả đu đủ cà rốt thái mỏng, cho thịt nướng vào; ăn với bún và rau sống.'],
    ['Bún bò Huế', '🍜', 'nuocdung', 560, 32, 45000, 150, 0, 'Bún sợi to 200 g|Bắp bò 80 g|Giò heo 60 g|Sả 3 cây|Mắm ruốc 10 g|Ớt sa tế 5 g|Rau sống 60 g', 'Nước dùng hầm xương, giò heo, bắp bò với nhiều sả; nêm mắm ruốc Huế (khuấy tan, lọc), thêm sa tế phi màu.'],
    ['Bún riêu cua', '🦀', 'nuocdung', 450, 22, 35000, 60, 0, 'Bún tươi 200 g|Cua đồng 150 g|Cà chua 2 quả|Đậu phụ 0.5 bìa|Mắm tôm 5 g|Rau sống 60 g', 'Làm riêu như canh riêu cua (lọc nước cua, để gạch nổi), thêm cà chua xào, đậu rán, mắm tôm; chan lên bún.'],
    ['Bún ốc', '🐌', 'nuocdung', 420, 22, 35000, 60, 0, 'Bún tươi 200 g|Ốc nhồi 200 g|Cà chua 2 quả|Đậu phụ 0.5 bìa|Giấm bỗng 20 ml|Rau sống 60 g', 'Xào ốc với nghệ, mẻ cho thơm; nước dùng chua nhẹ bằng giấm bỗng và cà chua.'],
    ['Bún cá', '🐟', 'nuocdung', 450, 28, 38000, 50, 1, 'Bún tươi 200 g|Cá lóc 120 g|Cà chua 1 quả|Thì là 10 g|Cần tây 30 g|Rau sống 50 g', 'Cá ướp nghệ, chiên vàng; nước dùng xương cá với cà chua, thả cá, thì là, cần vào cuối.'],
    ['Bún mọc', '🍜', 'nuocdung', 430, 24, 35000, 60, 0, 'Bún tươi 200 g|Giò sống 80 g|Sườn non 60 g|Nấm hương 3 cái|Hành lá 2 nhánh'],
    ['Bún thang', '🍜', 'nuocdung', 420, 28, 45000, 90, 1, 'Bún sợi nhỏ 180 g|Thịt gà 70 g|Trứng gà 1 quả|Giò lụa 30 g|Tôm khô 10 g|Nấm hương 3 cái|Củ cải khô 10 g', 'Tráng trứng thật mỏng thái chỉ; gà luộc xé, giò lụa thái chỉ; nước dùng gà, tôm khô trong vắt, thêm chút mắm tôm và tinh dầu cà cuống tuỳ thích.'],
    ['Bún đậu mắm tôm', '🧈', 'chien', 600, 30, 45000, 40, 0, 'Bún lá 200 g|Đậu phụ 1.5 bìa|Thịt chân giò luộc 60 g|Chả cốm 40 g|Mắm tôm 15 g|Rau thơm 40 g|Dưa chuột 60 g', 'Đậu rán vàng giòn; mắm tôm đánh bông với chanh/quất, chút đường, dầu nóng; ăn kèm bún lá, thịt luộc, chả cốm và rau kinh giới, tía tô.'],
    ['Bún mắm', '🍜', 'nuocdung', 520, 30, 45000, 60, 0, 'Bún tươi 200 g|Mắm cá linh 30 g|Tôm 50 g|Mực 40 g|Thịt heo quay 40 g|Cà tím 50 g|Rau sống 80 g'],
    ['Bún thịt nướng', '🍢', 'tron', 560, 26, 38000, 50, 0, 'Bún tươi 200 g|Thịt nạc vai 110 g|Sả 1 cây|Rau sống 60 g|Đồ chua 30 g|Lạc rang 15 g|Hành phi 5 g', 'Thịt ướp sả, mật ong, nướng thơm; xếp lên bún cùng rau, đồ chua, mỡ hành, chan nước mắm chua ngọt.'],
    ['Bún măng vịt', '🦆', 'nuocdung', 520, 30, 45000, 90, 0, 'Bún tươi 200 g|Thịt vịt 120 g|Măng khô 40 g|Gừng 15 g|Hành lá 2 nhánh', 'Luộc vịt với gừng, dùng nước luộc nấu măng; chấm thịt vịt với nước mắm gừng.'],
    ['Bún chả cá', '🐟', 'nuocdung', 460, 26, 38000, 50, 0, 'Bún tươi 200 g|Chả cá 100 g|Cà chua 1 quả|Bắp cải 60 g|Dứa 30 g|Hành lá 2 nhánh'],
    ['Bún bò Nam Bộ', '🥩', 'tron', 520, 28, 42000, 30, 0, 'Bún tươi 200 g|Thịt bò 100 g|Sả 1 cây|Rau sống 60 g|Giá đỗ 40 g|Lạc rang 15 g|Hành phi 5 g'],
    ['Bún mắm nêm', '🍜', 'tron', 500, 24, 35000, 40, 0, 'Bún tươi 200 g|Thịt ba chỉ luộc 60 g|Chả bò 40 g|Mắm nêm 20 ml|Dứa 30 g|Mít non 50 g|Rau sống 60 g', 'Pha mắm nêm với dứa băm, tỏi, ớt, đường, chanh; trộn với bún, thịt, chả và rau.'],
    ['Bún sứa', '🪼', 'nuocdung', 380, 22, 38000, 40, 1, 'Bún tươi 200 g|Sứa 80 g|Chả cá 50 g|Cà chua 1 quả|Rau muống 40 g'],
    ['Bún nước lèo', '🍜', 'nuocdung', 480, 26, 38000, 60, 0, 'Bún tươi 200 g|Cá lóc 80 g|Tôm 50 g|Mắm bò hóc 15 g|Sả 2 cây|Rau sống 80 g'],
    ['Bún ngan', '🦆', 'nuocdung', 500, 30, 45000, 90, 0, 'Bún tươi 200 g|Thịt ngan 120 g|Măng khô 30 g|Gừng 10 g|Hành lá 2 nhánh'],
    ['Bún tôm', '🦐', 'nuocdung', 420, 26, 40000, 50, 1, 'Bún tươi 200 g|Tôm 100 g|Cà chua 1 quả|Rau cần 40 g|Chả cá 30 g'],
    ['Bún hến', '🐚', 'tron', 420, 20, 30000, 40, 0, 'Bún tươi 180 g|Hến 200 g|Bánh đa 1 cái|Lạc rang 15 g|Rau thơm 40 g|Mắm ruốc 10 g'],
    ['Bún lươn', '🐍', 'nuocdung', 480, 26, 45000, 50, 0, 'Bún tươi 200 g|Lươn 120 g|Nghệ tươi 10 g|Sả 1 cây|Rau răm 10 g'],
    ['Bún bung', '🍜', 'nuocdung', 440, 22, 35000, 70, 0, 'Bún tươi 200 g|Sườn non 80 g|Dọc mùng 80 g|Cà chua 1 quả|Tía tô 10 g'],
    ['Bún dọc mùng', '🍜', 'nuocdung', 430, 22, 35000, 60, 0, 'Bún tươi 200 g|Giò sống 60 g|Sườn non 60 g|Dọc mùng 80 g|Cà chua 1 quả'],
    ['Bún cá rô đồng', '🐟', 'nuocdung', 460, 26, 38000, 60, 0, 'Bún tươi 200 g|Cá rô đồng 150 g|Cà chua 1 quả|Cải cúc 40 g|Thì là 10 g'],
    ['Bún mực', '🦑', 'nuocdung', 400, 26, 42000, 40, 1, 'Bún tươi 200 g|Mực ống 100 g|Chả mực 40 g|Cà chua 1 quả|Thơm 30 g'],
    ['Bún gạo lứt trộn ức gà', '🥗', 'tron', 380, 30, 35000, 25, 1, 'Bún gạo lứt 70 g|Ức gà 100 g|Dưa leo 60 g|Cà rốt 40 g|Rau thơm 20 g'],
    // --- Hủ tiếu, mì ---
    ['Hủ tiếu Nam Vang', '🍜', 'nuocdung', 500, 28, 45000, 90, 0, 'Hủ tiếu dai 180 g|Thịt nạc 50 g|Tôm 50 g|Gan lợn 30 g|Trứng cút 3 quả|Hẹ 20 g|Xương ống 150 g', 'Nước dùng ninh xương ống với củ cải, mực khô nướng, tôm khô cho ngọt thanh.'],
    ['Hủ tiếu khô', '🍜', 'tron', 480, 24, 40000, 40, 0, 'Hủ tiếu 180 g|Thịt nạc 50 g|Tôm 40 g|Hẹ 20 g|Xà lách 30 g|Nước tương 15 ml'],
    ['Hủ tiếu bò viên', '🍜', 'nuocdung', 460, 24, 38000, 60, 0, 'Hủ tiếu 180 g|Bò viên 100 g|Giá đỗ 40 g|Húng quế 10 g|Hành tây 0.3 củ'],
    ['Hủ tiếu xào', '🍝', 'xao', 520, 22, 35000, 20, 0, 'Hủ tiếu 200 g|Thịt bò 60 g|Cải ngọt 80 g|Giá đỗ 50 g'],
    ['Hủ tiếu mực', '🦑', 'nuocdung', 420, 26, 42000, 60, 1, 'Hủ tiếu 180 g|Mực ống 100 g|Tôm 40 g|Hẹ 20 g|Cần tây 20 g'],
    ['Hủ tiếu chay', '🍜', 'nuocdung', 380, 12, 25000, 60, 1, 'Hủ tiếu 180 g|Đậu phụ 0.5 bìa|Nấm rơm 60 g|Củ cải trắng 80 g|Cải thìa 60 g'],
    ['Mì Quảng', '🍜', 'nuocdung', 540, 28, 40000, 60, 0, 'Mì Quảng 200 g|Tôm 60 g|Thịt ba chỉ 60 g|Trứng cút 3 quả|Bánh tráng mè 1 cái|Lạc rang 15 g|Rau sống 60 g', 'Nước nhưn ít và đậm: phi hành, xào thịt tôm với nghệ, thêm nước xương; chan xâm xấp, ăn với bánh tráng mè, rau sống.'],
    ['Mì vịt tiềm', '🦆', 'nuocdung', 620, 32, 60000, 120, 0, 'Mì trứng 150 g|Đùi vịt 1 cái|Cải thìa 60 g|Nấm đông cô 3 cái|Ngũ vị hương 2 g', 'Chiên vàng đùi vịt đã ướp ngũ vị, tiềm lửa nhỏ trong nước dùng thuốc bắc đến khi mềm.'],
    ['Mì xào hải sản', '🍝', 'xao', 560, 28, 45000, 25, 0, 'Mì trứng 150 g|Tôm 50 g|Mực ống 50 g|Cải ngọt 80 g|Cà rốt 30 g|Dầu hào 10 ml'],
    ['Mì xào bò', '🍝', 'xao', 560, 26, 40000, 20, 0, 'Mì trứng 150 g|Thịt bò 80 g|Cải ngọt 80 g|Hành tây 0.5 củ'],
    ['Mì vằn thắn', '🥟', 'nuocdung', 450, 24, 40000, 60, 0, 'Mì trứng 120 g|Vỏ hoành thánh 8 cái|Thịt nạc băm 60 g|Tôm 40 g|Cải thìa 60 g|Hẹ 10 g'],
    ['Cao lầu', '🍜', 'tron', 520, 26, 40000, 40, 0, 'Sợi cao lầu 180 g|Thịt xá xíu 80 g|Rau sống 60 g|Giá đỗ 40 g|Tóp mỡ 10 g'],
    // --- Bánh canh, miến ---
    ['Bánh canh cua', '🦀', 'nuocdung', 480, 26, 50000, 60, 0, 'Bánh canh bột lọc 200 g|Thịt cua 60 g|Tôm 40 g|Chả cua 40 g|Trứng cút 3 quả|Hành lá 2 nhánh', 'Nước dùng sánh nhẹ bằng bột năng, có màu đỏ từ dầu điều.'],
    ['Bánh canh cá lóc', '🐟', 'nuocdung', 470, 28, 38000, 50, 0, 'Bánh canh 200 g|Cá lóc 120 g|Hành tím 2 củ|Hành lá 2 nhánh'],
    ['Bánh canh giò heo', '🍜', 'nuocdung', 560, 30, 45000, 90, 0, 'Bánh canh 200 g|Giò heo 150 g|Hành phi 5 g|Hành lá 2 nhánh'],
    ['Bánh canh chả cá', '🐟', 'nuocdung', 450, 24, 35000, 40, 0, 'Bánh canh 200 g|Chả cá 100 g|Hành lá 2 nhánh|Cà chua 1 quả'],
    ['Miến gà', '🐔', 'nuocdung', 400, 28, 35000, 60, 1, 'Miến dong 80 g|Thịt gà 100 g|Nấm hương 3 cái|Hành lá 2 nhánh|Rau răm 5 g'],
    ['Miến lươn', '🐍', 'nuocdung', 450, 24, 45000, 50, 0, 'Miến dong 80 g|Lươn 120 g|Giá đỗ 40 g|Rau răm 10 g|Hành phi 5 g', 'Lươn làm sạch, gỡ thịt, chiên giòn; nước dùng ninh từ xương lươn và xương heo.'],
    ['Miến xào cua', '🦀', 'xao', 480, 20, 50000, 30, 0, 'Miến dong 80 g|Thịt cua 60 g|Giá đỗ 50 g|Trứng gà 1 quả|Mộc nhĩ 3 g'],
    ['Miến ngan', '🦆', 'nuocdung', 450, 28, 45000, 90, 0, 'Miến dong 80 g|Thịt ngan 120 g|Măng khô 30 g|Hành lá 2 nhánh'],
    // --- Cháo ---
    ['Cháo gà', '🍲', 'chao', 330, 24, 28000, 60, 1, 'Gạo tẻ 50 g|Thịt gà 100 g|Hành lá 2 nhánh|Gừng 2 lát|Hành tây 0.3 củ'],
    ['Cháo lòng', '🍲', 'chao', 450, 26, 35000, 60, 0, 'Gạo tẻ 50 g|Lòng lợn 80 g|Tiết lợn 50 g|Dồi 30 g|Hành lá 2 nhánh|Quẩy 1 cái'],
    ['Cháo sườn', '🍲', 'chao', 380, 18, 25000, 90, 0, 'Gạo tẻ 50 g|Sườn sụn 100 g|Ruốc thịt 10 g|Quẩy 1 cái', 'Xay hoặc giã dập gạo để cháo sánh mịn; ninh sườn lấy nước rồi nấu cháo.'],
    ['Cháo vịt', '🦆', 'chao', 450, 26, 35000, 60, 0, 'Gạo tẻ 50 g|Thịt vịt 100 g|Gừng 15 g|Hành lá 2 nhánh'],
    ['Cháo cá lóc', '🐟', 'chao', 320, 24, 30000, 50, 1, 'Gạo tẻ 50 g|Cá lóc 120 g|Hành lá 2 nhánh|Gừng 2 lát|Rau răm 5 g'],
    ['Cháo trai', '🐚', 'chao', 300, 18, 25000, 50, 1, 'Gạo tẻ 50 g|Thịt trai 80 g|Hành lá 2 nhánh|Rau răm 5 g'],
    ['Cháo hàu', '🦪', 'chao', 300, 20, 30000, 40, 1, 'Gạo tẻ 50 g|Hàu 100 g|Hành lá 2 nhánh|Gừng 2 lát'],
    ['Cháo ếch', '🐸', 'chao', 330, 24, 35000, 50, 1, 'Gạo tẻ 50 g|Thịt ếch 100 g|Hành lá 2 nhánh|Gừng 2 lát'],
    ['Cháo đậu xanh', '🫘', 'chao', 260, 10, 10000, 50, 1, 'Gạo tẻ 40 g|Đậu xanh 30 g|Muối 1 g'],
    ['Cháo tôm bí đỏ', '🦐', 'chao', 280, 20, 28000, 40, 1, 'Gạo tẻ 50 g|Tôm 80 g|Bí đỏ 60 g|Hành lá 1 nhánh'],
    ['Cháo thịt bằm', '🍲', 'chao', 300, 18, 15000, 40, 1, 'Gạo tẻ 50 g|Thịt nạc băm 70 g|Hành lá 1 nhánh'],
    ['Cháo nấm chay', '🍄', 'chao', 240, 8, 18000, 40, 1, 'Gạo tẻ 50 g|Nấm rơm 60 g|Nấm hương 3 cái|Cà rốt 30 g'],
    ['Cháo hến', '🐚', 'chao', 300, 16, 22000, 40, 1, 'Gạo tẻ 50 g|Hến 200 g|Bánh đa 1 cái|Rau thơm 20 g'],
    ['Cháo bí đỏ thịt băm', '🎃', 'chao', 300, 16, 15000, 40, 1, 'Gạo tẻ 40 g|Bí đỏ 100 g|Thịt nạc băm 60 g'],
    ['Cháo tim cật', '🍲', 'chao', 380, 24, 35000, 50, 0, 'Gạo tẻ 50 g|Tim lợn 50 g|Cật lợn 50 g|Gừng 2 lát|Hành lá 2 nhánh'],
    ['Cháo lươn', '🐍', 'chao', 350, 22, 38000, 50, 1, 'Gạo tẻ 50 g|Lươn 100 g|Nghệ tươi 5 g|Rau răm 10 g|Hành lá 1 nhánh'],
    ['Cháo trắng hột vịt muối', '🥚', 'chao', 280, 12, 10000, 40, 0, 'Gạo tẻ 50 g|Trứng vịt muối 1 quả|Dưa mắm 20 g'],
    ['Cháo thịt bò', '🥩', 'chao', 330, 22, 30000, 40, 1, 'Gạo tẻ 50 g|Thịt bò 80 g|Gừng 2 lát|Hành lá 1 nhánh'],
    ['Cháo yến mạch cá hồi', '🍣', 'chao', 330, 24, 40000, 20, 1, 'Yến mạch cán dẹt 40 g|Cá hồi phi lê 80 g|Cải bó xôi 40 g|Hành lá 1 nhánh', 'Không cần nấu gạo: nấu yến mạch với nước dùng 5 phút, thêm cá hồi thái hạt lựu và rau.'],
    // --- Xôi ---
    ['Xôi gấc', '🍚', 'xoi', 420, 7, 15000, 60, 0, 'Gạo nếp 100 g|Gấc 50 g|Nước cốt dừa 20 ml|Đường 10 g', 'Trộn đều thịt gấc với gạo nếp đã ngâm, chút rượu trắng cho màu đẹp; khi xôi chín trộn thêm đường và nước cốt dừa.'],
    ['Xôi xéo', '🍚', 'xoi', 500, 12, 18000, 60, 0, 'Gạo nếp 100 g|Đậu xanh 30 g|Hành phi 10 g|Nghệ tươi 5 g', 'Nếp ngâm với nghệ cho vàng; đậu xanh đồ chín giã mịn, nắm thành nắm rồi thái lát mỏng phủ lên xôi, rắc hành phi, mỡ hành.'],
    ['Xôi lạc', '🍚', 'xoi', 480, 12, 12000, 60, 0, 'Gạo nếp 100 g|Lạc 30 g|Muối 1 g'],
    ['Xôi đậu xanh', '🍚', 'xoi', 450, 12, 12000, 60, 0, 'Gạo nếp 100 g|Đậu xanh 30 g|Muối vừng 5 g'],
    ['Xôi ngô', '🌽', 'xoi', 450, 10, 12000, 60, 0, 'Gạo nếp 80 g|Ngô nếp 80 g|Đậu xanh 20 g|Hành phi 5 g'],
    ['Xôi mặn', '🍚', 'xoi', 560, 20, 25000, 60, 0, 'Gạo nếp 100 g|Lạp xưởng 30 g|Chả lụa 30 g|Trứng cút 3 quả|Ruốc thịt 10 g|Hành phi 5 g'],
    ['Xôi khúc', '🍚', 'xoi', 520, 16, 20000, 90, 0, 'Gạo nếp 100 g|Lá khúc 30 g|Đậu xanh 30 g|Thịt ba chỉ 40 g', 'Lá khúc giã nhuyễn trộn bột nếp làm vỏ, bọc nhân đậu xanh, thịt mỡ, tiêu; lăn qua gạo nếp rồi đồ chín.'],
    ['Xôi gà', '🐔', 'xoi', 560, 26, 30000, 60, 0, 'Gạo nếp 100 g|Thịt gà 80 g|Hành phi 5 g|Lá chanh 2 lá'],
    ['Xôi lá cẩm', '🍚', 'xoi', 420, 7, 15000, 60, 0, 'Gạo nếp 100 g|Lá cẩm 20 g|Dừa nạo 20 g'],
    ['Xôi chiên phồng', '🍘', 'chien', 480, 6, 15000, 30, 0, 'Xôi trắng 150 g|Dầu ăn 20 ml', 'Nắm xôi thật chặt, cán dẹt; chiên ngập dầu lửa vừa, dùng muôi lăn liên tục để xôi phồng tròn đều.'],
    ['Xôi vò', '🍚', 'xoi', 470, 12, 15000, 60, 0, 'Gạo nếp 100 g|Đậu xanh 35 g|Mỡ nước 10 ml'],
    // --- Bánh mì ---
    ['Bánh mì thịt pate', '🥖', 'banhmi', 480, 20, 25000, 10, 0, 'Bánh mì 1 ổ|Pate 30 g|Chả lụa 40 g|Thịt nguội 30 g|Đồ chua 30 g|Rau mùi 5 g|Dưa leo 30 g'],
    ['Bánh mì chả cá', '🥖', 'banhmi', 450, 22, 22000, 10, 0, 'Bánh mì 1 ổ|Chả cá 80 g|Đồ chua 30 g|Rau mùi 5 g|Tương ớt 10 g'],
    ['Bánh mì xíu mại', '🥖', 'banhmi', 520, 22, 25000, 40, 0, 'Bánh mì 1 ổ|Thịt nạc vai băm 90 g|Cà chua 1 quả|Hành tím 1 củ'],
    ['Bánh mì chảo', '🍳', 'banhmi', 600, 28, 40000, 20, 0, 'Bánh mì 1 ổ|Trứng gà 1 quả|Pate 30 g|Xúc xích 1 cây|Bò viên 40 g|Xà lách 20 g', 'Làm nóng chảo gang, cho pate, bò viên, xúc xích, ốp la trứng ngay trong chảo; ăn kèm bánh mì nóng.'],
    ['Bánh mì trứng ốp la', '🍳', 'banhmi', 400, 16, 15000, 10, 0, 'Bánh mì 1 ổ|Trứng gà 2 quả|Dưa leo 30 g|Rau mùi 5 g|Nước tương 5 ml'],
    ['Bánh mì que', '🥖', 'banhmi', 380, 12, 15000, 30, 0, 'Bánh mì que 3 cái|Pate 40 g|Tương ớt 10 g'],
    ['Bánh mì thịt nướng', '🥖', 'banhmi', 520, 24, 28000, 40, 0, 'Bánh mì 1 ổ|Thịt nạc vai 90 g|Sả 1 cây|Đồ chua 30 g|Rau mùi 5 g'],
    ['Bánh mì heo quay', '🥖', 'banhmi', 560, 22, 30000, 10, 0, 'Bánh mì 1 ổ|Thịt heo quay 80 g|Đồ chua 30 g|Dưa leo 30 g|Rau mùi 5 g'],
    ['Bánh mì nguyên cám kẹp ức gà', '🥪', 'banhmi', 360, 30, 28000, 20, 1, 'Bánh mì nguyên cám 2 lát|Ức gà 100 g|Xà lách 30 g|Cà chua 1 quả|Dưa leo 30 g'],
    ['Bánh mì nướng muối ớt', '🌶️', 'nuong', 420, 12, 18000, 20, 0, 'Bánh mì 1 ổ|Bơ 10 g|Ruốc thịt 10 g|Xúc xích 0.5 cây|Hành lá 2 nhánh|Tương ớt 10 g', 'Xẻ đôi bánh mì, quét mỡ hành, bơ, sa tế; nướng giòn rồi rắc chà bông, xúc xích, hành phi.'],
    ['Bò kho bánh mì', '🍲', 'om', 560, 30, 45000, 120, 0, 'Bắp bò 150 g|Cà rốt 60 g|Sả 2 cây|Hoa hồi 1 cái|Bột bò kho 5 g|Bánh mì 1 ổ', 'Ướp bò với bột bò kho, sả, ngũ vị; xào săn, hầm với nước dừa 90 phút, thêm cà rốt; ăn kèm bánh mì, húng quế.'],
    ['Bò né', '🍳', 'banhmi', 620, 36, 55000, 20, 0, 'Thịt thăn bò 120 g|Trứng gà 1 quả|Pate 30 g|Hành tây 0.5 củ|Bánh mì 1 ổ', 'Đập mỏng bò, ướp tỏi, dầu hào; để chảo gang thật nóng, né bò với bơ, ốp la trứng và pate cùng chảo.'],
    // --- Bánh ---
    ['Bánh cuốn nhân thịt', '🥟', 'banh', 380, 16, 25000, 60, 0, 'Bột gạo 70 g|Thịt nạc băm 60 g|Mộc nhĩ 5 g|Hành phi 5 g|Chả lụa 30 g', 'Tráng bột thật mỏng trên nồi hấp căng vải hoặc chảo chống dính, cho nhân thịt mộc nhĩ xào vào rồi cuộn lại.'],
    ['Bánh ướt lòng gà', '🥟', 'banh', 400, 24, 35000, 50, 0, 'Bánh ướt 200 g|Lòng gà 80 g|Thịt gà 50 g|Rau răm 10 g|Hành phi 5 g'],
    ['Bánh xèo', '🥞', 'banh', 550, 20, 35000, 50, 0, 'Bột gạo 60 g|Nước cốt dừa 40 ml|Bột nghệ 2 g|Tôm 50 g|Thịt ba chỉ 50 g|Giá đỗ 60 g|Rau sống 80 g', '!Pha bột gạo với nước, nước cốt dừa, bột nghệ, hành lá; để nghỉ 30 phút.|Phi thịt tôm trong chảo nóng, đổ một vá bột láng mỏng, thêm giá, đậy nắp 2 phút rồi mở nắp để bánh giòn.|Gập đôi bánh, ăn cuốn với cải bẹ xanh, rau sống, chấm nước mắm chua ngọt.'],
    ['Bánh khọt', '🥞', 'banh', 480, 16, 35000, 40, 0, 'Bột gạo 60 g|Nước cốt dừa 40 ml|Tôm 60 g|Hành lá 2 nhánh|Rau sống 80 g', 'Đổ bột vào khuôn bánh khọt có dầu nóng, đặt tôm lên, đậy nắp đến khi đáy vàng giòn; ăn cuốn rau.'],
    ['Bánh căn', '🥞', 'banh', 400, 16, 30000, 40, 0, 'Bột gạo 70 g|Trứng cút 4 quả|Tôm 40 g|Mực ống 30 g|Mỡ hành 10 ml', 'Đổ bột vào khuôn đất nung, đập trứng cút lên trên, đậy nắp; chấm nước mắm nêm hoặc nước cá kho.'],
    ['Bánh bèo', '🥟', 'banh', 330, 12, 25000, 50, 0, 'Bột gạo 70 g|Tôm khô 15 g|Tóp mỡ 10 g|Mỡ hành 10 ml'],
    ['Bánh nậm', '🥟', 'banh', 320, 12, 25000, 60, 0, 'Bột gạo 60 g|Tôm 40 g|Thịt nạc băm 40 g|Lá dong 4 lá'],
    ['Bánh bột lọc', '🥟', 'banh', 360, 12, 25000, 60, 0, 'Bột năng 70 g|Tôm 50 g|Thịt ba chỉ 40 g|Lá chuối 4 lá'],
    ['Bánh đúc nóng', '🥣', 'banh', 360, 12, 20000, 50, 0, 'Bột gạo tẻ 70 g|Thịt nạc băm 60 g|Mộc nhĩ 5 g|Hành phi 5 g', 'Quấy bột gạo với nước vôi trong loãng đến khi sánh dẻo, múc ra bát, rưới nhân thịt mộc nhĩ và nước mắm chua ngọt.'],
    ['Bánh giò', '🥟', 'banh', 420, 14, 22000, 70, 0, 'Bột gạo tẻ 70 g|Thịt nạc băm 60 g|Mộc nhĩ 5 g|Hành tím 1 củ|Lá chuối 2 lá'],
    ['Bánh chưng', '🟩', 'banh', 520, 16, 30000, 600, 0, 'Gạo nếp 120 g|Đậu xanh 40 g|Thịt ba chỉ 60 g|Lá dong 3 lá|Tiêu 1 g', '!Ngâm gạo nếp và đậu xanh qua đêm; ướp thịt với muối, tiêu, hành tím.|Gói lá dong vuông: một lớp gạo, đậu, thịt, đậu, gạo rồi buộc lạt chặt tay.|Luộc 8–10 tiếng, luôn giữ nước ngập bánh; vớt ra ép cho chặt và ráo.'],
    ['Bánh tét', '🟩', 'banh', 520, 16, 30000, 480, 0, 'Gạo nếp 120 g|Đậu xanh 40 g|Thịt ba chỉ 60 g|Lá chuối 3 lá'],
    ['Bánh bao nhân thịt', '🥟', 'banh', 380, 15, 18000, 90, 0, 'Bột bánh bao 90 g|Thịt nạc băm 50 g|Trứng cút 1 quả|Lạp xưởng 15 g|Mộc nhĩ 3 g'],
    ['Bánh hỏi heo quay', '🍖', 'cuon', 560, 24, 40000, 20, 0, 'Bánh hỏi 150 g|Thịt heo quay 90 g|Mỡ hành 10 ml|Rau sống 60 g|Đồ chua 30 g'],
    ['Bánh tráng nướng', '🍕', 'nuong', 350, 12, 18000, 15, 0, 'Bánh tráng 1 cái|Trứng cút 3 quả|Ruốc thịt 10 g|Hành lá 2 nhánh|Tôm khô 5 g', 'Nướng bánh tráng trên than hoặc chảo chống dính, đập trứng cút dàn đều, rắc topping, nướng đến khi giòn.'],
    ['Bánh tráng trộn', '🥗', 'tron', 380, 10, 20000, 15, 0, 'Bánh tráng 60 g|Xoài xanh 50 g|Trứng cút 3 quả|Khô bò 15 g|Rau răm 10 g|Tôm khô 5 g'],
    ['Bánh đa cua', '🦀', 'nuocdung', 480, 24, 40000, 60, 0, 'Bánh đa đỏ 120 g|Cua đồng 120 g|Chả lá lốt 40 g|Rau muống 40 g|Thịt bò 40 g'],
    ['Bánh gối', '🥟', 'chien', 380, 12, 20000, 50, 0, 'Bột mì 60 g|Thịt nạc băm 40 g|Miến 10 g|Trứng cút 2 quả|Mộc nhĩ 3 g'],
    ['Bánh tôm', '🦐', 'chien', 420, 16, 30000, 40, 0, 'Bột mì 50 g|Khoai lang 80 g|Tôm 60 g|Rau sống 60 g'],
    ['Bánh tằm bì', '🍜', 'tron', 480, 18, 30000, 30, 0, 'Bánh tằm 180 g|Bì heo 40 g|Thịt nạc 40 g|Nước cốt dừa 30 ml|Rau sống 60 g'],
    ['Bánh đập', '🍘', 'banh', 320, 10, 18000, 30, 0, 'Bánh tráng nướng 1 cái|Bánh ướt 80 g|Mắm nêm 15 ml|Hành lá 1 nhánh'],
    ['Bánh ram ít', '🥟', 'banh', 400, 12, 25000, 60, 0, 'Bột nếp 70 g|Tôm 50 g|Thịt nạc băm 40 g|Bánh ram 2 cái'],
    ['Bánh ít nhân tôm thịt', '🥟', 'banh', 380, 12, 22000, 60, 0, 'Bột nếp 80 g|Tôm 40 g|Thịt nạc băm 40 g|Lá chuối 3 lá'],
    ['Bánh tẻ', '🥟', 'banh', 360, 12, 18000, 60, 0, 'Bột gạo tẻ 80 g|Thịt nạc băm 50 g|Mộc nhĩ 3 g|Lá dong 2 lá'],
    ['Bánh bột chiên', '🍳', 'chien', 520, 12, 25000, 30, 0, 'Bột gạo cắt miếng 180 g|Trứng gà 1 quả|Đu đủ ngâm 30 g|Nước tương 15 ml', 'Chiên bột vàng giòn, đổ trứng đánh tan lên, lật mặt; ăn kèm đu đủ ngâm chua và nước tương pha giấm.'],
    // --- Cơm đĩa / cơm một món ---
    ['Cơm tấm sườn bì chả', '🍚', 'nuong', 750, 36, 45000, 60, 0, 'Gạo tấm 100 g|Sườn cốt lết 150 g|Bì heo 30 g|Chả trứng 60 g|Mỡ hành 10 ml|Đồ chua 30 g', 'Sườn ướp sả, mật ong, nước mắm qua đêm rồi nướng; ăn với cơm tấm, bì, chả trứng hấp, mỡ hành, nước mắm chua ngọt.'],
    ['Cơm gà', '🍚', 'com', 620, 32, 40000, 60, 0, 'Gạo tẻ 100 g|Thịt gà 120 g|Nghệ tươi 5 g|Hành tây 0.3 củ|Rau răm 10 g', '!Luộc gà với gừng, giữ nước luộc; gà xé phay trộn hành tây, rau răm.|Nấu cơm bằng nước luộc gà với chút mỡ gà và nghệ cho hạt cơm vàng, tơi.|Dọn cơm với gà xé, đu đủ ngâm và nước chấm tương ớt.'],
    ['Cơm rang dưa bò', '🍛', 'com', 640, 26, 40000, 20, 0, 'Cơm nguội 200 g|Thịt bò 80 g|Dưa cải chua 60 g|Trứng gà 1 quả|Hành lá 1 nhánh'],
    ['Cơm chiên Dương Châu', '🍛', 'com', 620, 22, 35000, 25, 0, 'Cơm nguội 200 g|Lạp xưởng 30 g|Tôm 40 g|Trứng gà 1 quả|Đậu Hà Lan 30 g|Cà rốt 30 g'],
    ['Cơm rang trứng', '🍳', 'com', 520, 16, 15000, 15, 0, 'Cơm nguội 200 g|Trứng gà 2 quả|Hành lá 2 nhánh'],
    ['Cơm hến', '🐚', 'tron', 450, 18, 25000, 40, 0, 'Cơm nguội 150 g|Hến 200 g|Bánh đa 1 cái|Lạc rang 15 g|Rau thơm 40 g|Mắm ruốc 10 g'],
    ['Cơm gà xối mỡ', '🍗', 'com', 780, 34, 45000, 45, 0, 'Gạo tẻ 100 g|Đùi gà 200 g|Cà chua 1 quả|Dưa leo 40 g', 'Luộc sơ đùi gà rồi chiên ngập dầu, liên tục xối dầu nóng lên da cho giòn; ăn với cơm chiên cà chua.'],
    ['Cơm chiên cá mặn', '🍛', 'com', 600, 22, 30000, 20, 0, 'Cơm nguội 200 g|Cá mặn 30 g|Trứng gà 1 quả|Xà lách 30 g|Hành lá 1 nhánh'],
    ['Cơm tay cầm', '🍲', 'com', 620, 26, 40000, 50, 0, 'Gạo tẻ 100 g|Thịt gà 70 g|Lạp xưởng 30 g|Nấm rơm 40 g|Củ cải trắng 40 g', 'Xào chín gà, lạp xưởng, nấm; cho gạo vào nồi đất (tay cầm) đảo cùng rồi nấu chín cơm.'],
    ['Cơm chiên hải sản', '🍛', 'com', 600, 26, 45000, 25, 0, 'Cơm nguội 200 g|Tôm 50 g|Mực ống 50 g|Trứng gà 1 quả|Ngô ngọt 30 g'],
    ['Cơm gạo lứt trộn rau củ', '🥗', 'tron', 420, 18, 30000, 20, 1, 'Cơm gạo lứt 150 g|Ức gà 70 g|Cà rốt 40 g|Bông cải xanh 50 g|Rong biển 3 g|Trứng gà 1 quả'],
    // --- Lẩu ---
    ['Lẩu Thái hải sản', '🍲', 'lau', 520, 36, 90000, 60, 0, 'Tôm 80 g|Mực ống 70 g|Nghêu 100 g|Sả 2 cây|Lá chanh 3 lá|Nấm rơm 60 g|Rau muống 80 g|Bún tươi 120 g'],
    ['Lẩu mắm', '🍲', 'lau', 560, 34, 85000, 70, 0, 'Mắm cá linh 40 g|Cá basa 80 g|Tôm 60 g|Thịt ba chỉ 50 g|Cà tím 60 g|Rau đồng 120 g|Bún tươi 120 g'],
    ['Lẩu gà lá é', '🍲', 'lau', 520, 36, 75000, 60, 0, 'Thịt gà 180 g|Lá é 30 g|Măng chua 60 g|Nấm rơm 60 g|Bún tươi 120 g'],
    ['Lẩu cá kèo', '🍲', 'lau', 480, 32, 70000, 50, 0, 'Cá kèo 180 g|Lá giang 30 g|Me chua 15 g|Rau đắng 80 g|Bún tươi 120 g'],
    ['Lẩu riêu cua bắp bò', '🦀', 'lau', 560, 36, 90000, 70, 0, 'Cua đồng 150 g|Bắp bò 100 g|Đậu phụ 0.5 bìa|Cà chua 2 quả|Rau muống 80 g|Bún tươi 120 g'],
    ['Lẩu dê', '🐐', 'lau', 620, 40, 110000, 120, 0, 'Thịt dê 200 g|Thuốc bắc 1 gói|Chao 1 miếng|Rau cải 100 g|Đậu phụ 0.5 bìa|Mì trứng 80 g'],
    ['Lẩu nấm chay', '🍄', 'lau', 380, 16, 60000, 60, 1, 'Nấm kim châm 80 g|Nấm đùi gà 80 g|Nấm hương 4 cái|Đậu phụ 0.5 bìa|Củ cải trắng 80 g|Rau cải 100 g'],
    ['Lẩu ếch măng cay', '🐸', 'lau', 520, 36, 80000, 60, 0, 'Thịt ếch 180 g|Măng chua 80 g|Sả 2 cây|Ớt 2 quả|Rau muống 80 g|Bún tươi 120 g'],
    ['Lẩu cá linh bông điên điển', '🍲', 'lau', 460, 30, 75000, 50, 0, 'Cá linh 180 g|Bông điên điển 80 g|Me chua 15 g|Rau muống 80 g|Bún tươi 120 g'],
    ['Lẩu gà nấm', '🍄', 'lau', 520, 38, 75000, 60, 1, 'Thịt gà 180 g|Nấm hương 4 cái|Nấm kim châm 80 g|Táo đỏ 3 quả|Rau cải 100 g'],
    // --- Cuốn, súp, món khác ---
    ['Gỏi cuốn tôm thịt', '🌯', 'cuon', 300, 20, 30000, 30, 1, 'Bánh tráng 3 cái|Tôm 60 g|Thịt ba chỉ 50 g|Bún tươi 60 g|Rau sống 50 g|Hẹ 10 g', 'Tôm luộc chẻ đôi, thịt luộc thái mỏng; cuốn chặt với bún, rau, để cọng hẹ ló ra; chấm tương đen pha lạc hoặc mắm nêm.'],
    ['Bò bía', '🌯', 'cuon', 320, 12, 22000, 40, 0, 'Bánh tráng 3 cái|Củ đậu 100 g|Lạp xưởng 30 g|Trứng gà 1 quả|Tôm khô 10 g|Xà lách 30 g'],
    ['Nem nướng', '🍢', 'cuon', 480, 24, 40000, 60, 0, 'Thịt nạc vai xay 120 g|Bánh tráng 4 cái|Rau sống 60 g|Dưa leo 40 g|Bún tươi 60 g', 'Quết thịt với mỡ, tỏi, đường, nước mắm cho dẻo; vo cây xiên que nướng vàng, cuốn với rau, chấm nước tương đậu xay.'],
    ['Bánh tráng cuốn thịt heo', '🌯', 'cuon', 420, 24, 35000, 40, 1, 'Thịt ba chỉ 120 g|Bánh tráng 4 cái|Rau sống 80 g|Dưa leo 50 g|Mắm nêm 15 ml'],
    ['Súp cua', '🦀', 'canh', 260, 16, 30000, 40, 1, 'Thịt cua 60 g|Trứng gà 1 quả|Ngô ngọt 40 g|Nấm tuyết 5 g|Bột năng 10 g', 'Nấu nước dùng gà, cho cua, ngô, nấm vào, thêm bột năng cho sánh, vừa khuấy vừa rót trứng thành sợi.'],
    ['Súp gà ngô non', '🌽', 'canh', 250, 18, 25000, 40, 1, 'Thịt gà 80 g|Ngô ngọt 60 g|Trứng gà 1 quả|Bột năng 10 g|Hành lá 1 nhánh'],
    ['Cháo canh', '🍜', 'nuocdung', 400, 22, 30000, 60, 0, 'Bột gạo cắt sợi 150 g|Cá lóc 80 g|Thịt nạc 40 g|Hành lá 2 nhánh'],
    ['Bánh cuốn chay', '🥟', 'banh', 320, 9, 20000, 50, 1, 'Bột gạo 70 g|Nấm hương 4 cái|Mộc nhĩ 5 g|Củ đậu 50 g|Hành phi 5 g'],
    ['Bánh canh ghẹ', '🦀', 'nuocdung', 480, 28, 60000, 60, 0, 'Bánh canh 200 g|Ghẹ 200 g|Chả cá 40 g|Hành lá 2 nhánh'],
    ['Bún quậy', '🍜', 'nuocdung', 420, 26, 45000, 40, 0, 'Bún tươi 180 g|Chả tôm 80 g|Chả cá 50 g|Hành lá 2 nhánh', 'Tự pha nước chấm: muối, đường, bột ngọt tuỳ chọn, tắc, tương ớt, nước mắm rồi "quậy" đều trong chén.'],
    ['Bánh khoái', '🥞', 'banh', 520, 20, 35000, 40, 0, 'Bột gạo 60 g|Trứng gà 1 quả|Tôm 50 g|Thịt ba chỉ 40 g|Giá đỗ 40 g|Rau sống 60 g'],
    ['Cơm âm phủ', '🍚', 'tron', 620, 26, 40000, 50, 0, 'Cơm trắng 180 g|Thịt nạc 50 g|Tôm 40 g|Trứng gà 1 quả|Chả lụa 30 g|Dưa leo 40 g|Rau thơm 20 g']
  ]);

  // ======================= TINH BỘT =======================
  G('tinhbot', [
    ['Cơm trắng (1 chén)', '🍚', 'don', 200, 4, 3000, 30, 1, 'Gạo tẻ 55 g'],
    ['Ngô luộc', '🌽', 'luoc', 180, 6, 6000, 25, 1, 'Ngô nếp 1 bắp'],
    ['Sắn luộc', '🥔', 'luoc', 200, 2, 5000, 30, 1, 'Sắn 150 g'],
    ['Khoai tây luộc', '🥔', 'luoc', 120, 3, 5000, 20, 1, 'Khoai tây 150 g'],
    ['Khoai môn hấp', '🥔', 'hap', 160, 3, 7000, 25, 1, 'Khoai môn 140 g'],
    ['Cơm lam', '🎋', 'don', 250, 5, 10000, 60, 1, 'Gạo nếp nương 70 g|Ống tre 1 ống', '!Ngâm gạo nếp nương 4–6 tiếng, cho vào ống tre non cùng chút muối, nước xâm xấp.|Nút miệng ống bằng lá chuối, nướng trên than, xoay đều 40–60 phút.|Chẻ bỏ vỏ ống, ăn với muối vừng hoặc thịt nướng.'],
    ['Cơm nắm muối vừng', '🍙', 'don', 260, 6, 5000, 35, 0, 'Gạo tẻ 70 g|Vừng rang 10 g|Muối 1 g', '!Nấu cơm dẻo hơn bình thường, để còn ấm.|Cho cơm vào khăn sạch, nắm chặt tay thành khối, để nguội rồi cắt miếng.|Giã vừng rang với muối, chấm cùng cơm nắm.'],
    ['Xôi trắng', '🍚', 'xoi', 320, 6, 7000, 60, 0, 'Gạo nếp 90 g|Muối 1 g'],
    ['Bún tươi (1 phần)', '🍜', 'don', 200, 4, 5000, 5, 1, 'Bún tươi 180 g', '!Trụng bún qua nước sôi cho nóng.|Để ráo nước.|Ăn kèm món mặn hoặc chan canh.'],
    ['Cơm gạo huyết rồng', '🍚', 'don', 180, 4, 5000, 45, 1, 'Gạo huyết rồng 50 g', '!Vo gạo, ngâm 2–3 tiếng.|Nấu với tỉ lệ 1 gạo : 2 nước, ủ thêm 10 phút.|Xới tơi, ăn thay cơm trắng.'],
    ['Bánh mì nguyên cám (2 lát)', '🍞', 'don', 160, 6, 6000, 5, 1, 'Bánh mì nguyên cám 2 lát', '!Nướng sơ bánh mì cho giòn.|Có thể phết mỏng bơ đậu phộng hoặc ăn kèm món mặn.|Bảo quản phần còn lại trong túi kín.']
  ]);

  var api = { DISHES: OUT, normalize: norm, slug: slug, parseIng: parseIng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FoodDataExtra = api;
})(this);
