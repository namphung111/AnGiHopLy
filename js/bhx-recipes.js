/*
 * Cách nấu và định lượng chuẩn theo các bài công thức của Bách Hóa Xanh (mục "Kinh nghiệm hay").
 * Chỉ lấy số liệu (nguyên liệu, định lượng, thời gian); các bước nấu được viết lại bằng lời của mình,
 * kèm link bài gốc (ref) để người đọc xem chi tiết. Không chép ảnh hay câu chữ của bài.
 *
 * Định lượng ở đây là cho 1 người: lấy tổng định lượng của bài chia cho số người ăn bài ghi
 * (bài ghi khoảng, VD 4–6 người, thì lấy số giữa). Ghi chú cách quy đổi ở `note`.
 * Gia vị bài không ghi định lượng thì dùng lượng thường dùng cho 1 người.
 */
(function (root) {
  var BASE = 'https://www.bachhoaxanh.com/kinh-nghiem-hay/';
  var RECIPES = {
    'thit-kho-trung': {
      ref: BASE + 'cach-nau-thit-kho-tau-dung-kieu-nam-bo-cho-ngay-tet-1058044',
      note: 'Bài nấu 1 kg thịt, 8 trứng vịt cho 4–6 người, chia ra 5 phần.',
      time: 75,
      ing: [['Thịt ba chỉ', 200, 'g'], ['Trứng vịt', 1.5, 'quả'], ['Nước dừa', 140, 'ml'], ['Hành tím', 8, 'g'], ['Tỏi', 4, 'g'],
        ['Ớt', 4, 'g'], ['Nước mắm', 15, 'ml'], ['Đường', 5, 'g'], ['Nước màu', 5, 'ml']],
      steps: [
        'Thịt rửa sạch, cắt khối vuông to cỡ 4–5 cm để kho lâu không bị nát. Trứng luộc chín, bóc vỏ.',
        'Ướp thịt với hành, tỏi băm, nước mắm, đường và nước màu khoảng 30 phút.',
        'Cho thịt vào nồi xào lửa vừa tới khi săn mặt, rồi đổ nước dừa và một ít nước sôi xâm xấp mặt thịt.',
        'Hạ nhỏ lửa, kho khoảng 1 tiếng, chịu khó hớt bọt để nước trong. Kho được nửa chừng thì thả trứng vào.',
        'Nêm lại cho vừa, tắt bếp khi thịt mềm và nước kho ngả màu cánh gián. Thêm ớt nếu thích cay.'
      ]
    },
    'ca-kho-to': {
      ref: BASE + 'cach-lam-ca-loc-kho-to-ngon-com-chuan-vi-mien-nam-1194292',
      note: 'Bài dùng 1 con cá lóc (khoảng 700–800 g) cho 3–4 người.',
      time: 40,
      ing: [['Cá lóc', 200, 'g'], ['Hành tím', 8, 'g'], ['Tỏi', 4, 'g'], ['Hành lá', 5, 'g'], ['Ớt', 4, 'g'],
        ['Nước mắm', 15, 'ml'], ['Đường', 5, 'g'], ['Tiêu', 1, 'g']],
      steps: [
        'Làm sạch cá, nhớ rửa kỹ phần máu trong bụng cho đỡ tanh, rồi cắt khúc vừa ăn.',
        'Ướp cá với hành tím, tỏi băm, nước mắm và gia vị khoảng 15 phút.',
        'Thắng đường trong tộ (hoặc nồi đất) tới khi ngả màu nâu, xếp cá vào.',
        'Kho lửa nhỏ tới khi nước sệt lại, hạn chế đảo để cá giữ nguyên miếng.',
        'Rắc hành lá, ớt và tiêu lên trên, ăn nóng với cơm.'
      ]
    },
    'suon-xao-chua-ngot': {
      ref: BASE + 'cach-lam-suon-xao-chua-ngot-964475',
      note: 'Bài dùng 500 g sườn non cho 4 người.',
      time: 50,
      ing: [['Sườn non', 125, 'g'], ['Hành tây', 40, 'g'], ['Hành tím', 5, 'g'], ['Tỏi', 4, 'g'], ['Bột năng', 5, 'g'],
        ['Rau mùi', 3, 'g'], ['Ớt', 2, 'g'], ['Chanh', 15, 'g'], ['Nước mắm', 10, 'ml'], ['Đường', 10, 'g'], ['Giấm', 5, 'ml']],
      steps: [
        'Rửa sườn với nước ấm pha chút muối và giấm cho sạch, chặt miếng vừa ăn, để ráo.',
        'Lăn sườn qua một lớp bột năng mỏng rồi chiên vàng đều các mặt.',
        'Pha riêng hai chén: một chén nước sốt mặn (nước mắm, hạt nêm) và một chén chua ngọt (đường, nước cốt chanh, giấm).',
        'Phi thơm hành tỏi, cho sườn và chén nước sốt mặn vào, thêm chút nước, đậy nắp om 15–20 phút cho thấm.',
        'Đổ chén chua ngọt vào, đun tới khi sốt sánh lại thì cho hành tây vào đảo nhanh, rắc rau mùi và ớt.'
      ]
    },
    'canh-rau-ngot': {
      ref: BASE + 'giai-nhiet-nang-he-voi-canh-rau-ngot-thit-bam-1162382',
      note: 'Bài dùng 1 bó rau ngót và 100 g thịt băm, tính cho khoảng 3 người.',
      time: 15,
      ing: [['Rau ngót', 80, 'g'], ['Thịt nạc băm', 35, 'g'], ['Hành tím', 4, 'g'], ['Nước mắm', 5, 'ml']],
      steps: [
        'Tuốt lá rau ngót, rửa sạch rồi vò nhẹ cho lá mềm, canh sẽ ngọt hơn.',
        'Ướp thịt băm với hạt nêm, tiêu và chút nước mắm khoảng 5 phút.',
        'Phi thơm hành, cho thịt vào xào tơi rồi đổ nước vào đun sôi.',
        'Nước sôi thì cho rau vào, mở nắp nấu khoảng 3 phút để rau giữ màu xanh, nêm lại rồi tắt bếp.'
      ]
    },
    'trung-chien-thit-bam': {
      ref: BASE + 'bi-quyet-lam-trung-chien-thit-bam-thit-noi-len-lop-trung-uot-mem-1178954',
      note: 'Bài dùng 4 trứng gà và 100 g thịt băm cho 2–3 người.',
      time: 20,
      ing: [['Trứng gà', 1.5, 'quả'], ['Thịt nạc băm', 40, 'g'], ['Hành tím', 6, 'g'], ['Hành lá', 5, 'g'], ['Dầu ăn', 10, 'ml']],
      steps: [
        'Ướp thịt băm với hành tím băm, tiêu và hạt nêm.',
        'Đánh tan trứng cùng chút tiêu, hạt nêm và hành lá thái nhỏ.',
        'Xào thịt cho chín sơ, sau đó trộn vào bát trứng hoặc dàn đều thịt ra chảo.',
        'Đổ trứng vào chảo, để lửa nhỏ tới khi mặt dưới vàng thì lật, chiên thêm chút cho chín đều.'
      ]
    },
    'dau-nhoi-thit': {
      ref: BASE + 'cach-lam-dau-hu-nhoi-thit-sot-ca-ngon-dam-da-cua-ban-thuy-hang-1211786',
      note: 'Bài dùng 8 miếng đậu chiên, 100 g thịt, 3 quả cà chua cho 4 người.',
      time: 30,
      ing: [['Đậu phụ', 100, 'g'], ['Thịt nạc băm', 25, 'g'], ['Cà chua', 60, 'g'], ['Mộc nhĩ', 5, 'g'], ['Hành tím', 4, 'g'],
        ['Hành lá', 5, 'g'], ['Dầu ăn', 10, 'ml']],
      steps: [
        'Ngâm mộc nhĩ cho nở, thái sợi; trộn với thịt băm, hành tím và gia vị làm nhân.',
        'Rạch một đường trên mỗi miếng đậu chiên, nhồi nhân vào thật chặt.',
        'Phi hành, xào cà chua tới khi nhừ, nêm gia vị và thêm khoảng nửa chén nước.',
        'Xếp đậu vào chảo sốt, đậy nắp om lửa nhỏ 10–15 phút cho nhân chín, rắc hành lá.'
      ]
    },
    'ga-kho-nghe': {
      ref: BASE + 'cach-lam-ga-kho-nghe-vang-uom-bat-mat-1171134',
      note: 'Bài dùng 1 kg gà cho 3–4 người (tính cả xương).',
      time: 50,
      ing: [['Thịt gà', 250, 'g'], ['Nghệ tươi', 10, 'g'], ['Hành tím', 8, 'g'], ['Tỏi', 4, 'g'], ['Gừng', 5, 'g'],
        ['Sả', 20, 'g'], ['Ớt', 2, 'g'], ['Hành lá', 5, 'g'], ['Nước mắm', 10, 'ml'], ['Đường', 3, 'g']],
      steps: [
        'Xát gà với muối và chút rượu trắng để khử mùi, rửa lại rồi chặt miếng.',
        'Ướp gà với nghệ giã nhuyễn, hành tỏi, gừng, sả băm và gia vị cho thấm.',
        'Phi thơm sả và hành tỏi, cho gà vào xào tới khi săn thịt.',
        'Thêm ít nước, kho lửa nhỏ tới khi gà mềm, nước kho sánh và vàng, rắc hành lá và ớt.'
      ]
    },
    'bo-xao-rau-muong': {
      ref: BASE + 'an-het-ca-noi-com-voi-mon-rau-muong-xao-thit-bo-1172459',
      note: 'Bài dùng 300 g bò và 1 bó rau muống cho 2 người.',
      time: 20,
      ing: [['Thịt bò', 150, 'g'], ['Rau muống', 200, 'g'], ['Tỏi', 8, 'g'], ['Dầu hào', 10, 'ml'], ['Dầu ăn', 10, 'ml']],
      steps: [
        'Thái bò mỏng ngang thớ, ướp với dầu hào, tiêu và một ít tỏi băm.',
        'Nhặt rau muống, chẻ đôi cọng to, rửa sạch và để ráo.',
        'Để lửa thật lớn, xào nhanh bò tới khi vừa đổi màu thì múc ra.',
        'Phi tỏi, cho rau vào xào lửa lớn, rau vừa chín tới thì cho bò vào đảo đều, nêm rồi tắt bếp.'
      ]
    },
    'pho-bo-tai-chin': {
      ref: BASE + 'cach-nau-pho-bo-ha-noi-962092',
      note: 'Bài là cách nấu nhanh dùng gói gia vị phở nêm sẵn; bài ghi 1–2 người nhưng 600 g thịt bò đủ khoảng 5 tô nên chia 5.',
      time: 45,
      ing: [['Bánh phở', 200, 'g'], ['Nạm bò', 70, 'g'], ['Thịt bò', 50, 'g'], ['Gia vị phở', 6, 'g'], ['Hành tây', 45, 'g'],
        ['Hành tím', 8, 'g'], ['Gừng', 5, 'g'], ['Hành lá', 10, 'g'], ['Rau mùi', 5, 'g'], ['Giá đỗ', 50, 'g'], ['Chanh', 15, 'g']],
      steps: [
        'Nướng hành tây, hành tím và gừng tới khi cháy xém vỏ, cạo sạch cho thơm.',
        'Luộc nạm bò cùng hành gừng nướng tới khi mềm, vớt ra để nguội rồi thái mỏng.',
        'Cho gói gia vị phở vào nồi nước luộc, nêm thêm muối; không cho nước mắm để nước dùng trong.',
        'Thái thăn bò thật mỏng. Trụng bánh phở, xếp nạm và bò tái lên, chan nước dùng đang sôi cho bò chín tái.',
        'Thêm hành lá, rau mùi, ăn kèm giá, chanh và ớt.'
      ]
    },
    'bun-bo-hue': {
      ref: BASE + 'cach-nau-bun-bo-hue-ngon-tai-nha-964495',
      note: 'Định lượng trong bài đủ một nồi lớn (2 kg bún), chia ra khoảng 8 tô.',
      time: 150,
      ing: [['Bún sợi to', 250, 'g'], ['Xương bò', 125, 'g'], ['Giò heo', 100, 'g'], ['Bắp bò', 60, 'g'], ['Nạm bò', 60, 'g'],
        ['Chả Huế', 30, 'g'], ['Tiết bò', 12, 'g'], ['Mắm ruốc', 12, 'g'], ['Sả', 25, 'g'], ['Gừng', 6, 'g'], ['Hành tây', 35, 'g'],
        ['Hạt điều màu', 5, 'g'], ['Ớt sa tế', 5, 'g'], ['Rau sống', 50, 'g']],
      steps: [
        'Chần xương, giò heo và thịt bò qua nước sôi rồi rửa lại cho sạch bọt bẩn.',
        'Hầm xương với sả đập dập, gừng và hành tây; sau đó cho bắp bò, nạm, giò vào hầm tới khi mềm thì vớt thịt ra.',
        'Hòa mắm ruốc với nước, để lắng rồi chỉ lấy phần nước trong đổ vào nồi.',
        'Phi hạt điều màu với hành tỏi lấy dầu màu đỏ cho vào nồi, nêm lại cho vừa.',
        'Trụng bún, xếp thịt thái lát, giò, chả, tiết vào tô, chan nước dùng, ăn kèm rau sống, chanh, sa tế.'
      ]
    },
    'tom-sot-ca-chua': {
      ref: BASE + 'chi-loan-chia-se-cach-lam-mon-tom-sot-ca-chua-don-gian-de-lam-cho-be-1262294',
      note: 'Bài dùng 200 g tôm và 1 quả cà chua lớn, tính cho 2 người.',
      time: 20,
      ing: [['Tôm', 100, 'g'], ['Cà chua', 75, 'g'], ['Hành tím', 4, 'g'], ['Lá chanh', 1, 'lá'], ['Dầu ăn', 10, 'ml']],
      steps: [
        'Bóc vỏ tôm, rút chỉ đen trên lưng, ướp với chút muối và hạt nêm.',
        'Phi hành, cho cà chua băm nhỏ vào xào tới khi nhừ thành sốt.',
        'Cho tôm vào đảo tới khi tôm chuyển màu đỏ và thấm sốt.',
        'Thả lá chanh thái sợi, nêm lại rồi tắt bếp.'
      ]
    },
    'ca-thu-sot-ca': {
      ref: BASE + 'cach-lam-ca-thu-sot-ca-chua-thom-ngon-dam-da-1259945',
      note: 'Bài dùng 300 g cá thu và 3 quả cà chua cho 3–4 người.',
      time: 30,
      ing: [['Cá thu', 90, 'g'], ['Cà chua', 70, 'g'], ['Tỏi', 4, 'g'], ['Hành lá', 5, 'g'], ['Thì là', 3, 'g'], ['Ớt', 2, 'g'],
        ['Dầu ăn', 10, 'ml'], ['Nước mắm', 5, 'ml'], ['Đường', 3, 'g']],
      steps: [
        'Ướp cá với muối, hạt nêm và tiêu khoảng 15 phút.',
        'Chiên cá vàng đều hai mặt, vớt ra để ráo dầu.',
        'Phi tỏi, cho cà chua vào xào vài phút, thêm khoảng 100 ml nước, nêm nước mắm, đường rồi đun tới khi sốt sánh.',
        'Thả cá vào rim vài phút, lật nhẹ cho hai mặt thấm sốt, rắc hành lá, thì là và tiêu.'
      ]
    },
    'bun-rieu-cua': {
      ref: BASE + 'cach-lam-bun-rieu-cua-chuan-vi-ngon-het-say-1153440',
      note: 'Bài dùng 1 kg cua đồng, 300 g thịt, 200 g tôm, 400 g giò heo; bài ghi 3–4 người nhưng lượng này đủ khoảng 6 tô nên chia 6.',
      time: 50,
      ing: [['Bún tươi', 200, 'g'], ['Cua đồng', 170, 'g'], ['Thịt nạc băm', 50, 'g'], ['Tôm', 35, 'g'], ['Giò heo', 65, 'g'],
        ['Đậu phụ', 50, 'g'], ['Trứng gà', 0.5, 'quả'], ['Cà chua', 50, 'g'], ['Hành tím', 5, 'g'], ['Mắm tôm', 5, 'g'], ['Rau sống', 60, 'g']],
      steps: [
        'Rửa sạch cua, tách riêng phần gạch; giã hoặc xay thân cua với ít nước rồi lọc lấy nước, làm vài lần cho kiệt.',
        'Hầm giò heo lấy nước dùng, đổ nước cua vào, đun nhỏ lửa và khuấy nhẹ để riêu đóng thành mảng.',
        'Trộn thịt băm, tôm xay, trứng và gia vị, thả từng viên vào nồi (hoặc hấp chín) làm riêu.',
        'Phi hành với gạch cua và cà chua cho vào nồi cùng đậu phụ chiên, nêm thêm chút mắm tôm.',
        'Trụng bún, xếp riêu, giò, đậu lên trên, chan nước dùng, ăn kèm rau muống chẻ, bắp chuối, kinh giới.'
      ]
    },
    'ga-kho-sa': {
      ref: BASE + 'bua-toi-ngon-mieng-hon-voi-mon-ga-kho-sa-ot-1165233',
      note: 'Bài kho gà sả ớt, 600–800 g gà cho 3–4 người.',
      time: 45,
      ing: [['Thịt gà', 200, 'g'], ['Sả', 20, 'g'], ['Tỏi', 4, 'g'], ['Ớt', 4, 'g'], ['Nước mắm', 10, 'ml'], ['Đường', 3, 'g'],
        ['Nước màu', 3, 'ml'], ['Dầu ăn', 5, 'ml']],
      steps: [
        'Làm sạch gà, chặt miếng vừa ăn.',
        'Ướp gà với sả băm, tỏi, ớt và gia vị khoảng 20 phút.',
        'Phi thơm sả và tỏi, cho gà vào xào tới khi săn.',
        'Thêm nước màu và ít nước, kho lửa nhỏ tới khi gà mềm và nước kho sệt lại.'
      ]
    },
    'thit-bo-xao-can': {
      ref: BASE + 'cach-lam-bo-xao-can-toi-don-gian-thom-nut-mui-1538935',
      note: 'Bài dùng 200 g bò, 200 g cần tây, 5 nhánh tỏi tây cho 3–4 người.',
      time: 40,
      ing: [['Thịt bò', 60, 'g'], ['Cần tây', 60, 'g'], ['Tỏi tây', 30, 'g'], ['Hành tây', 40, 'g'], ['Tỏi', 6, 'g'],
        ['Hành tím', 7, 'g'], ['Dầu ăn', 10, 'ml'], ['Nước mắm', 5, 'ml']],
      steps: [
        'Thái bò mỏng ngang thớ, ướp với tỏi băm, tiêu và gia vị.',
        'Cắt khúc cần tây và tỏi tây, hành tây thái múi cau.',
        'Xào bò thật nhanh trên lửa lớn tới khi chín tái thì múc ra.',
        'Phi tỏi, cho rau vào xào vừa chín tới, trút bò vào đảo đều, nêm lại rồi tắt bếp.'
      ]
    }
  };

  function apply(dishes) {
    var n = 0;
    dishes.forEach(function (d) {
      var r = RECIPES[d.id]; if (!r) return;
      d.ing = r.ing.map(function (i) { return i.slice(); });
      d.steps = r.steps.slice();
      if (r.time) d.time = r.time;
      d.ref = r.ref; d.refNote = r.note;
      n++;
    });
    return n;
  }

  var api = { RECIPES: RECIPES, apply: apply };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BhxRecipes = api;
})(typeof window !== 'undefined' ? window : this);
