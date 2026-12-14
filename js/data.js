/*
 * Dữ liệu món ăn Việt Nam (45 món viết đầy đủ ở đây + 455 món trong js/dishes-extra.js = 500 món).
 * - Định lượng nguyên liệu tính cho 1 người / 1 khẩu phần.
 * - kcal, protein (g): ước tính cho 1 khẩu phần.
 * - price: chi phí nguyên liệu ước tính cho 1 người (VND, giá chợ 2026, chỉ mang tính tham khảo).
 * - cat: sang (bữa sáng), man (món mặn), canh, rau (rau/xào), tinhbot (tinh bột).
 * - healthy: phù hợp chế độ ăn lành mạnh / giảm cân.
 * - ing: [tên, số lượng, đơn vị]
 */
(function (root) {
  var DISHES = [
    // ---------- BỮA SÁNG LÀNH MẠNH ----------
    {
      id: 'yen-mach-chuoi', name: 'Yến mạch sữa chua chuối', emoji: '🥣', cat: 'sang',
      kcal: 320, protein: 14, price: 18000, time: 5, healthy: true,
      ing: [['Yến mạch cán dẹt', 40, 'g'], ['Sữa chua không đường', 100, 'g'], ['Chuối', 1, 'quả'], ['Hạt chia', 5, 'g']],
      steps: ['Ngâm yến mạch với sữa chua (hoặc 100ml nước ấm) 5 phút cho mềm.', 'Cắt chuối thành lát mỏng xếp lên trên.', 'Rắc hạt chia, ăn ngay hoặc để tủ lạnh qua đêm (overnight oats).']
    },
    {
      id: 'banh-mi-den-trung', name: 'Bánh mì đen trứng ốp la & cà chua', emoji: '🍳', cat: 'sang',
      kcal: 300, protein: 17, price: 15000, time: 10, healthy: true,
      ing: [['Bánh mì đen', 2, 'lát'], ['Trứng gà', 2, 'quả'], ['Cà chua', 1, 'quả'], ['Dầu ô liu', 3, 'ml']],
      steps: ['Quét mỏng dầu ô liu lên chảo chống dính, ốp la 2 quả trứng lửa nhỏ.', 'Nướng hoặc áp chảo bánh mì đen cho giòn.', 'Cắt cà chua lát, ăn kèm bánh mì và trứng, rắc chút tiêu.']
    },
    {
      id: 'khoai-lang-trung', name: 'Khoai lang luộc & trứng luộc', emoji: '🍠', cat: 'sang',
      kcal: 280, protein: 14, price: 10000, time: 20, healthy: true,
      ing: [['Khoai lang', 150, 'g'], ['Trứng gà', 2, 'quả']],
      steps: ['Rửa sạch khoai lang, luộc hoặc hấp 15–20 phút đến khi xiên đũa thấy mềm.', 'Luộc trứng 8 phút, ngâm nước lạnh rồi bóc vỏ.', 'Ăn kèm một cốc trà xanh không đường.']
    },
    {
      id: 'chao-yen-mach-ga', name: 'Cháo yến mạch thịt gà', emoji: '🍲', cat: 'sang',
      kcal: 290, protein: 24, price: 20000, time: 20, healthy: true,
      ing: [['Yến mạch cán dẹt', 40, 'g'], ['Ức gà', 80, 'g'], ['Hành lá', 1, 'nhánh'], ['Gừng', 1, 'lát']],
      steps: ['Luộc ức gà với gừng 12 phút, vớt ra xé nhỏ, giữ lại nước luộc.', 'Cho yến mạch vào 300ml nước luộc gà, nấu lửa nhỏ 5 phút, khuấy đều.', 'Thêm gà xé, nêm chút muối, rắc hành lá và tiêu.']
    },
    {
      id: 'sinh-to-xanh', name: 'Sinh tố rau bina chuối & sữa hạt', emoji: '🥤', cat: 'sang',
      kcal: 250, protein: 9, price: 17000, time: 5, healthy: true,
      ing: [['Rau bina (cải bó xôi)', 50, 'g'], ['Chuối', 1, 'quả'], ['Sữa hạt không đường', 200, 'ml'], ['Hạt chia', 5, 'g']],
      steps: ['Rửa sạch rau bina, cắt khúc.', 'Cho rau, chuối, sữa hạt vào máy xay, xay mịn 1 phút.', 'Rót ra ly, rắc hạt chia.']
    },
    {
      id: 'banh-cuon-trung', name: 'Bánh cuốn trứng hấp (ít dầu)', emoji: '🥟', cat: 'sang',
      kcal: 340, protein: 15, price: 20000, time: 15, healthy: true,
      ing: [['Bánh cuốn (bánh ướt)', 150, 'g'], ['Trứng gà', 1, 'quả'], ['Chả lụa', 30, 'g'], ['Rau thơm', 20, 'g'], ['Nước mắm', 15, 'ml']],
      steps: ['Hấp nóng bánh ướt.', 'Đánh trứng, tráng mỏng trên chảo chống dính rồi cuốn cùng bánh.', 'Thái chả lụa, ăn kèm rau thơm và nước mắm pha loãng (ít đường).']
    },

    // ---------- TINH BỘT ----------
    {
      id: 'com-gao-lut', name: 'Cơm gạo lứt (1 chén)', emoji: '🍚', cat: 'tinhbot',
      kcal: 170, protein: 4, price: 4000, time: 40, healthy: true,
      ing: [['Gạo lứt', 50, 'g']],
      steps: ['Vo gạo lứt, ngâm 2–4 tiếng (hoặc qua đêm).', 'Nấu với tỉ lệ 1 gạo : 1,8 nước bằng nồi cơm điện.', 'Ủ thêm 10 phút sau khi cơm chín cho hạt mềm.']
    },
    {
      id: 'khoai-lang-hap', name: 'Khoai lang hấp', emoji: '🍠', cat: 'tinhbot',
      kcal: 130, protein: 2, price: 5000, time: 20, healthy: true,
      ing: [['Khoai lang', 150, 'g']],
      steps: ['Rửa sạch khoai, để nguyên vỏ.', 'Hấp 15–20 phút đến khi chín mềm.']
    },

    // ---------- MÓN MẶN ----------
    {
      id: 'uc-ga-ap-chao', name: 'Ức gà áp chảo sả tiêu', emoji: '🍗', cat: 'man',
      kcal: 220, protein: 38, price: 22000, time: 25, healthy: true,
      ing: [['Ức gà', 150, 'g'], ['Sả', 1, 'cây'], ['Tỏi', 2, 'tép'], ['Tiêu', 1, 'g'], ['Dầu ô liu', 5, 'ml']],
      steps: ['Băm sả, tỏi; ướp ức gà với sả, tỏi, tiêu, chút nước mắm 15 phút.', 'Làm nóng chảo chống dính với dầu ô liu, áp chảo ức gà lửa vừa mỗi mặt 5–6 phút.', 'Để gà nghỉ 3 phút rồi thái lát.']
    },
    {
      id: 'ca-hap-gung', name: 'Cá diêu hồng hấp gừng hành', emoji: '🐟', cat: 'man',
      kcal: 210, protein: 32, price: 25000, time: 25, healthy: true,
      ing: [['Cá diêu hồng', 200, 'g'], ['Gừng', 1, 'củ nhỏ'], ['Hành lá', 2, 'nhánh'], ['Nước tương', 10, 'ml']],
      steps: ['Làm sạch cá, khứa vài đường, xát muối và gừng để khử tanh.', 'Đặt cá lên đĩa, rải gừng sợi, hấp 15 phút.', 'Rưới nước tương, rắc hành lá, hấp thêm 1 phút.']
    },
    {
      id: 'dau-phu-sot-ca', name: 'Đậu phụ sốt cà chua', emoji: '🍅', cat: 'man',
      kcal: 190, protein: 14, price: 10000, time: 20, healthy: true,
      ing: [['Đậu phụ', 150, 'g'], ['Cà chua', 2, 'quả'], ['Hành lá', 1, 'nhánh'], ['Hành tím', 1, 'củ'], ['Dầu ăn', 5, 'ml']],
      steps: ['Cắt đậu miếng vừa, áp chảo ít dầu cho vàng nhẹ (hoặc để nguyên nếu ăn kiêng).', 'Phi hành tím, cho cà chua băm vào đảo đến khi nhừ thành sốt.', 'Cho đậu vào, đun nhỏ lửa 5 phút cho thấm, nêm muối, rắc hành lá.']
    },
    {
      id: 'tom-hap-sa', name: 'Tôm hấp sả', emoji: '🦐', cat: 'man',
      kcal: 160, protein: 30, price: 35000, time: 15, healthy: true,
      ing: [['Tôm', 150, 'g'], ['Sả', 2, 'cây'], ['Gừng', 1, 'lát'], ['Chanh', 0.5, 'quả']],
      steps: ['Rửa tôm, cắt râu.', 'Đập dập sả, cắt khúc lót đáy nồi, xếp tôm lên, thêm 50ml nước.', 'Hấp 7–8 phút đến khi tôm đỏ. Chấm muối tiêu chanh.']
    },
    {
      id: 'bo-xao-bong-cai', name: 'Bò xào bông cải xanh', emoji: '🥦', cat: 'man',
      kcal: 260, protein: 28, price: 40000, time: 20, healthy: true,
      ing: [['Thịt bò', 100, 'g'], ['Bông cải xanh', 150, 'g'], ['Tỏi', 2, 'tép'], ['Dầu hào', 10, 'ml'], ['Dầu ăn', 5, 'ml']],
      steps: ['Thái bò mỏng, ướp tỏi, tiêu, dầu hào 10 phút.', 'Chần bông cải 1 phút.', 'Xào bò lửa lớn 1 phút cho tái, cho bông cải vào đảo nhanh 2 phút, nêm vừa ăn.']
    },
    {
      id: 'ga-luoc-la-chanh', name: 'Gà luộc lá chanh', emoji: '🐔', cat: 'man',
      kcal: 240, protein: 30, price: 30000, time: 40, healthy: true,
      ing: [['Thịt gà', 180, 'g'], ['Lá chanh', 5, 'lá'], ['Gừng', 1, 'lát'], ['Hành tím', 1, 'củ']],
      steps: ['Làm sạch gà, cho vào nồi nước lạnh cùng gừng và hành tím đập dập.', 'Đun sôi, hạ lửa nhỏ luộc 20–25 phút, tắt bếp ủ 10 phút.', 'Chặt miếng, rắc lá chanh thái chỉ, chấm muối tiêu chanh. Bỏ da nếu giảm cân.']
    },
    {
      id: 'ca-thu-sot-ca', name: 'Cá thu sốt cà chua', emoji: '🐠', cat: 'man',
      kcal: 280, protein: 26, price: 35000, time: 30, healthy: true,
      ing: [['Cá thu', 150, 'g'], ['Cà chua', 2, 'quả'], ['Hành tím', 1, 'củ'], ['Dầu ăn', 5, 'ml'], ['Nước mắm', 10, 'ml']],
      steps: ['Rửa cá với muối, thấm khô, áp chảo ít dầu cho săn hai mặt.', 'Phi hành tím, xào cà chua nhừ, thêm chút nước và nước mắm.', 'Cho cá vào, rim nhỏ lửa 10 phút, rưới sốt đều.']
    },
    {
      id: 'trung-hap-thit', name: 'Trứng hấp thịt băm', emoji: '🥚', cat: 'man',
      kcal: 250, protein: 22, price: 15000, time: 25, healthy: true,
      ing: [['Trứng gà', 2, 'quả'], ['Thịt nạc băm', 50, 'g'], ['Mộc nhĩ', 3, 'g'], ['Hành lá', 1, 'nhánh']],
      steps: ['Ngâm mộc nhĩ, thái nhỏ.', 'Đánh trứng với thịt băm, mộc nhĩ, hành lá, nêm muối tiêu.', 'Đổ vào bát, hấp cách thủy 20 phút đến khi chín đặc.']
    },
    {
      id: 'thit-kho-trung', name: 'Thịt kho trứng', emoji: '🍖', cat: 'man',
      kcal: 480, protein: 26, price: 25000, time: 60, healthy: false,
      ing: [['Thịt ba chỉ', 120, 'g'], ['Trứng vịt', 1, 'quả'], ['Nước dừa', 150, 'ml'], ['Nước mắm', 15, 'ml'], ['Hành tím', 1, 'củ'], ['Đường', 5, 'g']],
      steps: ['Thái thịt miếng vuông, ướp nước mắm, hành tím, đường 30 phút.', 'Luộc trứng, bóc vỏ.', 'Thắng đường lấy màu, cho thịt vào đảo săn, đổ nước dừa và trứng, kho lửa nhỏ 40 phút.']
    },
    {
      id: 'suon-xao-chua-ngot', name: 'Sườn xào chua ngọt', emoji: '🍖', cat: 'man',
      kcal: 420, protein: 24, price: 35000, time: 40, healthy: false,
      ing: [['Sườn non', 150, 'g'], ['Cà chua', 1, 'quả'], ['Dứa', 50, 'g'], ['Tỏi', 2, 'tép'], ['Đường', 10, 'g'], ['Giấm', 10, 'ml']],
      steps: ['Chặt sườn miếng nhỏ, chần qua nước sôi, ướp chút muối, tiêu.', 'Chiên sườn vàng đều các mặt.', 'Phi tỏi, xào cà chua, dứa; thêm đường, giấm, nước mắm; cho sườn vào rim đến khi sốt sệt.']
    },
    {
      id: 'ca-kho-to', name: 'Cá kho tộ', emoji: '🐟', cat: 'man',
      kcal: 300, protein: 28, price: 28000, time: 50, healthy: false,
      ing: [['Cá basa', 150, 'g'], ['Thịt ba chỉ', 30, 'g'], ['Nước mắm', 15, 'ml'], ['Hành tím', 1, 'củ'], ['Ớt', 1, 'quả'], ['Đường', 5, 'g']],
      steps: ['Cắt cá khúc, ướp nước mắm, hành tím, tiêu, đường 20 phút.', 'Cho thịt ba chỉ vào nồi đất phi cho ra mỡ, xếp cá lên.', 'Đổ ngập nước, kho nhỏ lửa 30–40 phút đến khi nước sánh, thêm ớt.']
    },
    {
      id: 'ga-kho-gung', name: 'Gà kho gừng', emoji: '🍗', cat: 'man',
      kcal: 330, protein: 28, price: 28000, time: 40, healthy: false,
      ing: [['Thịt gà', 150, 'g'], ['Gừng', 1, 'củ'], ['Nước mắm', 15, 'ml'], ['Hành tím', 1, 'củ'], ['Đường', 5, 'g']],
      steps: ['Chặt gà miếng vừa, ướp nước mắm, đường, hành tím, gừng thái sợi 20 phút.', 'Xào gà cho săn, thêm chút nước.', 'Kho lửa nhỏ 20 phút đến khi nước sánh lại.']
    },
    {
      id: 'thit-luoc', name: 'Thịt ba chỉ luộc chấm mắm', emoji: '🥓', cat: 'man',
      kcal: 400, protein: 20, price: 22000, time: 30, healthy: false,
      ing: [['Thịt ba chỉ', 120, 'g'], ['Hành tím', 1, 'củ'], ['Nước mắm', 15, 'ml']],
      steps: ['Rửa sạch thịt, cho vào nồi nước lạnh cùng hành tím đập dập và chút muối.', 'Luộc 20–25 phút, xiên que không thấy nước hồng là chín.', 'Thái mỏng, chấm nước mắm tỏi ớt.']
    },
    {
      id: 'dau-nhoi-thit', name: 'Đậu phụ nhồi thịt sốt cà', emoji: '🍅', cat: 'man',
      kcal: 330, protein: 22, price: 18000, time: 35, healthy: false,
      ing: [['Đậu phụ', 120, 'g'], ['Thịt nạc băm', 60, 'g'], ['Cà chua', 2, 'quả'], ['Hành lá', 1, 'nhánh'], ['Dầu ăn', 10, 'ml']],
      steps: ['Trộn thịt băm với hành lá, muối, tiêu.', 'Khoét lỗ nhỏ trên miếng đậu, nhồi thịt vào, chiên vàng.', 'Xào cà chua thành sốt, cho đậu vào rim 10 phút.']
    },
    {
      id: 'tom-rang-thit', name: 'Tôm rang thịt ba chỉ', emoji: '🦐', cat: 'man',
      kcal: 360, protein: 26, price: 32000, time: 25, healthy: false,
      ing: [['Tôm', 100, 'g'], ['Thịt ba chỉ', 60, 'g'], ['Nước mắm', 10, 'ml'], ['Hành tím', 1, 'củ'], ['Đường', 5, 'g']],
      steps: ['Thái thịt miếng mỏng, rang cho ra mỡ và vàng.', 'Cho tôm vào rang cùng, thêm hành tím, nước mắm, đường.', 'Đảo đến khi tôm đỏ, nước sánh lại.']
    },
    {
      id: 'ca-chien-mam', name: 'Cá rô phi chiên giòn chấm mắm', emoji: '🐟', cat: 'man',
      kcal: 350, protein: 30, price: 20000, time: 25, healthy: false,
      ing: [['Cá rô phi', 200, 'g'], ['Dầu ăn', 30, 'ml'], ['Nước mắm', 15, 'ml'], ['Tỏi', 2, 'tép'], ['Ớt', 1, 'quả']],
      steps: ['Làm sạch cá, khứa hai bên, thấm thật khô.', 'Chiên cá trong dầu nóng lửa vừa đến khi vàng giòn hai mặt.', 'Pha nước mắm tỏi ớt chua ngọt để chấm.']
    },
    {
      id: 'muc-xao-thap-cam', name: 'Mực xào thập cẩm', emoji: '🦑', cat: 'man',
      kcal: 240, protein: 24, price: 38000, time: 20, healthy: true,
      ing: [['Mực', 120, 'g'], ['Cần tây', 50, 'g'], ['Hành tây', 0.5, 'củ'], ['Cà chua', 1, 'quả'], ['Dầu ăn', 5, 'ml']],
      steps: ['Làm sạch mực, khứa vảy rồng, cắt miếng vừa.', 'Xào mực lửa lớn 1 phút, trút ra.', 'Xào hành tây, cà chua, cần tây; cho mực vào đảo nhanh, nêm vừa ăn.']
    },
    {
      id: 'thit-bo-xao-can', name: 'Thịt bò xào cần tỏi', emoji: '🥩', cat: 'man',
      kcal: 290, protein: 26, price: 42000, time: 20, healthy: false,
      ing: [['Thịt bò', 100, 'g'], ['Cần tây', 80, 'g'], ['Tỏi', 3, 'tép'], ['Dầu ăn', 10, 'ml'], ['Dầu hào', 10, 'ml']],
      steps: ['Thái bò mỏng, ướp tỏi, dầu hào, tiêu.', 'Xào bò lửa lớn cho tái, trút ra.', 'Xào cần tây 1 phút, cho bò vào đảo đều, tắt bếp.']
    },
    {
      id: 'trung-chien-hanh', name: 'Trứng chiên hành', emoji: '🍳', cat: 'man',
      kcal: 230, protein: 13, price: 8000, time: 10, healthy: false,
      ing: [['Trứng gà', 2, 'quả'], ['Hành lá', 2, 'nhánh'], ['Dầu ăn', 10, 'ml'], ['Nước mắm', 5, 'ml']],
      steps: ['Đánh trứng với hành lá thái nhỏ và chút nước mắm.', 'Đun nóng dầu, đổ trứng vào, chiên vàng hai mặt.']
    },
    {
      id: 'ga-rang-muoi', name: 'Gà rang muối sả', emoji: '🍗', cat: 'man',
      kcal: 380, protein: 28, price: 30000, time: 35, healthy: false,
      ing: [['Thịt gà', 150, 'g'], ['Sả', 2, 'cây'], ['Lá chanh', 5, 'lá'], ['Dầu ăn', 15, 'ml'], ['Muối', 3, 'g']],
      steps: ['Chặt gà miếng nhỏ, ướp muối, tiêu.', 'Chiên gà vàng, vớt ra.', 'Phi sả băm và lá chanh thái chỉ, cho gà vào rang khô cùng chút muối.']
    },

    // ---------- CANH ----------
    {
      id: 'canh-bi-do-tom', name: 'Canh bí đỏ nấu tôm', emoji: '🎃', cat: 'canh',
      kcal: 120, protein: 10, price: 12000, time: 20, healthy: true,
      ing: [['Bí đỏ', 150, 'g'], ['Tôm', 40, 'g'], ['Hành lá', 1, 'nhánh']],
      steps: ['Gọt bí đỏ, cắt miếng vừa. Tôm bóc vỏ, băm nhỏ.', 'Xào tôm cho thơm, đổ nước, đun sôi.', 'Cho bí vào nấu 10 phút đến khi mềm, nêm muối, rắc hành.']
    },
    {
      id: 'canh-chua-ca', name: 'Canh chua cá lóc', emoji: '🍲', cat: 'canh',
      kcal: 160, protein: 18, price: 22000, time: 30, healthy: true,
      ing: [['Cá lóc', 100, 'g'], ['Me chua', 15, 'g'], ['Dứa', 40, 'g'], ['Cà chua', 1, 'quả'], ['Đậu bắp', 3, 'quả'], ['Giá đỗ', 30, 'g'], ['Rau ngổ', 10, 'g']],
      steps: ['Làm sạch cá, cắt khúc. Dầm me lấy nước.', 'Đun sôi nước, cho nước me, dứa, cà chua vào; cho cá vào nấu 8 phút.', 'Thêm đậu bắp, giá; nêm nước mắm, chút đường; tắt bếp, rắc rau ngổ.']
    },
    {
      id: 'canh-rau-ngot', name: 'Canh rau ngót thịt băm', emoji: '🥬', cat: 'canh',
      kcal: 110, protein: 10, price: 9000, time: 15, healthy: true,
      ing: [['Rau ngót', 80, 'g'], ['Thịt nạc băm', 40, 'g'], ['Hành tím', 1, 'củ']],
      steps: ['Tuốt rau ngót, rửa sạch, vò nhẹ.', 'Phi hành, xào thịt băm cho săn, đổ nước đun sôi.', 'Cho rau ngót vào nấu 3–4 phút, nêm vừa ăn.']
    },
    {
      id: 'canh-cai-thit', name: 'Canh cải xanh nấu thịt', emoji: '🥬', cat: 'canh',
      kcal: 100, protein: 9, price: 8000, time: 15, healthy: true,
      ing: [['Cải xanh', 100, 'g'], ['Thịt nạc băm', 40, 'g'], ['Gừng', 1, 'lát']],
      steps: ['Rửa sạch cải, cắt khúc.', 'Đun sôi nước với thịt băm và gừng đập dập, hớt bọt.', 'Cho cải vào nấu 3 phút, nêm muối.']
    },
    {
      id: 'canh-bau-tom', name: 'Canh bầu nấu tôm', emoji: '🥒', cat: 'canh',
      kcal: 90, protein: 9, price: 10000, time: 15, healthy: true,
      ing: [['Bầu', 150, 'g'], ['Tôm', 40, 'g'], ['Rau mùi', 5, 'g']],
      steps: ['Gọt bầu, thái sợi hoặc miếng mỏng. Tôm băm nhỏ.', 'Xào tôm, đổ nước đun sôi, cho bầu vào nấu 5 phút.', 'Nêm muối, rắc rau mùi.']
    },
    {
      id: 'canh-mong-toi-cua', name: 'Canh mồng tơi nấu cua', emoji: '🦀', cat: 'canh',
      kcal: 110, protein: 9, price: 15000, time: 30, healthy: true,
      ing: [['Cua đồng xay', 80, 'g'], ['Mồng tơi', 80, 'g'], ['Mướp', 80, 'g']],
      steps: ['Lọc cua xay với nước, bỏ bã.', 'Đun lửa vừa, khuấy nhẹ cho riêu cua nổi lên.', 'Cho mướp, mồng tơi vào nấu 3 phút, nêm mắm muối.']
    },
    {
      id: 'canh-suon-bi-dao', name: 'Canh sườn bí đao', emoji: '🍲', cat: 'canh',
      kcal: 180, protein: 12, price: 20000, time: 45, healthy: false,
      ing: [['Sườn non', 80, 'g'], ['Bí đao', 150, 'g'], ['Hành lá', 1, 'nhánh']],
      steps: ['Chần sườn qua nước sôi, rửa sạch.', 'Hầm sườn 30 phút lửa nhỏ, hớt bọt.', 'Cho bí đao vào nấu 10 phút, nêm vừa ăn, rắc hành.']
    },
    {
      id: 'canh-trung-ca-chua', name: 'Canh trứng cà chua', emoji: '🍅', cat: 'canh',
      kcal: 100, protein: 7, price: 7000, time: 10, healthy: true,
      ing: [['Trứng gà', 1, 'quả'], ['Cà chua', 1, 'quả'], ['Hành lá', 1, 'nhánh']],
      steps: ['Xào cà chua cho mềm, đổ nước đun sôi.', 'Đánh tan trứng, đổ từ từ vào nồi, khuấy nhẹ tạo vân.', 'Nêm muối, rắc hành lá.']
    },
    {
      id: 'canh-kho-qua', name: 'Canh khổ qua nhồi thịt', emoji: '🥒', cat: 'canh',
      kcal: 150, protein: 12, price: 15000, time: 40, healthy: true,
      ing: [['Khổ qua', 1, 'quả'], ['Thịt nạc băm', 60, 'g'], ['Mộc nhĩ', 2, 'g'], ['Hành lá', 1, 'nhánh']],
      steps: ['Bổ dọc khổ qua, bỏ ruột.', 'Trộn thịt băm với mộc nhĩ, hành, tiêu; nhồi vào khổ qua.', 'Nấu trong nước sôi lửa nhỏ 25 phút, nêm vừa ăn.']
    },

    // ---------- RAU / XÀO ----------
    {
      id: 'rau-muong-xao-toi', name: 'Rau muống xào tỏi', emoji: '🥬', cat: 'rau',
      kcal: 90, protein: 4, price: 7000, time: 10, healthy: true,
      ing: [['Rau muống', 150, 'g'], ['Tỏi', 3, 'tép'], ['Dầu ăn', 5, 'ml']],
      steps: ['Nhặt rau muống, rửa sạch, chần sơ 30 giây.', 'Phi thơm tỏi, cho rau vào xào lửa lớn 2 phút.', 'Nêm chút nước mắm, tắt bếp.']
    },
    {
      id: 'rau-luoc-thap-cam', name: 'Rau củ luộc thập cẩm', emoji: '🥕', cat: 'rau',
      kcal: 70, protein: 4, price: 10000, time: 15, healthy: true,
      ing: [['Bông cải xanh', 80, 'g'], ['Cà rốt', 50, 'g'], ['Su su', 80, 'g']],
      steps: ['Cắt rau củ miếng vừa ăn.', 'Luộc cà rốt, su su trước 4 phút, thêm bông cải luộc 2 phút.', 'Vớt ra, chấm nước mắm hoặc kho quẹt ít mặn.']
    },
    {
      id: 'cai-thao-xao', name: 'Cải thảo xào nấm', emoji: '🍄', cat: 'rau',
      kcal: 80, protein: 4, price: 12000, time: 10, healthy: true,
      ing: [['Cải thảo', 150, 'g'], ['Nấm hương tươi', 50, 'g'], ['Tỏi', 2, 'tép'], ['Dầu ăn', 5, 'ml']],
      steps: ['Cắt cải thảo khúc, nấm thái lát.', 'Phi tỏi, xào nấm trước 1 phút.', 'Cho cải thảo vào xào 2 phút, nêm dầu hào hoặc muối.']
    },
    {
      id: 'dau-cove-xao', name: 'Đậu cô ve xào tỏi', emoji: '🫛', cat: 'rau',
      kcal: 90, protein: 3, price: 9000, time: 12, healthy: true,
      ing: [['Đậu cô ve', 120, 'g'], ['Tỏi', 2, 'tép'], ['Dầu ăn', 5, 'ml']],
      steps: ['Tước xơ đậu, cắt chéo.', 'Chần đậu 1 phút cho xanh.', 'Phi tỏi, xào đậu 3 phút, nêm vừa ăn.']
    },
    {
      id: 'salad-uc-ga', name: 'Salad ức gà dầu giấm', emoji: '🥗', cat: 'rau',
      kcal: 200, protein: 25, price: 25000, time: 20, healthy: true,
      ing: [['Ức gà', 100, 'g'], ['Xà lách', 80, 'g'], ['Cà chua bi', 50, 'g'], ['Dưa leo', 50, 'g'], ['Dầu ô liu', 5, 'ml'], ['Chanh', 0.5, 'quả']],
      steps: ['Luộc ức gà 12 phút, để nguội, xé nhỏ.', 'Rửa sạch rau, cắt vừa ăn.', 'Trộn dầu ô liu, nước cốt chanh, muối, tiêu; rưới lên rau và gà.']
    },
    {
      id: 'dua-chuot-tron', name: 'Nộm dưa chuột cà rốt', emoji: '🥒', cat: 'rau',
      kcal: 60, protein: 2, price: 7000, time: 10, healthy: true,
      ing: [['Dưa leo', 150, 'g'], ['Cà rốt', 40, 'g'], ['Chanh', 0.5, 'quả'], ['Rau thơm', 10, 'g']],
      steps: ['Thái sợi dưa leo và cà rốt.', 'Trộn với nước chanh, chút nước mắm và đường ăn kiêng.', 'Rắc rau thơm, ăn ngay.']
    },
    {
      id: 'muop-xao-trung', name: 'Mướp xào trứng', emoji: '🥒', cat: 'rau',
      kcal: 130, protein: 7, price: 8000, time: 10, healthy: true,
      ing: [['Mướp', 150, 'g'], ['Trứng gà', 1, 'quả'], ['Dầu ăn', 5, 'ml']],
      steps: ['Gọt mướp, cắt miếng.', 'Xào trứng đánh tan cho tơi, trút ra.', 'Xào mướp 2 phút, cho trứng vào đảo đều, nêm muối.']
    },
    {
      id: 'bap-cai-luoc', name: 'Bắp cải luộc chấm trứng', emoji: '🥬', cat: 'rau',
      kcal: 80, protein: 5, price: 6000, time: 15, healthy: true,
      ing: [['Bắp cải', 150, 'g'], ['Trứng gà', 0.5, 'quả'], ['Nước mắm', 10, 'ml']],
      steps: ['Thái bắp cải miếng vừa, luộc 5 phút.', 'Luộc trứng, dầm vào nước mắm làm nước chấm.', 'Giữ nước luộc làm canh, vắt chút chanh.']
    }
  ];

  // Gia vị cơ bản coi như nhà nào cũng có, không tính là "thiếu".
  var PANTRY = ['muoi', 'nuoc mam', 'duong', 'tieu', 'dau an', 'hanh tim', 'toi', 'ot', 'nuoc tuong', 'dau hao', 'giam', 'hanh la', 'gung', 'rau thom', 'rau mui', 'chanh', 'dau o liu'];

  // Giá gạo trắng cho 1 người / 1 bữa (VND)
  var RICE_PRICE_PER_PERSON = 3200; // ~100 g gạo ST25 theo giá Bách Hóa Xanh 14/12/2026

  // Gộp ~455 món bổ sung (js/dishes-extra.js) => tổng 500 món
  var Extra = (typeof module !== 'undefined' && module.exports) ? require('./dishes-extra.js') : root.FoodDataExtra;
  if (Extra && Extra.DISHES) DISHES = DISHES.concat(Extra.DISHES);

  // Quy đổi các nguyên liệu đếm theo tép/củ/quả... sang gam (js/units.js), hiển thị kèm số lượng quy ước
  // Cách nấu, định lượng chuẩn theo bài công thức Bách Hóa Xanh (có link nguồn)
  var Bhx = (typeof module !== 'undefined' && module.exports) ? require('./bhx-recipes.js') : root.BhxRecipes;
  if (Bhx) Bhx.apply(DISHES);

  var Units = (typeof module !== 'undefined' && module.exports) ? require('./units.js') : root.FoodUnits;
  if (Units) DISHES.forEach(function (d) { d.ing = d.ing.map(Units.toGrams); });

  // Tính lại giá mỗi món theo giá nguyên liệu Bách Hóa Xanh (js/prices.js)
  var Prices = (typeof module !== 'undefined' && module.exports) ? require('./prices.js') : root.FoodPrices;
  if (Prices) DISHES.forEach(function (d) { d.price = Prices.dishCost(d).price; });

  var api = { DISHES: DISHES, PANTRY: PANTRY, RICE_PRICE_PER_PERSON: RICE_PRICE_PER_PERSON };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.FoodData = api;
})(this);
