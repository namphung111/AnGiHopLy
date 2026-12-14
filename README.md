# Ăn Gì Hợp Lý – Hôm nay ăn gì?

Web gợi ý món ăn Việt Nam, có đăng nhập và 2 chế độ:

1. **Ăn uống lành mạnh / Giảm cân**: nhập giới tính, tuổi, chiều cao, cân nặng, mức vận động và mục tiêu.
   Web tính BMI, BMR, TDEE (công thức Mifflin-St Jeor), lượng calo mục tiêu theo mức thâm hụt (300/500/750 kcal/ngày,
   không xuống dưới 1200 kcal với nữ và 1500 kcal với nam), rồi gợi ý thực đơn 3 bữa nấu tại nhà, kèm nguyên liệu và cách nấu.
2. **Mâm cơm gia đình**:
   - **Lên lịch món theo ngân sách**: chọn số thành viên, giá tối thiểu và tối đa mỗi bữa, số ngày, bữa trưa/tối.
     Mỗi mâm gồm 1 món mặn + 1 canh + 1 món rau, tránh lặp món giữa các bữa gần nhau, kèm danh sách đi chợ.
   - **Nấu từ nguyên liệu có sẵn**: nhập vài nguyên liệu (gõ có dấu hay không dấu đều được), web gợi ý món nên nấu và chỉ ra nguyên liệu cần mua thêm.

3. **Cộng đồng nấu ăn**:
   - **Chia sẻ công thức biến tấu**: chọn món gốc (VD: Thịt kho trứng), bấm "Lấy công thức gốc để sửa" rồi ghi lại cách nấu của mình,
     kèm ảnh. Người khác xem, thả tim, sao chép link chia sẻ; trang món gốc hiện danh sách "Biến tấu từ cộng đồng" và
     tự so sánh nguyên liệu thêm / bỏ so với công thức gốc.
   - **Kho ảnh món ăn & gia vị**: góp ảnh cho bất kỳ món nào trong 500 món hoặc cho nguyên liệu / gia vị; ảnh hiện trên thẻ món,
     trong công thức và cạnh từng nguyên liệu.

Ngoài ra có nút **🎲 Hôm nay ăn gì?** để chọn ngẫu nhiên một món và ô **🔎 tra cứu 500 món** (gõ không dấu được).

## Chạy thử

Không cần cài đặt gì: mở file `index.html` bằng trình duyệt là dùng được.

Hoặc chạy server tĩnh (cần Node.js):

```bash
npm start        # mở http://localhost:5173
npm test         # chạy kiểm thử logic
```

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Giao diện (đăng nhập, trang chủ, 2 chế độ) |
| `css/style.css` | Giao diện, responsive cho điện thoại |
| `js/data.js` | 45 món viết đầy đủ + gộp món bổ sung, tổng **500 món Việt**: calo, đạm, giá ước tính (VND/người), nguyên liệu, cách nấu |
| `js/dishes-extra.js` | 455 món bổ sung viết gọn mỗi món 1 dòng; các bước nấu sinh từ mẫu theo cách chế biến (kho, xào, canh…) + mẹo riêng từng món |
| `js/community.js` | Xử lý công thức chia sẻ: đọc nguyên liệu/bước nấu, kiểm tra, so sánh với món gốc, tìm kiếm |
| `js/store.js` | Lưu ảnh và công thức: Supabase (dùng chung) hoặc trình duyệt (dùng thử) |
| `js/config.js` | Điền URL + anon key Supabase để bật lưu trữ dùng chung |
| `supabase/schema.sql` | Tạo bảng, bucket ảnh và quyền (Row Level Security) trên Supabase |
| `js/logic.js` | Tính calo, lên thực đơn, lên lịch theo ngân sách, gợi ý theo nguyên liệu |
| `js/auth.js` | Đăng nhập / đăng ký |
| `js/app.js` | Điều khiển giao diện |
| `tests/` | Kiểm thử bằng `node:test` |

## Giá và khối lượng nguyên liệu

- Giá mỗi món được tính lại từ giá nguyên liệu trên [Bách Hóa Xanh](https://www.bachhoaxanh.com/) ngày 14/12/2026 (`js/prices.js`): khối lượng nguyên liệu × đơn giá, làm tròn 500 đ. Giá có thể chênh theo khu vực và thời điểm.
- Nguyên liệu đếm theo củ/tép/quả (tỏi, hành, cà chua, chanh…) được lưu theo gam và hiển thị kèm số đếm quy ước, VD: "12 g (≈ 3 tép)" (`js/units.js`, khối lượng trung bình theo hàng bán ở BHX).
- 15 món (thịt kho trứng, cá kho tộ, bún bò Huế, phở bò, bún riêu cua…) có cách nấu và định lượng theo bài công thức của Bách Hóa Xanh (`js/bhx-recipes.js`), quy về 1 người, các bước viết lại bằng lời của mình và có link bài gốc.
- Không sao chép ảnh hay bài viết của Bách Hóa Xanh.

## Ảnh món ăn và gia vị

- Ảnh người dùng tự chụp và tải lên (kho ảnh). Phần tự lấy ảnh Wikipedia (`js/wiki-images.js`) đang tắt; bật lại bằng `wikiImages: true` trong `js/config.js`.

## Database (ảnh món ăn, ảnh gia vị, công thức chia sẻ)

Web dùng [Supabase](https://supabase.com) (gói miễn phí đủ dùng): Postgres lưu công thức, lượt thích, thông tin ảnh;
Storage lưu file ảnh (ảnh được nén còn tối đa 1280px trước khi tải lên).

1. Tạo project trên Supabase.
2. Vào **SQL Editor**, dán toàn bộ `supabase/schema.sql` và bấm **Run** (tạo bảng `shared_recipes`, `recipe_likes`,
   `food_images`, bucket `food-images` và các quyền).
3. Vào **Authentication → Sign In / Providers**, bật **Allow anonymous sign-ins** (mỗi trình duyệt được cấp một
   phiên ẩn danh để hệ thống biết ai là chủ bài viết / ảnh; chỉ chủ mới xoá được).
4. Vào **Project Settings → API**, chép **Project URL** và **anon public key** vào `js/config.js`.

Chưa cấu hình thì web vẫn chạy: công thức và ảnh được lưu tạm trên trình duyệt (localStorage, khoảng vài chục ảnh),
chỉ máy đó thấy. Không bao giờ dán `service_role key` vào mã nguồn.

## Lưu ý

- Đăng nhập hiện lưu trên trình duyệt (localStorage, mật khẩu được băm SHA-256 kèm salt). Tài khoản chưa đồng bộ giữa các máy;
  có thể nâng cấp lên server thật (VD: Firebase/Supabase hoặc Node.js + cơ sở dữ liệu) sau.
- Calo và giá chỉ là ước tính tham khảo. Thêm món mới bằng cách thêm 1 dòng vào `js/dishes-extra.js` (test sẽ báo nếu trùng tên).
- Web tĩnh nên có thể deploy miễn phí lên GitHub Pages, Netlify hoặc Vercel.
