# DoTiHome

Website bán nội thất và nhận thiết kế, thi công nội thất trọn gói của DoTiHome.

- **Cửa hàng:** danh mục, tìm kiếm, lọc giảm giá, giỏ hàng, đặt hàng COD hoặc chuyển khoản.
- **Dịch vụ:** thiết kế, thi công trọn gói, đóng đồ theo yêu cầu, kèm bảng giá và công cụ ước tính chi phí theo m².
- **Nội dung:** dự án đã làm (portfolio) và cẩm nang (blog).
- **Khách hàng:** đăng ký, đăng nhập, xem lịch sử đơn, lưu sản phẩm yêu thích.
- **Quản trị `/admin`:** tổng quan doanh thu, đơn hàng (hủy đơn tự trả hàng về kho), lịch hẹn, sản phẩm, dự án, bài viết, khách hàng, tải ảnh.

Công nghệ: Next.js 16 (Node.js), React 19, Tailwind CSS 4, Drizzle ORM, PostgreSQL.

## Chạy trên máy

Cần Node.js 20 trở lên.

```bash
npm install
cp .env.example .env.local   # rồi điền AUTH_SECRET và ADMIN_PASSWORD
npm run db:setup             # tạo bảng, nạp dữ liệu mẫu, tạo tài khoản admin
npm run dev                  # mở http://localhost:3000
```

Khi `DATABASE_URL` để trống, website dùng PGlite (PostgreSQL chạy ngay trong Node), dữ liệu lưu ở thư mục `.data/`. Xóa thư mục này rồi chạy lại `npm run db:setup` để làm mới dữ liệu.

## Đưa lên hosting cPanel

Xem hướng dẫn từng bước trong [DEPLOY-CPANEL.md](DEPLOY-CPANEL.md).

## Đưa lên Vercel

1. Đăng ký Vercel tại vercel.com bằng tài khoản GitHub (gói Hobby miễn phí).
2. Chọn **Add New → Project**, chọn repo `dotihome`, bấm **Import**. Chưa bấm Deploy.
3. Mở **Environment Variables** và thêm:
   | Biến | Giá trị |
   |---|---|
   | `AUTH_SECRET` | chuỗi ngẫu nhiên dài ít nhất 32 ký tự |
   | `ADMIN_EMAIL` | email đăng nhập trang quản trị |
   | `ADMIN_PASSWORD` | mật khẩu admin (đổi khác mật khẩu chạy thử) |
   | `NEXT_PUBLIC_SITE_URL` | địa chỉ website, ví dụ `https://dotihome.vercel.app` |
4. Bấm **Deploy**. Lần đầu sẽ báo thiếu database, đó là bình thường.
5. Vào project → **Storage**:
   - **Create Database → Neon (Postgres)**, kết nối với project. Vercel tự thêm biến `DATABASE_URL`.
   - **Create → Blob**, kết nối với project để admin tải ảnh lên. Vercel tự thêm `BLOB_READ_WRITE_TOKEN`.
6. Vào **Deployments**, bấm **Redeploy**. Lệnh `vercel-build` sẽ tự tạo bảng, nạp dữ liệu mẫu (chỉ khi database trống) và tạo tài khoản admin.

Từ đó, mỗi lần push lên nhánh `main` trên GitHub, Vercel tự build và cập nhật website.

### Tên miền riêng

Vào project → **Settings → Domains**, thêm tên miền (ví dụ `dotihome.vn`) và trỏ DNS theo hướng dẫn của Vercel. Nhớ cập nhật `NEXT_PUBLIC_SITE_URL`.

## Trước khi mở bán

Dữ liệu hiện tại là **dữ liệu mẫu**. Cần thay:

- `src/lib/site.ts`: số điện thoại, Zalo, email, địa chỉ showroom, giờ mở cửa, **tài khoản ngân hàng**, phí giao hàng.
- `src/lib/services.ts`: đơn giá dịch vụ và quy trình.
- `src/app/(site)/chinh-sach/page.tsx`: chính sách giao hàng, đổi trả, bảo hành.
- Sản phẩm, dự án, bài viết: sửa trong `/admin`.
- Ảnh minh họa lấy từ Unsplash (được dùng miễn phí). Nên thay bằng ảnh thật của DoTiHome.

## Cấu trúc

```
src/app/(site)/      các trang khách hàng xem
src/app/admin/       trang quản trị
src/app/actions/     xử lý form phía server (đặt hàng, đặt lịch, đăng nhập, admin)
src/db/              schema database và dữ liệu mẫu
src/lib/             cấu hình, truy vấn, xác thực
drizzle/             file migration SQL
scripts/db-setup.ts  tạo bảng, nạp dữ liệu mẫu, tạo admin
```

Khi sửa `src/db/schema.ts`, chạy `npm run db:generate` để tạo migration mới rồi `npm run db:setup`.

## Google Merchant Center (hiện sản phẩm miễn phí trên Google Mua sắm)

Website có sẵn nguồn dữ liệu sản phẩm tại `/google-merchant.xml` (ví dụ https://dotihome.com.vn/google-merchant.xml).
Trong Merchant Center: Sản phẩm > Thêm sản phẩm > Thêm nguồn dữ liệu > Tệp trên trang web của bạn, dán địa chỉ trên, chọn tải hằng ngày.
Nguồn chỉ có sản phẩm đang bán, có giá công khai và có ảnh tải lên từ /admin (sản phẩm mẫu dùng ảnh Unsplash không nằm trong nguồn).
