# Ăn Gì Hợp Lý – Hôm nay ăn gì?

Web gợi ý món ăn Việt Nam, có đăng nhập và 2 chế độ:

1. **Ăn uống lành mạnh / Giảm cân**: nhập giới tính, tuổi, chiều cao, cân nặng, mức vận động và mục tiêu.
   Web tính BMI, BMR, TDEE (công thức Mifflin-St Jeor), lượng calo mục tiêu theo mức thâm hụt (300/500/750 kcal/ngày,
   không xuống dưới 1200 kcal với nữ và 1500 kcal với nam), rồi gợi ý thực đơn 3 bữa nấu tại nhà, kèm nguyên liệu và cách nấu.
2. **Mâm cơm gia đình**:
   - **Lên lịch món theo ngân sách**: chọn số thành viên, giá tối thiểu và tối đa mỗi bữa, số ngày, bữa trưa/tối.
     Mỗi mâm gồm 1 món mặn + 1 canh + 1 món rau, tránh lặp món giữa các bữa gần nhau, kèm danh sách đi chợ.
   - **Nấu từ nguyên liệu có sẵn**: nhập vài nguyên liệu (gõ có dấu hay không dấu đều được), web gợi ý món nên nấu và chỉ ra nguyên liệu cần mua thêm.

Ngoài ra có nút **🎲 Hôm nay ăn gì?** để chọn ngẫu nhiên một món.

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
| `js/data.js` | Dữ liệu ~45 món Việt: calo, đạm, giá ước tính (VND/người), nguyên liệu, cách nấu |
| `js/logic.js` | Tính calo, lên thực đơn, lên lịch theo ngân sách, gợi ý theo nguyên liệu |
| `js/auth.js` | Đăng nhập / đăng ký |
| `js/app.js` | Điều khiển giao diện |
| `tests/` | Kiểm thử bằng `node:test` |

## Lưu ý

- Đăng nhập hiện lưu trên trình duyệt (localStorage, mật khẩu được băm SHA-256 kèm salt). Tài khoản chưa đồng bộ giữa các máy;
  có thể nâng cấp lên server thật (VD: Firebase/Supabase hoặc Node.js + cơ sở dữ liệu) sau.
- Calo và giá chỉ là ước tính tham khảo. Thêm món mới bằng cách bổ sung vào `js/data.js`.
- Web tĩnh nên có thể deploy miễn phí lên GitHub Pages, Netlify hoặc Vercel.
