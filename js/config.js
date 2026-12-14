/*
 * Cấu hình lưu trữ dùng chung (ảnh món ăn, ảnh gia vị, công thức chia sẻ).
 *
 * Để trống => web vẫn chạy, dữ liệu chia sẻ chỉ lưu trên trình duyệt hiện tại.
 * Điền thông tin Supabase => mọi người dùng thấy chung dữ liệu. Xem hướng dẫn trong README (mục "Database").
 *
 * Lưu ý: "anon key" là khoá công khai, được phép để trong mã nguồn web; dữ liệu được bảo vệ bằng
 * Row Level Security trong supabase/schema.sql. Tuyệt đối KHÔNG dán "service_role key" vào đây.
 */
window.APP_CONFIG = {
  supabaseUrl: '',      // VD: 'https://abcdxyz.supabase.co'
  supabaseAnonKey: '',  // Project Settings → API → anon public key
  bucket: 'food-images'
};
